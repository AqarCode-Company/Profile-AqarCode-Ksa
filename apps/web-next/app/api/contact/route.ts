import { NextResponse } from "next/server";

import { contentSource } from "@/lib/content-source";
import { parseContactPayload } from "@/lib/contact-input";
import { submitContact } from "@/lib/contact-write";
import { consumeContactSubmission } from "@/lib/contact-rate-limit";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;

async function readJsonBody(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; status: 400 | 413 }> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413 };
  }
  if (!request.body) return { ok: false, status: 400 };

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }

      body += decoder.decode(value, { stream: true });
    }

    body += decoder.decode();
    return { ok: true, value: JSON.parse(body) as unknown };
  } catch {
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body.ok) {
    return NextResponse.json(
      { error: body.status === 413 ? "request_too_large" : "invalid_json" },
      { status: body.status },
    );
  }

  const parsed = parseContactPayload(body.value);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 422 });
  if (parsed.honeypot) return NextResponse.json({ ok: true }, { status: 201 });

  const limit = consumeContactSubmission(request.headers);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  if (contentSource() === "api") {
    const result = await submitContact(
      {
        name: parsed.value.name,
        email: parsed.value.email,
        phone: parsed.value.phone,
        subject: parsed.value.subject,
        message: parsed.value.message,
        locale: parsed.value.locale,
        sourcePage: parsed.value.sourcePage,
      },
      request.headers,
    );

    if (result.ok) return NextResponse.json({ ok: true }, { status: 201 });

    // The visitor is told exactly what this route tells them when the database is down. A
    // message is never answered with a success it did not get.
    console.error("[contact] API submission failed", {
      status: result.status,
      error: result.error,
    });
    if (result.status === 429) {
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429, headers: { "Retry-After": "600" } },
      );
    }
    return NextResponse.json({ error: "storage_failed" }, { status: 500 });
  }

  try {
    await prisma.contactMessage.create({
      data: {
        ...parsed.value,
        userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
      },
    });
  } catch (error) {
    console.error("[contact] message persistence failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json({ error: "storage_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

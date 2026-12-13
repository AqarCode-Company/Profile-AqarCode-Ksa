import { NextResponse } from "next/server";

import { parseContactPayload } from "@/lib/contact-input";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** Accepts a contact form submission and stores it for the dashboard. */
export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const parsed = parseContactPayload(raw);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 422 });

  // Bots fill the hidden field. Answer as if it worked, store nothing.
  if (parsed.honeypot) return NextResponse.json({ ok: true }, { status: 201 });

  try {
    await prisma.contactMessage.create({
      data: {
        ...parsed.value,
        userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save your message. Please email instead." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

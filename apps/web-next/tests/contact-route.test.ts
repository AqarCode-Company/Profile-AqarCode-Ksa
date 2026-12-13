import { beforeEach, describe, expect, mock, test } from "bun:test";

const create = mock(async (_args: unknown) => ({ id: "message-1" }));

mock.module("@/lib/prisma", () => ({
  prisma: {
    contactMessage: { create },
  },
}));

const { POST } = await import("../app/api/contact/route");

const validPayload = {
  name: "Mostafa",
  email: "mostafa@example.com",
  message: "Please contact me about a booking platform.",
  locale: "en",
};

function request(body: string): Request {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

describe("POST /api/contact", () => {
  beforeEach(() => {
    create.mockClear();
  });

  test("returns 400 for malformed JSON", async () => {
    const response = await POST(request("{"));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_json" });
    expect(create).not.toHaveBeenCalled();
  });

  test("returns 413 when the request body exceeds the byte limit", async () => {
    const response = await POST(request(JSON.stringify({ value: "x".repeat(17 * 1024) })));
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "request_too_large" });
    expect(create).not.toHaveBeenCalled();
  });

  test("returns 422 for invalid input", async () => {
    const response = await POST(request(JSON.stringify({ ...validPayload, email: "invalid" })));
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ error: "email_invalid" });
    expect(create).not.toHaveBeenCalled();
  });

  test("persists a valid message and returns 201", async () => {
    const response = await POST(request(JSON.stringify(validPayload)));
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: "Mostafa",
        email: "mostafa@example.com",
        locale: "en",
        userAgent: null,
      }),
    });
  });

  test("accepts the honeypot without writing a row", async () => {
    const response = await POST(
      request(JSON.stringify({ ...validPayload, honeypot: "automated bot" })),
    );
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
    expect(create).not.toHaveBeenCalled();
  });

  test("returns a generic 500 when persistence fails", async () => {
    create.mockRejectedValueOnce(new Error("database credentials must not leak"));
    const response = await POST(request(JSON.stringify(validPayload)));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "storage_failed" });
  });
});

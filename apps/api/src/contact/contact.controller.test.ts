import { describe, expect, test } from "bun:test";

import type { ContactInput } from "@ms-realestate/contracts";

import { ContactController } from "./contact.controller";
import type { ContactService } from "./contact.service";

function controllerWith(calls: ContactInput[]): ContactController {
  const service = {
    create: async (input: ContactInput) => {
      calls.push(input);
      return "clpersisted0000000000000000";
    },
  } as unknown as ContactService;
  return new ContactController(service);
}

function fakeResponse(): { statusCode: number; status(code: number): unknown } {
  const res = {
    statusCode: 200,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
  };
  return res;
}

const VALID = {
  name: "Mostafa Said",
  email: "Mostafa@Example.com",
  message: "I would like a quote for a hotel website.",
  locale: "en",
};

describe("contact honeypot", () => {
  test("a filled honeypot answers like a real submission and stores nothing", async () => {
    const calls: ContactInput[] = [];
    const controller = controllerWith(calls);
    const res = fakeResponse();

    const body = await controller.submit({ ...VALID, honeypot: "bot-was-here" }, res as never);

    expect(calls).toHaveLength(0);
    expect(res.statusCode).toBe(200);
    expect(body.ok).toBe(true);
    if (body.ok) expect(body.id).toMatch(/^c[a-z0-9]{24}$/);
  });

  test("an empty honeypot is a normal submission and is stored once", async () => {
    const calls: ContactInput[] = [];
    const controller = controllerWith(calls);

    const body = await controller.submit({ ...VALID, honeypot: "" }, fakeResponse() as never);

    expect(calls).toHaveLength(1);
    expect(calls[0]?.email).toBe("mostafa@example.com");
    expect(body).toEqual({ ok: true, id: "clpersisted0000000000000000" });
  });

  test("an invalid payload is still rejected and never reaches the service", async () => {
    const calls: ContactInput[] = [];
    const controller = controllerWith(calls);
    const res = fakeResponse();

    const body = await controller.submit({ ...VALID, message: "short" }, res as never);

    expect(calls).toHaveLength(0);
    expect(res.statusCode).toBe(400);
    expect(body).toEqual({ ok: false, error: "message_too_short" });
  });
});

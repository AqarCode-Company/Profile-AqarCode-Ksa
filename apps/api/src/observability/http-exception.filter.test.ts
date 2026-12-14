import { describe, expect, test } from "bun:test";

import type { ArgumentsHost } from "@nestjs/common";
import { NotFoundException } from "@nestjs/common";

import { RateLimitedException } from "../rate-limit/rate-limit.service";

import { HttpExceptionFilter } from "./http-exception.filter";

type Captured = { status?: number; body?: Record<string, unknown> };

function hostFor(captured: Captured): ArgumentsHost {
  const response = {
    status(code: number) {
      captured.status = code;
      return this;
    },
    json(body: Record<string, unknown>) {
      captured.body = body;
      return this;
    },
  };
  const request = { requestId: "req-123", method: "POST", originalUrl: "/contact?token=secret" };
  return {
    switchToHttp: () => ({ getResponse: () => response, getRequest: () => request }),
  } as unknown as ArgumentsHost;
}

describe("http exception filter", () => {
  test("a server fault returns a code and the request id, never the message", () => {
    const captured: Captured = {};
    new HttpExceptionFilter().catch(
      new Error("connect ECONNREFUSED postgres://user:pw@db"),
      hostFor(captured),
    );

    expect(captured.status).toBe(500);
    expect(captured.body).toEqual({ ok: false, error: "internal_error", requestId: "req-123" });
    expect(JSON.stringify(captured.body)).not.toContain("postgres");
  });

  test("a client error keeps its status without exposing internals", () => {
    const captured: Captured = {};
    new HttpExceptionFilter().catch(new NotFoundException("Project not found"), hostFor(captured));

    expect(captured.status).toBe(404);
    expect(captured.body).toEqual({ ok: false, error: "request_failed", requestId: "req-123" });
  });

  test("a code the thrower named on purpose survives, and a framework message does not", () => {
    const limited: Captured = {};
    new HttpExceptionFilter().catch(new RateLimitedException(30), hostFor(limited));

    expect(limited.status).toBe(429);
    expect(limited.body).toEqual({ ok: false, error: "rate_limited", requestId: "req-123" });

    const notFound: Captured = {};
    new HttpExceptionFilter().catch(new NotFoundException("Project not found"), hostFor(notFound));
    expect(notFound.body).toEqual({ ok: false, error: "request_failed", requestId: "req-123" });
  });
});

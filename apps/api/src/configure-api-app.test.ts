import { describe, expect, test } from "bun:test";
import type { INestApplication } from "@nestjs/common";

import { configureApiApp } from "./configure-api-app";

function mockApplication() {
  const middleware: unknown[] = [];
  const filters: unknown[] = [];
  const corsOptions: unknown[] = [];
  const proxySettings: unknown[][] = [];

  const app = {
    use: (handler: unknown) => middleware.push(handler),
    useGlobalFilters: (...registered: unknown[]) => filters.push(...registered),
    getHttpAdapter: () => ({
      getInstance: () => ({
        set: (...args: unknown[]) => proxySettings.push(args),
      }),
    }),
    enableCors: (options: unknown) => corsOptions.push(options),
  } as unknown as INestApplication;

  return { app, corsOptions, filters, middleware, proxySettings };
}

describe("configureApiApp", () => {
  test("registers request context, sanitized errors, request logs and the CORS allow-list", () => {
    const previousOrigins = process.env["CORS_ORIGINS"];
    const previousTrustProxy = process.env["TRUST_PROXY"];
    process.env["CORS_ORIGINS"] = "https://aqarcode.vercel.app,https://aqarcode-admin.vercel.app";
    delete process.env["TRUST_PROXY"];

    try {
      const configured = mockApplication();
      configureApiApp(configured.app);

      expect(configured.middleware).toHaveLength(2);
      expect(configured.filters).toHaveLength(1);
      expect(configured.corsOptions).toEqual([
        {
          origin: ["https://aqarcode.vercel.app", "https://aqarcode-admin.vercel.app"],
          credentials: false,
        },
      ]);
      expect(configured.proxySettings).toHaveLength(0);
    } finally {
      if (previousOrigins === undefined) delete process.env["CORS_ORIGINS"];
      else process.env["CORS_ORIGINS"] = previousOrigins;
      if (previousTrustProxy === undefined) delete process.env["TRUST_PROXY"];
      else process.env["TRUST_PROXY"] = previousTrustProxy;
    }
  });

  test("trusts one proxy hop only when the long-running host opts in", () => {
    const previousTrustProxy = process.env["TRUST_PROXY"];
    process.env["TRUST_PROXY"] = "1";

    try {
      const configured = mockApplication();
      configureApiApp(configured.app);
      expect(configured.proxySettings).toEqual([["trust proxy", 1]]);
    } finally {
      if (previousTrustProxy === undefined) delete process.env["TRUST_PROXY"];
      else process.env["TRUST_PROXY"] = previousTrustProxy;
    }
  });

  test("allows the Vercel adapter to configure its sanitized single proxy hop", () => {
    const previousTrustProxy = process.env["TRUST_PROXY"];
    delete process.env["TRUST_PROXY"];

    try {
      const configured = mockApplication();
      configureApiApp(configured.app, { trustProxyHops: 1 });
      expect(configured.proxySettings).toEqual([["trust proxy", 1]]);
    } finally {
      if (previousTrustProxy === undefined) delete process.env["TRUST_PROXY"];
      else process.env["TRUST_PROXY"] = previousTrustProxy;
    }
  });
});

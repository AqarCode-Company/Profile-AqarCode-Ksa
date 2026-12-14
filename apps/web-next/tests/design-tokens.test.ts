import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "..", "..");
const siteStyles = readFileSync(join(root, "apps/web-next/src/styles/app.css"), "utf8");
const tokens = readFileSync(join(root, "packages/tokens/tokens.css"), "utf8");

/** Brand and shape: the same in both themes, so declared once. */
const THEME_INDEPENDENT = [
  "--aq-midnight",
  "--aq-surface",
  "--aq-teal",
  "--aq-amber",
  "--aq-ice",
  "--aq-mist",
  "--radius",
];

/** Colours and shadows that must exist in both themes, or a surface goes unpainted. */
const THEME_DEPENDENT = [
  "--background",
  "--foreground",
  "--card",
  "--primary",
  "--secondary",
  "--muted",
  "--accent",
  "--destructive",
  "--border",
  "--input",
  "--ring",
  "--shadow-estate",
  "--shadow-soft",
  "--scrollbar-track",
  "--scrollbar-thumb",
];

function declaredIn(css: string, token: string): boolean {
  return new RegExp(`^\\s*${token}:`, "m").test(css);
}

describe("design tokens", () => {
  test("the site imports the shared tokens", () => {
    expect(siteStyles).toContain('@import "@ms-realestate/tokens/tokens.css";');
  });

  test("the site no longer declares the shared values itself", () => {
    const duplicated = [...THEME_INDEPENDENT, ...THEME_DEPENDENT].filter((token) =>
      declaredIn(siteStyles, token),
    );
    expect(duplicated).toEqual([]);
  });

  test("every theme-dependent token is declared for both themes in one file", () => {
    const lightStart = tokens.indexOf(":root {");
    const darkStart = tokens.indexOf(".dark {");
    expect(lightStart).toBeGreaterThan(-1);
    expect(darkStart).toBeGreaterThan(lightStart);

    const light = tokens.slice(lightStart, darkStart);
    const dark = tokens.slice(darkStart);

    const missing = THEME_DEPENDENT.filter(
      (token) => !declaredIn(light, token) || !declaredIn(dark, token),
    );
    expect(missing).toEqual([]);

    const brandMissing = THEME_INDEPENDENT.filter((token) => !declaredIn(light, token));
    expect(brandMissing).toEqual([]);
  });
});

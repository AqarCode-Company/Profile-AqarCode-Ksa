import assert from "node:assert/strict";
import {
  decodePricingAddons,
  decodePricingCatalogue,
  type PublicPlan,
} from "../src/features/pricing/pricing-contract";
import { planIds } from "../src/features/pricing/prices";

const [, , endpoint, site] = process.argv;
if (!endpoint || !site)
  throw new Error(
    "Usage: bun run test:pricing-live <CRM public pricing endpoint> <website origin>",
  );
const fetchPage = async (url: string) => {
  const result = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
  assert.equal(result.status, 200, url);
  return result;
};
const payload: unknown = await (await fetchPage(endpoint)).json();
const plans = decodePricingCatalogue(payload);
const addons = decodePricingAddons(payload);
assert.ok(addons.length > 0, "CRM public add-on catalogue is empty");
const normalize = (text: string) =>
  text
    .normalize()
    .replace(/[\p{Cf}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
// HTMLRewriter exposes raw text, including React's HTML escapes for these five characters.
const htmlText = (text: string) =>
  normalize(text).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#x27;",
      })[character] ?? character,
  );
const digits = (text: string) =>
  normalize(text)
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[^0-9]/g, "");
const capture = async (url: string, selector: string) => {
  const values: string[] = [];
  let content = "";
  await new HTMLRewriter()
    .on(selector, {
      text(chunk) {
        content += chunk.text;
        if (chunk.lastInTextNode) {
          values.push(content);
          content = "";
        }
      },
    })
    .transform(await fetchPage(url))
    .text();
  return values.filter((value) => normalize(value).length > 0);
};

async function verifyPlan(locale: "en" | "ar", plan: PublicPlan) {
  const url = new URL(`/${locale}/pricing/${plan.id}`, site).href;
  const page = await fetchPage(url);
  const raw = await page.text();
  const collect = async (selector: string) => {
    const values: string[] = [];
    let text = "";
    await new HTMLRewriter()
      .on(selector, {
        text(chunk) {
          text += chunk.text;
          if (chunk.lastInTextNode) {
            if (normalize(text)) values.push(text);
            text = "";
          }
        },
      })
      .transform(new Response(raw))
      .text();
    return values;
  };
  const [headings, includes, amounts, structured] = await Promise.all([
    collect("article h1"),
    collect("article header ul li span"),
    collect("article aside bdi"),
    collect('script[type="application/ld+json"]'),
  ]);
  const title = locale === "ar" ? plan.nameAr : plan.nameEn;
  const expectedIncludes = locale === "ar" ? plan.includesAr : plan.includesEn;
  assert.equal(normalize(headings.join("")), htmlText(title), `${url}: plan title`);
  assert.deepEqual(
    includes.map(normalize),
    expectedIncludes.map(htmlText),
    `${url}: included items`,
  );
  assert.deepEqual(
    amounts.map(digits),
    [String(plan.priceEgp), String(plan.deliveryDays)],
    `${url}: visible EGP and delivery days`,
  );
  const schema = structured
    .map((script) => JSON.parse(script))
    .find((node) => node["@type"] === "Service");
  assert.equal(schema?.name, title, `${url}: structured name`);
  assert.equal(schema?.offers?.price, plan.priceEgp, `${url}: structured price`);
  assert.equal(schema?.offers?.priceCurrency, "EGP", `${url}: structured currency`);
}

for (const locale of ["en", "ar"] as const) {
  await Promise.all(planIds.map((id) => verifyPlan(locale, plans[id])));
  const home: string = new URL(`/${locale}`, site).href;
  const headings = await capture(home, "#pricing .flip-face:not(.flip-back) h3");
  const amounts = await capture(home, "#pricing .flip-back bdi");
  assert.deepEqual(
    headings.map(normalize),
    planIds.map((id) => htmlText(locale === "ar" ? plans[id].nameAr : plans[id].nameEn)),
    `${home}: plan names`,
  );
  assert.deepEqual(
    amounts.map(digits),
    planIds.map((id) => String(plans[id].priceEgp)),
    `${home}: visible prices`,
  );
  const raw = await (await fetchPage(home)).text();
  const visible = new Map<string, string>();
  for (const addon of addons) {
    const selector = `[data-addon-id="${addon.id}"] [data-addon-price]`;
    let value = "";
    await new HTMLRewriter()
      .on(selector, {
        text(chunk) {
          value += chunk.text;
        },
      })
      .transform(new Response(raw))
      .text();
    assert.ok(normalize(value), `${home}: missing ${addon.id}`);
    visible.set(addon.id, value);
    if (addon.priceEgp === null) assert.equal(digits(value), "", `${home}: unquoted price`);
    else {
      assert.equal(digits(value), String(addon.priceEgp), `${home}: ${addon.id} amount`);
      assert.ok(
        normalize(value).includes(
          htmlText(locale === "ar" ? addon.unitSuffixAr : addon.unitSuffixEn),
        ),
        `${home}: ${addon.id} billing unit`,
      );
    }
  }
  assert.equal(visible.size, addons.length);
}
console.log(
  "CRM pricing matches both home pages and all eight plan pages, including add-on amounts and billing units, plan amounts and structured data.",
);

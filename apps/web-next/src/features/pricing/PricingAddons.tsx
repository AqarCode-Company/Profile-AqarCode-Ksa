"use client";

import { useI18n } from "@/i18n/use-i18n";
import { useCurrency } from "./currency-store";
import type { LocalAddon } from "./pricing-contract";

export function PricingAddons({ addons }: { addons: readonly LocalAddon[] }) {
  const { locale, t } = useI18n();
  const currency = useCurrency();
  const money = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  });
  return (
    <section className="mt-10" aria-labelledby="pricing-addons-heading">
      <h3 id="pricing-addons-heading" className="mb-4 text-xl font-medium">
        {locale === "ar" ? "إضافات للموقع" : "Website add-ons"}
      </h3>
      <ul className="grid gap-3 sm:grid-cols-2" data-pricing-addons>
        {addons.map((addon) => (
          <li
            key={addon.id}
            data-addon-id={addon.id}
            className="rounded-xl border border-primary-foreground/15 p-4"
          >
            <h4 className="text-sm font-semibold">{addon.title}</h4>
            <p className="mt-1 text-sm text-primary-foreground/80" data-addon-price>
              {addon.priceEgp === null || currency !== "EGP" ? (
                t.studio.pricing.quotedPerMarket
              ) : (
                <>
                  <bdi>{money.format(addon.priceEgp)}</bdi> {addon.suffix}
                </>
              )}
            </p>
            {addon.includes.length ? (
              <details className="mt-2 text-sm text-primary-foreground/85">
                <summary className="cursor-pointer">{t.studio.pricing.includes}</summary>
                <ul
                  lang={addon.includesLang}
                  dir={addon.includesLang === "ar" ? "rtl" : "ltr"}
                  className="mt-2 list-disc space-y-1 ps-4"
                >
                  {addon.includes.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

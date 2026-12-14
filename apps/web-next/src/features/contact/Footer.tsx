"use client";

import { BrandLockup } from "@/components/shared/BrandLockup";
import { footerNavigation, navigationHref } from "@/app/constants/navigation";
import { openConsentSettings } from "@/features/consent/consent";
import { helpCopy, helpPages } from "@/features/help/content";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

export function Footer({ fromHome = true }: { fromHome?: boolean }) {
  const { locale, t } = useI18n();
  const help = helpCopy[locale];

  return (
    <footer className="border-t border-[var(--edge-line)] px-4 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_auto] md:items-start">
          <div>
            <BrandLockup size="md" withMark />
            <p className="mt-2 text-xs text-muted-foreground">
              © {localizeDigits(String(new Date().getFullYear()), locale)} AqarCode by Mostafa Said
              · {t.footer.discipline}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t.footer.blurb}
            </p>
          </div>

          <nav
            aria-label={t.nav.footer}
            className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground"
          >
            {footerNavigation.map((l) => (
              <a
                key={l.href}
                href={navigationHref(locale, l.href, fromHome)}
                className="inline-flex min-h-6 items-center transition-colors hover:text-accent"
              >
                {t.nav[l.key]}
              </a>
            ))}
          </nav>

          <a
            href="#top"
            className="border border-[var(--edge-line)] inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-accent hover:text-accent"
          >
            {t.nav.backToTop}
            <span aria-hidden="true">↑</span>
          </a>
        </div>

        <nav aria-label={help.label} className="mt-8 border-t border-[var(--edge-line)] pt-5">
          <p className="mb-2 text-xs font-medium text-muted-foreground">{help.label}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {helpPages.map((id) => (
              <li key={id}>
                <a
                  href={`/${locale}/help/${id}`}
                  className="inline-flex min-h-11 items-center rounded-sm text-sm text-muted-foreground outline-accent transition-colors hover:text-accent"
                >
                  {help.pages[id].title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--edge-line)] pt-6 text-xs uppercase tracking-[0.16em] text-muted-foreground">
          <p>{t.footer.location}</p>
          <button
            type="button"
            onClick={openConsentSettings}
            className="inline-flex min-h-6 items-center rounded-sm px-1 -mx-1 text-xs normal-case tracking-normal transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {t.consent.settings}
          </button>
        </div>
      </div>
    </footer>
  );
}

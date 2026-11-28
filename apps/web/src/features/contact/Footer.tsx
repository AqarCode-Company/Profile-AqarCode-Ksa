import { siteConfig } from "@/app/config/site";
import { footerNavigation } from "@/app/constants/navigation";
import { useI18n } from "@/i18n/use-i18n";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-[var(--edge-line)] px-4 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_auto] md:items-start">
          <div>
            <div className="flex items-center gap-2">
              <img src="/brand/aqarcode-logo-mark.svg" alt="" className="h-6 w-6" />
              <p className="font-display text-lg">{siteConfig.name} by Mostafa Said</p>
            </div>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t.footer.blurb}
            </p>
          </div>

          <nav
            aria-label={t.nav.footer}
            className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground"
          >
            {footerNavigation.map((l) => (
              <a key={l.href} href={l.href} className="transition-colors hover:text-accent">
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

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--edge-line)] pt-6 text-xs uppercase tracking-[0.16em] text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {siteConfig.name} · {t.footer.discipline}
          </p>
          <p>{t.footer.location}</p>
        </div>
      </div>
    </footer>
  );
}

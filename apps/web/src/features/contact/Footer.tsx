import { siteConfig } from "@/app/config/site";
import { footerNavigation } from "@/app/constants/navigation";

export function Footer() {
  return (
    <footer className="edge-t px-4 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_auto] md:items-start">
          <div>
            <p className="font-display text-lg">{siteConfig.name}</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Full stack engineer building listing portals, brokerage platforms and property
              intelligence on .NET 8.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground"
          >
            {footerNavigation.map((l) => (
              <a key={l.href} href={l.href} className="transition-colors hover:text-accent">
                {l.label}
              </a>
            ))}
          </nav>

          <a
            href="#top"
            className="hairline inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-accent hover:text-accent"
          >
            Back to top
            <span aria-hidden="true">↑</span>
          </a>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--edge-line)] pt-6 text-xs uppercase tracking-[0.16em] text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {siteConfig.name} · PropTech Engineering
          </p>
          <p>Tanta, Egypt · Remote friendly</p>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CookieSettingsButton } from "@/features/help/CookieSettingsButton";
import { helpCopy, helpPages, type HelpPage } from "@/features/help/content";
import { projectsMetadata } from "@/features/projects/metadata";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { getDictionary, isLocale } from "@/i18n";

type Props = { params: Promise<{ locale: string; policy: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return helpPages.map((policy) => ({ policy }));
}

async function resolve(params: Props["params"]) {
  const { locale, policy } = await params;
  if (!isLocale(locale) || !helpPages.some((page) => page === policy)) notFound();
  const key = policy as HelpPage;
  const copy = helpCopy[locale];
  return { locale, key, path: `/help/${key}`, copy, page: copy.pages[key] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, path, page, copy } = await resolve(params);
  return {
    ...projectsMetadata(locale, path, page.title, `${copy.draft}. ${page.intro}`),
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params }: Props) {
  const { locale, path, key, copy, page } = await resolve(params);
  const nav = getDictionary(locale).nav;
  return (
    <ProjectsShell innerPath={path}>
      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-10">
        <nav
          aria-label={copy.label}
          className="rounded-3xl bg-card p-4 edge-card lg:sticky lg:top-28"
        >
          <p className="px-2 pb-3 text-xs font-medium text-accent">{copy.label}</p>
          <ul className="grid grid-cols-2 gap-1 lg:grid-cols-1">
            {helpPages.map((id) => (
              <li key={id}>
                <Link
                  href={`/${locale}/help/${id}`}
                  aria-current={id === key ? "page" : undefined}
                  className="block min-h-11 rounded-xl border border-transparent px-3 py-2.5 text-sm outline-accent hover:bg-muted aria-[current=page]:border-accent/40 aria-[current=page]:bg-muted"
                >
                  {copy.pages[id].title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="min-w-0 rounded-3xl bg-card p-5 edge-card sm:p-8 lg:p-10">
          <p className="text-xs font-medium text-accent">{copy.draft}</p>
          <h1 className="mt-3 text-balance text-4xl leading-tight sm:text-5xl">{page.title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{page.intro}</p>
          <aside className="mt-6 rounded-2xl border border-accent/35 bg-accent/5 px-4 py-3 text-sm leading-relaxed">
            {copy.notice}
          </aside>
          <div className="mt-7 divide-y divide-border">
            {page.sections.map(([title, body]) => (
              <section key={title} className="py-5">
                <h2 className="text-xl leading-snug">{title}</h2>
                <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{body}</p>
              </section>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 border-t border-border pt-5">
            <Link
              href={`/${locale}/contact`}
              className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm hover:border-accent hover:text-accent"
            >
              {copy.contact}
            </Link>
            {key === "faq" ? (
              <Link
                href={`/${locale}#pricing`}
                className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm hover:border-accent hover:text-accent"
              >
                {nav.pricing}
              </Link>
            ) : null}
            {key === "cookies" ? <CookieSettingsButton label={copy.settings} /> : null}
          </div>
        </article>
      </div>
    </ProjectsShell>
  );
}

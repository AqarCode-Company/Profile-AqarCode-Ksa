"use client";

import { Reveal } from "@/components/shared/Reveal";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { useI18n } from "@/i18n/use-i18n";

import { ContactForm } from "./ContactForm";
import { channelsFrom, siteContactDetails, type ContactDetails } from "./content";

export function Contact({ details }: { details?: ContactDetails | undefined }) {
  const { t } = useI18n();
  const copy = t.contact;
  const shown = details ?? siteContactDetails;
  const channels = channelsFrom(shown);
  const emailHref = `mailto:${shown.email}`;

  return (
    <section id="contact">
      <div className="mx-auto max-w-6xl">
        <Reveal variant="reveal-blur">
          <div className="relative overflow-hidden rounded-4xl bg-primary px-5 py-10 text-primary-foreground sm:px-16 sm:py-16">
            <span
              aria-hidden="true"
              className="grid-paper-lg pointer-events-none absolute inset-0 opacity-50"
            />
            <div className="float-soft pointer-events-none absolute -end-16 -top-16 size-72 rounded-full bg-accent/25 blur-3xl" />

            <div className="relative grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-4">
                  <p className="text-[0.72rem] tracking-[0.22em] uppercase text-primary-foreground/60 rtl:tracking-normal rtl:normal-case">
                    {copy.eyebrow}
                  </p>
                  <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 px-3 py-1 text-[0.68rem] uppercase tracking-[0.16em] text-primary-foreground/75">
                    <span className="relative flex size-1.5">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
                    </span>
                    {shown.availability ?? copy.availability}
                  </span>
                </div>
                <h1 className="mt-5 text-balance text-4xl sm:text-5xl">{copy.title}</h1>
                <p className="mt-5 leading-relaxed text-primary-foreground/70">{copy.body}</p>
                <div className="mt-9 flex flex-wrap items-stretch gap-4">
                  <a
                    href={emailHref}
                    className="sheen inline-flex rounded-full bg-accent px-8 py-4 text-sm font-medium text-accent-foreground transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    {copy.primaryCta}
                  </a>
                  <a
                    href={shown.phoneHref}
                    className="inline-flex rounded-full border border-primary-foreground/25 px-7 py-4 text-sm transition-colors duration-300 hover:border-accent hover:text-accent"
                  >
                    {copy.secondaryCta}
                  </a>
                  <WhatsAppLink tone="onPrimary" />
                </div>
                <p className="mt-5 text-xs uppercase tracking-[0.18em] text-primary-foreground/45">
                  {copy.replyNote}
                </p>
              </div>

              <Reveal
                as="ul"
                stagger={90}
                className="divide-y divide-primary-foreground/15 border-y border-primary-foreground/15 lg:mt-2"
              >
                {copy.engagements.map((e) => (
                  <li key={e.title} className="group py-5">
                    <p className="text-sm transition-colors duration-300 group-hover:text-accent">
                      {e.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-primary-foreground/60">
                      {e.note}
                    </p>
                  </li>
                ))}
              </Reveal>

              <div className="min-w-0 lg:col-span-2 lg:mt-2">
                <ContactForm />
              </div>
            </div>

            <dl className="relative mt-10 grid sm:mt-12 gap-8 border-t border-primary-foreground/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
              {channels.map((c) => (
                <div key={c.key}>
                  <dt className="text-[0.72rem] tracking-[0.22em] uppercase text-primary-foreground/55 rtl:tracking-normal rtl:normal-case">
                    {copy.channels[c.key]}
                  </dt>
                  <dd className="mt-2">
                    <a
                      href={c.href}
                      target={c.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="inline-flex min-h-6 items-center text-sm transition-colors hover:text-accent"
                    >
                      {c.value}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

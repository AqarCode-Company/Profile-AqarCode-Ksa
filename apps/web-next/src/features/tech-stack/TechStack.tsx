"use client";

import {
  Boxes,
  ChartLine,
  Cloud,
  Code2,
  Database,
  GitBranch,
  Globe,
  Languages,
  Layers,
  LayoutDashboard,
  Lock,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Users,
  Waypoints,
  Workflow,
} from "lucide-react";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Reveal } from "@/components/shared/Reveal";
import { useI18n } from "@/i18n/use-i18n";

import type { TechStackModel } from "./data";

/**
 * The group table carries no icon column, so the mark follows the group's position:
 * frontend, backend, data, delivery, then a neutral mark for anything beyond four.
 */
const groupIcons = [Sparkles, Server, Database, Waypoints, Boxes, Layers];

/** The practices row reads as a set of guarantees, so each one gets its own mark. */
const practiceIcons = [Languages, Boxes, ShieldCheck, Search, GitBranch, LayoutDashboard];

/** Keys the dashboard can type in iconKey. Anything else falls back to the default mark. */
const iconKeys: Record<string, typeof Server> = {
  code: Code2,
  frontend: Sparkles,
  layers: Layers,
  server: Server,
  backend: Server,
  database: Database,
  data: Database,
  cloud: Cloud,
  deploy: Rocket,
  rocket: Rocket,
  shield: ShieldCheck,
  security: ShieldCheck,
  lock: Lock,
  search: Search,
  git: GitBranch,
  branch: GitBranch,
  dashboard: LayoutDashboard,
  chart: ChartLine,
  languages: Languages,
  rtl: Languages,
  globe: Globe,
  terminal: Terminal,
  boxes: Boxes,
  users: Users,
  workflow: Workflow,
  waypoints: Waypoints,
  sparkles: Sparkles,
  // Product names, so the dashboard can be typed with the tool the editor has in mind.
  nodejs: Server,
  express: Server,
  nestjs: Server,
  dotnet: Server,
  typescript: Code2,
  react: Sparkles,
  nextjs: Sparkles,
  vue: Sparkles,
  angular: Sparkles,
  tailwind: Layers,
  vite: Rocket,
  postgres: Database,
  sqlserver: Database,
  supabase: Database,
  prisma: Database,
  firebase: Cloud,
  vercel: Cloud,
  cloudflare: Cloud,
};

function iconFor(key: string | null | undefined): typeof Server | null {
  if (!key) return null;
  return iconKeys[key.trim().toLowerCase()] ?? null;
}

export function TechStack({ model }: { model: TechStackModel }) {
  const { t } = useI18n();
  const copy = t.techStack;

  return (
    <section id="stack" className="relative scroll-mt-24 px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index={copy.index}
          eyebrow={copy.eyebrow}
          title={
            <>
              {copy.titleLead}
              <em className="not-italic text-accent">{copy.titleEmphasis}</em>
            </>
          }
          lede={copy.lede}
        />

        <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-5">
          {/* Left: the four areas of the work, one line each. */}
          <Reveal className="rounded-4xl bg-card p-6 edge-card sm:p-8">
            <p className="text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal">
              {copy.whatIDo}
            </p>
            <ul className="mt-6 space-y-5">
              {model.groups.map((group, index) => {
                const Icon = groupIcons[index % groupIcons.length] ?? Boxes;
                return (
                  <li key={group.title} className="flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl border border-[var(--edge-line)] bg-background/60 text-primary"
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[1.05rem] leading-snug font-medium">
                        {group.title}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {group.detail}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          {/* Right: every tool as a tag, then the practices as round marks. */}
          <Reveal
            className="relative overflow-hidden rounded-4xl bg-card p-6 edge-card sm:p-8"
            delay={80}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 end-[-3rem] size-64 rounded-full bg-primary/10 blur-3xl"
            />
            <div className="relative">
              <p className="text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal">
                {copy.tools}
              </p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                {copy.toolsNote}
              </p>

              <ul className="mt-5 flex flex-wrap gap-2">
                {model.groups.flatMap((group) =>
                  group.tools.map((tool) => (
                    <li
                      key={`${group.title}-${tool}`}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--edge-line)] bg-background/50 px-3.5 py-2 text-sm transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-primary/70" />
                      <bdi>{tool}</bdi>
                    </li>
                  )),
                )}
              </ul>

              <p className="mt-8 text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal">
                {copy.otherSkills}
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {model.practices.map((practice, index) => {
                  const Icon =
                    iconFor(practice.iconKey) ??
                    practiceIcons[index % practiceIcons.length] ??
                    ShieldCheck;
                  return (
                    <li key={practice.name} className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--edge-line)] bg-background/60 text-primary"
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="text-sm leading-snug text-foreground/85">
                        {practice.name}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

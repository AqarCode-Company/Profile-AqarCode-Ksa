"use client";

import { sectionIndex } from "@/app/config/sections";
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
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { Reveal } from "@/components/shared/Reveal";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";

import type { TechGroupModel, TechStackModel } from "./data";

/**
 * The group table carries no icon column, so the mark follows the group's position:
 * interfaces, server, database, delivery, then a neutral mark for anything beyond four.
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

type Copy = {
  tools: string;
  toolsNote: string;
  otherSkills: string;
  emptyGroup: string;
};

/** One group's items: the tag wall, then the practice marks. Items arrive in a short stagger. */
function PanelBody({ group, copy }: { group: TechGroupModel; copy: Copy }) {
  return (
    <>
      {group.tools.length > 0 ? (
        <>
          <p className="text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal">
            {copy.tools}
          </p>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            {copy.toolsNote}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {group.tools.map((tool, index) => (
              <li
                key={tool}
                className="stack-item inline-flex items-center gap-2 rounded-full border border-[var(--edge-line)] bg-background/50 px-3.5 py-2 text-sm transition-colors hover:border-primary/50 hover:text-primary"
                style={{ "--stack-i": index } as React.CSSProperties}
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-primary/70" />
                <bdi>{tool}</bdi>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {group.practices.length > 0 ? (
        <>
          <p
            className={cn(
              "text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal",
              group.tools.length ? "mt-8" : "mt-0",
            )}
          >
            {copy.otherSkills}
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {group.practices.map((practice, index) => {
              const Icon =
                iconFor(practice.iconKey) ??
                practiceIcons[index % practiceIcons.length] ??
                ShieldCheck;
              return (
                <li
                  key={practice.name}
                  className="stack-item flex items-center gap-3"
                  style={{ "--stack-i": index } as React.CSSProperties}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--edge-line)] bg-background/60 text-primary"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="text-sm leading-snug text-foreground/85">{practice.name}</span>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      {!group.tools.length && !group.practices.length ? (
        <p className="text-sm leading-relaxed text-muted-foreground">{copy.emptyGroup}</p>
      ) : null}
    </>
  );
}

export function TechStack({ model }: { model: TechStackModel }) {
  const { dir, t } = useI18n();
  const copy = t.techStack;
  const [requested, setRequested] = useState(0);
  const [leaving, setLeaving] = useState<TechGroupModel | null>(null);
  const [indicator, setIndicator] = useState({ top: 0, height: 0 });
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const list = useRef<HTMLDivElement | null>(null);
  const count = model.groups.length;
  // One group open at a time; the first one is open on arrival so the panel is never empty.
  const active = count ? Math.min(requested, count - 1) : 0;
  const group = model.groups[active];

  /** Keep the outgoing panel on screen for one short beat so it can fade instead of vanish. */
  const select = (next: number) => {
    if (next === active) return;
    setLeaving(model.groups[active] ?? null);
    setRequested(next);
  };

  const focusTab = (next: number) => {
    select(next);
    tabs.current[next]?.focus();
  };

  useEffect(() => {
    if (!leaving) return;
    const timer = globalThis.setTimeout(() => setLeaving(null), 200);
    return () => globalThis.clearTimeout(timer);
  }, [leaving]);

  // The selected box is a single element that travels between rows, so it reads as movement
  // rather than a blink. Vertical only, so it is direction-agnostic in RTL.
  useEffect(() => {
    const node = tabs.current[active];
    if (!node) return;
    const measure = () => setIndicator({ top: node.offsetTop, height: node.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    if (list.current) observer.observe(list.current);
    return () => observer.disconnect();
  }, [active, count]);

  /** Arrow keys follow the reading direction, so RTL moves the way the eye does. */
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!count) return;
    const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (event.key === forward || event.key === "ArrowDown") {
      event.preventDefault();
      focusTab((active + 1) % count);
    } else if (event.key === back || event.key === "ArrowUp") {
      event.preventDefault();
      focusTab((active - 1 + count) % count);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusTab(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusTab(count - 1);
    }
  };

  return (
    <section id="stack" className="relative scroll-mt-24 px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index={sectionIndex("stack")}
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
          {/* Left: the selector. One group is open and the box travels to it. */}
          <Reveal className="rounded-4xl bg-card p-4 edge-card sm:p-5">
            <p className="px-3 pt-2 text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal">
              {copy.whatIDo}
            </p>
            <div
              ref={list}
              role="tablist"
              aria-orientation="vertical"
              aria-label={copy.whatIDo}
              onKeyDown={onKeyDown}
              className="relative mt-3 space-y-1"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 rounded-3xl border border-primary/45 bg-primary/[0.07] transition-[top,height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{ top: indicator.top, height: indicator.height }}
              />
              {model.groups.map((item, index) => {
                const selected = index === active;
                const Icon = groupIcons[index % groupIcons.length] ?? Boxes;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      tabs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`stack-tab-${index}`}
                    aria-selected={selected}
                    aria-controls={`stack-panel-${index}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(index)}
                    className={cn(
                      "focus-visible:ring-primary/60 relative flex w-full items-start gap-4 rounded-3xl border border-transparent px-3 py-3.5 text-start outline-none transition-colors focus-visible:ring-2 sm:px-4",
                      selected ? "" : "hover:bg-background/50",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl border transition-colors duration-300",
                        selected
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-[var(--edge-line)] bg-background/60 text-primary/80",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-[1.02rem] leading-snug transition-colors duration-300",
                          selected ? "font-medium" : "text-foreground/80",
                        )}
                      >
                        {item.title}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          {/* Right: only the open group's items, swapping with a lift and a stagger. */}
          <Reveal
            className="relative overflow-hidden rounded-4xl bg-card p-6 edge-card sm:p-8"
            delay={80}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 end-[-3rem] size-64 rounded-full bg-primary/10 blur-3xl"
            />
            <div
              role="tabpanel"
              id={`stack-panel-${active}`}
              aria-labelledby={`stack-tab-${active}`}
              tabIndex={0}
              className="relative outline-none"
            >
              {leaving ? (
                <div
                  aria-hidden="true"
                  className="stack-panel-out pointer-events-none absolute inset-0"
                >
                  <PanelBody group={leaving} copy={copy} />
                </div>
              ) : null}
              {group ? (
                <div key={active} className="stack-panel-in">
                  <PanelBody group={group} copy={copy} />
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

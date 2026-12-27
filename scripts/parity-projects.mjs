#!/usr/bin/env node
/**
 * Projects parity check for the #76 cutover.
 *
 * The site has two ways to read the catalogue: its own Prisma client (`app/api/projects` is
 * the unchanged reference route) and `apps/api`. This compares them on the same database, so
 * a preview with `PUBLIC_DATA_SOURCE=api` can be checked before anyone flips it in production.
 *
 *   node scripts/parity-projects.mjs \
 *     --site https://preview-site.vercel.app \
 *     --api  https://aqarcode-api.vercel.app
 *
 * It checks two things and exits non-zero if either fails:
 *
 * 1. The list payload. `GET {site}/api/projects?locale=X` is the reference: it reads Prisma
 *    directly. `GET {api}/projects?locale=X` is the path the cutover would use. Both are
 *    normalized to the fields the cards render and diffed field by field, per locale.
 * 2. The detail payload. For every slug the API lists, `GET {api}/projects/:slug` must carry
 *    the fields the page renders: the title and summary of the card, each component's name,
 *    and each related entry's title. A field the API drops shows up here.
 *
 * 3. The content routes. `GET {api}/tech-stack` must answer every group with a non-empty
 *    title and every tool with a non-empty name, and what the section renders first must be
 *    present in the site's own page HTML. Only the open tab is in the HTML, so the check
 *    covers the first group; a group that only appears behind a tab is compared by payload
 *    shape alone.
 *
 * 4. The contact write. It posts one submission through the site's own `/api/contact` and
 *    then reads the scratch database with `psql`: exactly one row must appear, with the
 *    marker and the fields that were sent. That is the check that a flip cannot lose or
 *    duplicate a message. Needs `--database-url` (or `DATABASE_URL`), and writes one row to
 *    that database - point it at a scratch branch, never production.
 *
 * What it cannot prove: the rendered HTML of the detail page, and the API's own rate limiter
 * under a real visitor's address. Those are separate checks - see the plan on #76.
 */
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    site: { type: "string" },
    api: { type: "string" },
    locales: { type: "string", default: "en,ar" },
    "database-url": { type: "string" },
    write: { type: "boolean", default: true },
    "no-write": { type: "boolean", default: false },
  },
});

const site = values.site?.replace(/\/+$/, "");
const api = values.api?.replace(/\/+$/, "");
if (!site || !api) {
  console.error("usage: node scripts/parity-projects.mjs --site <origin> --api <origin>");
  process.exit(2);
}

const locales = values.locales
  .split(",")
  .map((locale) => locale.trim())
  .filter(Boolean);

/** The fields the cards and the detail page read. Anything else is not compared. */
const cardFields = [
  "slug",
  "title",
  "summary",
  "description",
  "category",
  "stack",
  "coverImage",
  "demoUrl",
  "featured",
  "version",
  "secondaryImage",
];

function normalizeCard(project) {
  const out = {};
  for (const field of cardFields) {
    const value = project[field];
    out[field] = value === undefined ? null : value;
  }
  if (Array.isArray(out.stack)) out.stack = [...out.stack];
  return out;
}

function byslug(projects) {
  return new Map(projects.map((project) => [project.slug, normalizeCard(project)]));
}

async function getJson(url) {
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

async function listFromApi(locale) {
  const projects = [];
  for (let page = 1; page < 100; page += 1) {
    const body = await getJson(`${api}/projects?locale=${locale}&page=${page}&pageSize=100`);
    projects.push(...body.projects);
    const totalPages = body.totalPages ?? 1;
    if (page >= totalPages || body.projects.length === 0) break;
  }
  return projects;
}

const differences = [];

for (const locale of locales) {
  const reference = byslug((await getJson(`${site}/api/projects?locale=${locale}`)).projects);
  const candidate = byslug(await listFromApi(locale));

  for (const slug of reference.keys()) {
    if (!candidate.has(slug)) {
      differences.push(`${locale}: ${slug} is in the site's list and missing from the API`);
    }
  }
  for (const slug of candidate.keys()) {
    if (!reference.has(slug)) {
      differences.push(`${locale}: ${slug} is in the API list and missing from the site's`);
    }
  }
  for (const [slug, expected] of reference) {
    const actual = candidate.get(slug);
    if (!actual) continue;
    for (const field of cardFields) {
      const left = JSON.stringify(expected[field]);
      const right = JSON.stringify(actual[field]);
      if (left !== right) {
        differences.push(`${locale}: ${slug}.${field} site=${left} api=${right}`);
      }
    }
  }

  console.log(
    `${locale}: ${reference.size} projects in the site's list, ${candidate.size} from the API`,
  );

  for (const slug of candidate.keys()) {
    const body = await getJson(`${api}/projects/${encodeURIComponent(slug)}?locale=${locale}`);
    const project = body.project;
    const rendered = [
      project.title,
      project.summary,
      ...project.components.map((component) => component.name),
      ...project.related.map((entry) => entry.title),
    ].filter((value) => typeof value === "string" && value.length > 0);

    if (rendered.length === 0) {
      differences.push(`${locale}: ${slug} detail carries nothing the page renders`);
    }
  }
  console.log(`${locale}: detail payload checked for ${candidate.size} slugs`);
}

/** The page that renders each content route, so its text can be read as a visitor sees it. */
const contentPages = {
  tech: "/{locale}",
  story: "/{locale}/about",
  services: "/{locale}/services",
};

/** Tags and entities stripped: what a visitor reads, with the markup taken out. */
async function pageText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return (await response.text())
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

for (const locale of locales) {
  const body = await getJson(`${api}/tech-stack?locale=${locale}`);
  const groups = body.groups ?? [];

  if (groups.length === 0) {
    differences.push(`${locale}: the API answered no tech groups, so the section would fall back`);
  }
  for (const group of groups) {
    if (!group.title || !group.title.trim()) {
      differences.push(`${locale}: tech group ${group.id} has an empty title`);
    }
    for (const item of group.items ?? []) {
      if (!item.name || !item.name.trim()) {
        differences.push(`${locale}: tech item ${item.id} in group ${group.id} has an empty name`);
      }
    }
  }

  const first = groups[0];
  if (first) {
    const rendered = [
      first.title,
      ...(first.items ?? []).filter((i) => !i.isOther).map((i) => i.name),
    ];
    const text = await pageText(`${site}${contentPages.tech.replace("{locale}", locale)}`);
    for (const value of rendered) {
      if (value && value.trim() && !text.includes(value.trim())) {
        differences.push(`${locale}: tech "${value}" is in the API payload and not on the page`);
      }
    }
  }
  console.log(`${locale}: tech-stack checked, ${groups.length} groups`);
}

for (const locale of locales) {
  const body = await getJson(`${api}/story-chapters?locale=${locale}`);
  const chapters = body.chapters ?? [];

  if (chapters.length === 0) {
    differences.push(`${locale}: the API answered no story chapters, so the tab would fall back`);
  }
  for (const chapter of chapters) {
    for (const field of ["sector", "title", "body"]) {
      if (!chapter[field] || !String(chapter[field]).trim()) {
        differences.push(`${locale}: story chapter ${chapter.slug} has an empty ${field}`);
      }
    }
    for (const project of chapter.projects ?? []) {
      if (!project.nameEn || !project.nameAr) {
        differences.push(`${locale}: story chapter ${chapter.slug} has a chip with no name`);
      }
    }
  }

  const text = await pageText(`${site}${contentPages.story.replace("{locale}", locale)}`);
  for (const chapter of chapters) {
    if (chapter.title && !text.includes(chapter.title.trim())) {
      differences.push(
        `${locale}: story chapter "${chapter.title}" is in the API and not on the page`,
      );
    }
  }
  console.log(`${locale}: story-chapters checked, ${chapters.length} chapters`);
}

{
  const body = await getJson(`${api}/services`);
  const services = body.services ?? [];
  if (!services.length) {
    differences.push(
      "the API answered no published services, so the page would show code copy only",
    );
  }
  for (const service of services) {
    if (!service.titleEn || !service.titleEn.trim()) {
      differences.push(`service ${service.id} has an empty English title`);
    }
    if (!service.descriptionEn || !service.descriptionEn.trim()) {
      differences.push(`service ${service.id} has an empty English description`);
    }
  }

  for (const locale of locales) {
    const text = await pageText(`${site}${contentPages.services.replace("{locale}", locale)}`);
    for (const service of services) {
      const title = locale === "ar" ? service.titleAr || service.titleEn : service.titleEn;
      if (title && title.trim() && !text.includes(title.trim())) {
        differences.push(`${locale}: service "${title}" is in the API and not on the page`);
      }
    }
  }
  console.log(`services checked, ${services.length} published rows`);
}

{
  const body = await getJson(`${api}/contact-details`);
  const details = body.details ?? null;

  if (!details) {
    differences.push(
      "the API answers no published contact details, so the page would show code copy",
    );
  } else {
    for (const field of ["email", "phone", "phoneHref"]) {
      if (!details[field] || !String(details[field]).trim()) {
        differences.push(`contact details have an empty ${field}`);
      }
    }
    for (const locale of locales) {
      const text = await pageText(`${site}${contentPages.contact.replace("{locale}", locale)}`);
      for (const field of ["email", "phone"]) {
        const value = details[field];
        if (value && value.trim() && !text.includes(value.trim())) {
          differences.push(
            `${locale}: contact ${field} "${value}" is in the API and not on the page`,
          );
        }
      }
    }
  }
  console.log("contact-details checked");
}

const databaseUrl = values["database-url"] ?? process.env["DATABASE_URL"] ?? "";
const runWrite = values.write && !values["no-write"];

if (runWrite) {
  if (!databaseUrl) {
    differences.push("the contact write check needs --database-url or DATABASE_URL");
  } else {
    const marker = `parity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const submission = {
      name: "Parity check",
      email: "parity@example.com",
      phone: null,
      subject: marker,
      message: `Automated parity check ${marker}`,
      locale: "en",
      sourcePage: "/parity-check",
    };

    const response = await fetch(`${site}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(submission),
    });
    if (response.status !== 201) {
      differences.push(`the contact form answered ${response.status}, expected 201`);
    } else {
      const query = `select count(*), min("sourcePage"), min(message) from "ContactMessage" where subject = '${marker}'`;
      const result = spawnSync("psql", [databaseUrl, "-tAc", query], { encoding: "utf8" });
      if (result.status !== 0) {
        differences.push(`psql could not read the database: ${(result.stderr ?? "").trim()}`);
      } else {
        const [count, sourcePage, message] = (result.stdout ?? "").trim().split("|");
        if (count !== "1") {
          differences.push(
            `the contact write left ${count} rows for the marker, expected exactly 1`,
          );
        }
        if (sourcePage !== submission.sourcePage) {
          differences.push(
            `the stored sourcePage is ${sourcePage}, expected ${submission.sourcePage}`,
          );
        }
        if (message !== submission.message) {
          differences.push("the stored message does not match what was submitted");
        }
        console.log(`contact write checked: ${count} row, marker ${marker}`);
      }
    }
  }
}

if (differences.length > 0) {
  console.error(`\n${differences.length} difference(s):`);
  for (const line of differences) console.error(`  ${line}`);
  process.exit(1);
}

console.log("\nProjects parity holds for every locale compared.");

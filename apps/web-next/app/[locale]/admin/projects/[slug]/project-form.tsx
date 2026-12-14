"use client";

import type { Project } from "@prisma/client";
import { useActionState } from "react";

import { updateProject, type ProjectFormState } from "../../actions";

const initialState: ProjectFormState = {};

const field =
  "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ProjectForm({ locale, project }: { locale: string; project: Project }) {
  const [state, formAction, pending] = useActionState(
    updateProject.bind(null, locale, project.slug),
    initialState,
  );

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted-foreground">Title (English)</span>
          <input name="titleEn" defaultValue={project.titleEn} required className={field} />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Title (Arabic)</span>
          <input
            name="titleAr"
            defaultValue={project.titleAr}
            required
            dir="rtl"
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Summary (English)</span>
          <textarea
            name="summaryEn"
            defaultValue={project.summaryEn}
            rows={3}
            required
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Summary (Arabic)</span>
          <textarea
            name="summaryAr"
            defaultValue={project.summaryAr}
            rows={3}
            required
            dir="rtl"
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Description (English)</span>
          <textarea
            name="descriptionEn"
            defaultValue={project.descriptionEn}
            rows={4}
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Description (Arabic)</span>
          <textarea
            name="descriptionAr"
            defaultValue={project.descriptionAr}
            rows={4}
            dir="rtl"
            className={field}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <label className="block text-sm">
          <span className="text-muted-foreground">Status</span>
          <select name="status" defaultValue={project.status} className={field}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Order</span>
          <input
            name="sortOrder"
            type="number"
            defaultValue={project.sortOrder}
            className={`${field} w-28`}
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Version shown on the logo strip</span>
          <input
            name="version"
            defaultValue={project.version}
            placeholder="v1"
            maxLength={12}
            className={`${field} w-32`}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input name="featured" type="checkbox" defaultChecked={project.featured} />
          <span className="text-muted-foreground">Featured</span>
        </label>
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.savedAt ? (
        <p role="status" className="text-sm text-accent">
          Saved.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

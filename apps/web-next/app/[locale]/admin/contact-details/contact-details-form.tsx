"use client";

import { useActionState } from "react";

import {
  publishContactDetails,
  saveContactDetails,
  unpublishContactDetails,
  type ContactFormState,
} from "../contact-actions";

const empty: ContactFormState = {};

const field =
  "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

type Values = {
  email: string;
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  linkedinHref: string;
  githubHref: string;
  availabilityEn: string;
  availabilityAr: string;
};

export function ContactDetailsForm({
  initial,
  status,
  blocker,
}: {
  initial: Values;
  status: string;
  blocker: string | null;
}) {
  const [saveState, save, saving] = useActionState(saveContactDetails.bind(null, "en"), empty);
  const [publishState, publish, publishing] = useActionState(
    publishContactDetails.bind(null, "en"),
    empty,
  );
  const [unpublishState, unpublish, unpublishing] = useActionState(
    unpublishContactDetails.bind(null, "en"),
    empty,
  );

  const message =
    publishState.error ??
    unpublishState.error ??
    saveState.error ??
    publishState.notice ??
    unpublishState.notice ??
    saveState.notice;

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-border bg-card/50 p-4 text-sm">
        <p className="text-muted-foreground">
          {blocker
            ? "These details cannot be published as they stand."
            : "These details can be published as they stand."}
        </p>
      </div>

      {message ? (
        <p
          role="status"
          className={
            publishState.error || unpublishState.error || saveState.error
              ? "rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-foreground"
              : "rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground"
          }
        >
          {message}
        </p>
      ) : null}

      <form action={save} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-muted-foreground">Email</span>
            <input name="email" type="email" defaultValue={initial.email} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Phone shown</span>
            <input name="phone" defaultValue={initial.phone} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Phone link (tel:)</span>
            <input name="phoneHref" defaultValue={initial.phoneHref} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">WhatsApp link</span>
            <input name="whatsappHref" defaultValue={initial.whatsappHref} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">LinkedIn link</span>
            <input name="linkedinHref" defaultValue={initial.linkedinHref} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">GitHub link</span>
            <input name="githubHref" defaultValue={initial.githubHref} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Response line (English)</span>
            <input
              name="availabilityEn"
              defaultValue={initial.availabilityEn}
              placeholder="Replies within one working day."
              className={field}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Response line (Arabic)</span>
            <input
              name="availabilityAr"
              defaultValue={initial.availabilityAr}
              dir="rtl"
              placeholder="برد خلال يوم عمل."
              className={field}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save draft"}
        </button>
      </form>

      <div className="flex flex-wrap gap-3 border-t border-border pt-6">
        <form action={publish}>
          <button
            type="submit"
            disabled={publishing || status === "PUBLISHED"}
            className="rounded-full border border-accent px-5 py-2 text-sm font-medium text-accent disabled:opacity-50"
          >
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </form>
        <form action={unpublish}>
          <button
            type="submit"
            disabled={unpublishing || status !== "PUBLISHED"}
            className="rounded-full border border-border px-5 py-2 text-sm text-foreground disabled:opacity-50"
          >
            {unpublishing ? "Unpublishing…" : "Unpublish"}
          </button>
        </form>
      </div>
    </div>
  );
}

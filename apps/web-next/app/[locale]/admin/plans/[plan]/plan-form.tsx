"use client";

import { useActionState } from "react";

import { publishPlan, savePlan, unpublishPlan, type PlanFormState } from "../../plan-actions";

const initial: PlanFormState = {};

const field =
  "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

type Values = {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  featuresEn: string;
  featuresAr: string;
  deliveryEn: string;
  deliveryAr: string;
  priceEgp: number;
  priceSar: number;
  priceUsd: number;
  sortOrder: number;
};

export function PlanForm({
  locale,
  plan,
  initial: values,
  status,
  blocker,
  approved,
}: {
  locale: string;
  plan: string;
  initial: Values;
  status: string;
  blocker: string | null;
  approved: boolean;
}) {
  const [saveState, save, saving] = useActionState(savePlan.bind(null, locale, plan), initial);
  const [publishState, publish, publishing] = useActionState(
    publishPlan.bind(null, locale, plan),
    initial,
  );
  const [unpublishState, unpublish, unpublishing] = useActionState(
    unpublishPlan.bind(null, locale, plan),
    initial,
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
        <p className="text-foreground">
          Status: <span className="font-medium">{status.toLowerCase()}</span> · Prices:{" "}
          <span className="font-medium">{approved ? "owner approved" : "not approved"}</span>
        </p>
        <p className="mt-1 text-muted-foreground">
          {blocker
            ? "This plan cannot be published as it stands."
            : "This plan can be published as it stands."}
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
            <span className="text-muted-foreground">Name (English)</span>
            <input name="nameEn" defaultValue={values.nameEn} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Name (Arabic)</span>
            <input name="nameAr" defaultValue={values.nameAr} dir="rtl" className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Description (English)</span>
            <textarea
              name="descriptionEn"
              defaultValue={values.descriptionEn}
              rows={3}
              className={field}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Description (Arabic)</span>
            <textarea
              name="descriptionAr"
              defaultValue={values.descriptionAr}
              rows={3}
              dir="rtl"
              className={field}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Included, one per line (English)</span>
            <textarea
              name="featuresEn"
              defaultValue={values.featuresEn}
              rows={5}
              className={field}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Included, one per line (Arabic)</span>
            <textarea
              name="featuresAr"
              defaultValue={values.featuresAr}
              rows={5}
              dir="rtl"
              className={field}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Delivery (English)</span>
            <input name="deliveryEn" defaultValue={values.deliveryEn} className={field} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Delivery (Arabic)</span>
            <input name="deliveryAr" defaultValue={values.deliveryAr} dir="rtl" className={field} />
          </label>
        </div>

        <fieldset className="rounded-2xl border border-border p-4">
          <legend className="px-2 text-sm text-muted-foreground">
            Prices, set per market rather than converted
          </legend>
          <div className="grid gap-4 sm:grid-cols-4">
            <label className="block text-sm">
              <span className="text-muted-foreground">EGP</span>
              <input
                name="priceEgp"
                type="number"
                min={0}
                step={1}
                defaultValue={values.priceEgp}
                className={field}
              />
            </label>
            <label className="block text-sm">
              <span className="text-muted-foreground">SAR</span>
              <input
                name="priceSar"
                type="number"
                min={0}
                step={1}
                defaultValue={values.priceSar}
                className={field}
              />
            </label>
            <label className="block text-sm">
              <span className="text-muted-foreground">USD</span>
              <input
                name="priceUsd"
                type="number"
                min={0}
                step={1}
                defaultValue={values.priceUsd}
                className={field}
              />
            </label>
            <label className="block text-sm">
              <span className="text-muted-foreground">Order</span>
              <input
                name="sortOrder"
                type="number"
                step={1}
                defaultValue={values.sortOrder}
                className={field}
              />
            </label>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Changing a price takes a published plan off the site until the owner publishes it again.
          </p>
        </fieldset>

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

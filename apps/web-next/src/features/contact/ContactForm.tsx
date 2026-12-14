"use client";

import { useState } from "react";

import { useI18n } from "@/i18n/use-i18n";

type State = "idle" | "sending" | "sent" | "error";
type ApiErrorCode =
  | "name_required"
  | "name_too_long"
  | "email_invalid"
  | "email_too_long"
  | "phone_too_long"
  | "subject_too_long"
  | "message_too_short"
  | "message_too_long"
  | "source_page_too_long"
  | "invalid_json"
  | "request_too_large"
  | "storage_failed";

const fieldClass =
  "mt-1 w-full rounded-xl border border-primary-foreground/25 bg-primary-foreground/5 px-3 py-2 text-sm text-primary-foreground placeholder:text-primary-foreground/40 focus-visible:border-accent focus-visible:outline-none";

export function ContactForm() {
  const { t, locale } = useI18n();
  const copy = t.contact.form;
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    setState("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          subject: data.get("subject"),
          message: data.get("message"),
          honeypot: data.get("company"),
          locale,
          sourcePage: window.location.pathname,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: ApiErrorCode;
        };
        setError((payload.error && copy.validation[payload.error]) || copy.error);
        setState("error");
        return;
      }

      form.reset();
      setState("sent");
    } catch {
      setError(copy.error);
      setState("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-primary-foreground/15 p-6">
      <p className="text-sm text-primary-foreground/80">{copy.title}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-primary-foreground/70">
          {copy.name}
          <input name="name" required maxLength={120} autoComplete="name" className={fieldClass} />
        </label>
        <label className="text-xs text-primary-foreground/70">
          {copy.email}
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className={fieldClass}
          />
        </label>
        <label className="text-xs text-primary-foreground/70">
          {copy.phone}
          <input name="phone" maxLength={40} autoComplete="tel" className={fieldClass} />
        </label>
        <label className="text-xs text-primary-foreground/70">
          {copy.subject}
          <input name="subject" maxLength={160} className={fieldClass} />
        </label>
      </div>

      <label className="mt-3 block text-xs text-primary-foreground/70">
        {copy.message}
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={4}
          className={fieldClass}
        />
      </label>

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-60"
        >
          {state === "sending" ? copy.sending : copy.submit}
        </button>
        {state === "sent" && (
          <p role="status" className="text-xs text-primary-foreground/75">
            {copy.success}
          </p>
        )}
        {state === "error" && (
          <p
            role="alert"
            className="rounded-lg bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground"
          >
            {error}
          </p>
        )}
      </div>
    </form>
  );
}

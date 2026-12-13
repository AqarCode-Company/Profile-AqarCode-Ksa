"use client";

import { useActionState } from "react";

import { signIn, type LoginState } from "../actions";

const initialState: LoginState = {};

export function LoginForm({ locale }: { locale: string }) {
  const [state, formAction, pending] = useActionState(signIn.bind(null, locale), initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <label className="block text-sm">
        <span className="text-muted-foreground">Email</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted-foreground">Password</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

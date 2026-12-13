"use client";

import { useActionState } from "react";

import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { signIn, type LoginState } from "@/app/actions/auth";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <Field label="البريد الإلكتروني">
        <Input
          type="email"
          name="email"
          dir="ltr"
          required
          autoComplete="username"
          placeholder="admin@aqarcode.dev"
          className="text-start"
        />
      </Field>

      <Field label="كلمة المرور">
        <Input type="password" name="password" required autoComplete="current-password" dir="ltr" />
      </Field>

      {state.error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <SubmitButton pendingLabel="جارٍ الدخول…" className="w-full">
        دخول
      </SubmitButton>
    </form>
  );
}

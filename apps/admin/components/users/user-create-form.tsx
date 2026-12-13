"use client";

import { UserPlus } from "lucide-react";
import { useActionState } from "react";

import { createUserAction, type UserFormState } from "@/app/actions/users";
import { Field, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState: UserFormState = {};

export function UserCreateForm() {
  const [state, formAction] = useActionState(createUserAction, initialState);

  return (
    <form action={formAction} className="space-y-4 p-4 sm:p-5">
      <Field label="الاسم">
        <Input name="name" required maxLength={120} placeholder="مصطفى سعيد" />
      </Field>

      <Field label="البريد الإلكتروني">
        <Input name="email" type="email" dir="ltr" required placeholder="name@aqarcode.dev" />
      </Field>

      <Field label="كلمة المرور" hint="١٠ حروف على الأقل. هتتسجّل مشفّرة.">
        <Input
          name="password"
          type="password"
          dir="ltr"
          required
          minLength={10}
          autoComplete="new-password"
        />
      </Field>

      <Field label="الصلاحية" hint="المالك يقدر يحذف ويدير الفريق؛ المحرّر بيعدّل المحتوى بس.">
        <Select name="role" defaultValue="EDITOR">
          <option value="EDITOR">محرّر</option>
          <option value="OWNER">مالك</option>
        </Select>
      </Field>

      {state.error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.created ? (
        <p role="status" className="rounded-xl bg-primary/10 px-3 py-2 text-sm text-primary">
          تمت إضافة {state.created}.
        </p>
      ) : null}

      <SubmitButton pendingLabel="جارٍ الإضافة…" className="w-full">
        <UserPlus className="size-4" />
        إضافة عضو
      </SubmitButton>
    </form>
  );
}

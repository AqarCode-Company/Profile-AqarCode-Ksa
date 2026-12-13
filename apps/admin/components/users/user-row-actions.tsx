import { KeyRound, Trash2 } from "lucide-react";

import { deleteUserAction, resetUserPasswordAction } from "@/app/actions/users";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

/** Delete an account, or set a new password for someone who lost theirs. */
export function UserRowActions({
  id,
  email,
  isSelf,
}: {
  readonly id: string;
  readonly email: string;
  readonly isSelf: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <details className="group">
        <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-full border border-border px-3 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary">
          <KeyRound className="size-3.5" />
          كلمة مرور جديدة
        </summary>
        <form
          action={resetUserPasswordAction.bind(null, id)}
          className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background p-2"
        >
          <Input
            name="password"
            type="password"
            dir="ltr"
            required
            minLength={10}
            placeholder="١٠ حروف على الأقل"
            autoComplete="new-password"
            className="mt-0 h-8 w-44 text-xs"
          />
          <SubmitButton variant="secondary" size="sm" pendingLabel="…">
            حفظ
          </SubmitButton>
        </form>
      </details>

      {isSelf ? null : (
        <form action={deleteUserAction.bind(null, id)}>
          <ConfirmSubmit
            message={`تحذف حساب ${email}؟ مش هيقدر يدخل اللوحة بعدها.`}
            className="gap-1.5"
          >
            <Trash2 className="size-3.5" />
            حذف
          </ConfirmSubmit>
        </form>
      )}
    </div>
  );
}

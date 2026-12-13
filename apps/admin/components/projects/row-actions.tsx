import type { AdminProjectStatus } from "@ms-realestate/contracts";
import { Pencil, Send, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";

import { deleteProjectAction, setProjectStatusAction } from "@/app/actions/projects";
import { buttonClass } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";

/** Publish, edit, delete: the three things a row exists to offer. */
export function ProjectRowActions({
  slug,
  title,
  status,
  canDelete,
}: {
  readonly slug: string;
  readonly title: string;
  readonly status: AdminProjectStatus;
  readonly canDelete: boolean;
}) {
  const next: AdminProjectStatus = status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <form action={setProjectStatusAction.bind(null, slug, next)}>
        <SubmitButton variant="ghost" size="sm" pendingLabel="…">
          {status === "PUBLISHED" ? (
            <>
              <Undo2 className="size-3.5" />
              إلغاء النشر
            </>
          ) : (
            <>
              <Send className="size-3.5" />
              نشر
            </>
          )}
        </SubmitButton>
      </form>

      <Link href={`/projects/${slug}`} className={buttonClass("outline", "sm")}>
        <Pencil className="size-3.5" />
        تعديل
      </Link>

      {canDelete ? (
        <form action={deleteProjectAction.bind(null, slug)}>
          <ConfirmSubmit
            message={`تحذف مشروع "${title}" نهائيًا؟ الحذف مش بيترجع.`}
            className="gap-1.5"
          >
            <Trash2 className="size-3.5" />
            حذف
          </ConfirmSubmit>
        </form>
      ) : null}
    </div>
  );
}

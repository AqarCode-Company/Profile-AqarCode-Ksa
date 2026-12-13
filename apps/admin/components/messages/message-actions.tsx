import type { ContactStatus } from "@ms-realestate/contracts";
import { Archive, Check, MailCheck, MailOpen } from "lucide-react";

import { setMessageStatusAction } from "@/app/actions/messages";
import { SubmitButton } from "@/components/ui/submit-button";

/** Reading a message is a state change, so each step is one click and one audit line. */
export function MessageActions({
  id,
  status,
}: {
  readonly id: string;
  readonly status: ContactStatus;
}) {
  const steps: readonly {
    readonly label: string;
    readonly to: ContactStatus;
    readonly icon: typeof Check;
  }[] = [
    { label: "مقروءة", to: "READ", icon: MailOpen },
    { label: "تم الرد", to: "REPLIED", icon: MailCheck },
    { label: "أرشفة", to: "ARCHIVED", icon: Archive },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {steps
        .filter((step) => step.to !== status)
        .map((step) => {
          const Icon = step.icon;
          return (
            <form key={step.to} action={setMessageStatusAction.bind(null, id, step.to)}>
              <SubmitButton variant="outline" size="sm" pendingLabel="…">
                <Icon className="size-3.5" />
                {step.label}
              </SubmitButton>
            </form>
          );
        })}

      {status !== "NEW" ? (
        <form action={setMessageStatusAction.bind(null, id, "NEW")}>
          <SubmitButton variant="ghost" size="sm" pendingLabel="…">
            إرجاع لجديدة
          </SubmitButton>
        </form>
      ) : null}
    </div>
  );
}

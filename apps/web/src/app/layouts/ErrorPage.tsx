import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/use-i18n";
import { reportApplicationError } from "@/lib/error-reporting";

export function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const { locale, t } = useI18n();

  useEffect(() => {
    reportApplicationError(error, { boundary: "root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {t.errors.errorTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.errors.errorBody}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            {t.errors.retry}
          </Button>
          <Button asChild variant="outline">
            <Link to="/$locale" params={{ locale }}>
              {t.errors.goHome}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

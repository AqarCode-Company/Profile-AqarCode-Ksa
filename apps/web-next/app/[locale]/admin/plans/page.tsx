import Link from "next/link";
import { PLAN_IDS, priceSnapshot, type PlanId } from "@ms-realestate/contracts";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const label: Record<PlanId, string> = {
  starter: "Starter",
  mid: "Mid",
  expanded: "Expanded",
  custom: "Custom",
};

export default async function PlansListPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const rows = await prisma.planCopy.findMany();
  const byId = new Map(rows.map((row) => [row.id, row]));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Plans</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            The pricing table. A published plan is what the site shows; anything not published is
            rendered from the prices and copy in code, so the site never depends on this screen.
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-start text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-start">Plan</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-start">EGP</th>
              <th className="px-4 py-3 text-start">SAR</th>
              <th className="px-4 py-3 text-start">USD</th>
              <th className="px-4 py-3 text-start">Prices</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {PLAN_IDS.map((id) => {
              const row = byId.get(id);
              const approved = row ? row.approvedPrices?.trim() === priceSnapshot(row) : false;
              return (
                <tr key={id} className="border-t border-border">
                  <td className="px-4 py-3 text-foreground">{label[id]}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        row?.status === "PUBLISHED"
                          ? "rounded-full bg-accent/15 px-2.5 py-1 text-xs text-accent"
                          : "rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                      }
                    >
                      {row ? row.status.toLowerCase() : "code only"}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {row ? row.priceEgp.toLocaleString("en") : "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {row ? row.priceSar.toLocaleString("en") : "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {row ? row.priceUsd.toLocaleString("en") : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {row ? (
                      approved ? (
                        <span className="text-muted-foreground">owner approved</span>
                      ) : (
                        <span className="text-accent">needs the owner</span>
                      )
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <Link
                      href={`/${locale}/admin/plans/${id}`}
                      className="text-accent underline-offset-4 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

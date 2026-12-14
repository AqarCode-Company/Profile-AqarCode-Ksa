import { contactPublishBlockers } from "@ms-realestate/contracts";

import { siteContactDetails } from "@/features/contact/content";
import { prisma } from "@/lib/prisma";

import { ContactDetailsForm } from "./contact-details-form";

export const dynamic = "force-dynamic";

export default async function ContactDetailsPage() {
  const row = await prisma.contactDetail.findUnique({ where: { id: "site" } });

  // The form opens on what the page shows today, so a first save cannot blank a channel.
  const initial = {
    email: row?.email || siteContactDetails.email,
    phone: row?.phone || siteContactDetails.phone,
    phoneHref: row?.phoneHref || siteContactDetails.phoneHref,
    whatsappHref: row?.whatsappHref || siteContactDetails.whatsappHref,
    linkedinHref: row?.linkedinHref || siteContactDetails.linkedinHref,
    githubHref: row?.githubHref || siteContactDetails.githubHref,
    availabilityEn: row?.availabilityEn ?? "",
    availabilityAr: row?.availabilityAr ?? "",
  };

  const blocker = row ? contactPublishBlockers(row) : "not_saved";

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Contact details</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
        What the contact page shows. Published details replace the identity in code; anything not
        published leaves the page exactly as it is today.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Status:{" "}
        <span className="font-medium">{row ? row.status.toLowerCase() : "no record yet"}</span>
        {row?.publishedAt ? ` · published ${row.publishedAt.toISOString().slice(0, 10)}` : ""}
      </p>

      <ContactDetailsForm initial={initial} status={row?.status ?? "DRAFT"} blocker={blocker} />
    </div>
  );
}

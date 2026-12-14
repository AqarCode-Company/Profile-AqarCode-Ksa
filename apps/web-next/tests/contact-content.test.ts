import { describe, expect, test } from "bun:test";

import { siteContactDetails } from "../src/features/contact/content";
import { channelsFrom } from "../src/features/contact/content";
import { toContactDetails, type ContactRow } from "../src/lib/contact-content";

const row = (overrides: Partial<ContactRow> = {}): ContactRow => ({
  email: "studio@example.com",
  phone: "+20 100 000 0000",
  phoneHref: "tel:+201000000000",
  whatsappHref: "https://wa.me/201000000000",
  linkedinHref: "https://linkedin.com/in/example",
  githubHref: "https://github.com/example",
  availabilityEn: "Replies within one working day.",
  availabilityAr: "برد خلال يوم عمل.",
  ...overrides,
});

describe("contact details on the site", () => {
  test("no published record means the identity in code, unchanged", () => {
    expect(toContactDetails(null, "en")).toEqual(siteContactDetails);
  });

  test("a published record is shown in the reader's language", () => {
    expect(toContactDetails(row(), "en").email).toBe("studio@example.com");
    expect(toContactDetails(row(), "ar").availability).toBe("برد خلال يوم عمل.");
    expect(toContactDetails(row(), "en").availability).toBe("Replies within one working day.");
  });

  test("an empty field falls back to the code value rather than blanking a channel", () => {
    const details = toContactDetails(row({ email: "  ", githubHref: "" }), "en");
    expect(details.email).toBe(siteContactDetails.email);
    expect(details.githubHref).toBe(siteContactDetails.githubHref);
  });

  test("a record with no response line leaves the badge to the dictionary", () => {
    expect(
      toContactDetails(row({ availabilityEn: "", availabilityAr: "" }), "en").availability,
    ).toBeNull();
  });

  test("the channels are built from the details, links and all", () => {
    const channels = channelsFrom(toContactDetails(row(), "en"));
    expect(channels.map((c) => c.key)).toEqual(["email", "phone", "linkedin", "github"]);
    expect(channels[0]?.href).toBe("mailto:studio@example.com");
    expect(channels[2]?.value).toBe("linkedin.com/in/example");
  });
});

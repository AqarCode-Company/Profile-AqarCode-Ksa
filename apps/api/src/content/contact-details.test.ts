import { describe, expect, test } from "bun:test";
import { contactPublishBlockers } from "@ms-realestate/contracts";

import { parseContactDetails } from "./contact-details.service";

const complete = {
  email: "m.ssaid356@gmail.com",
  phone: "+20 10 2629 6173",
  phoneHref: "tel:+201026296173",
  whatsappHref: "https://wa.me/201026296173",
  linkedinHref: "https://linkedin.com/in/mostafasamirsaid",
  githubHref: "https://github.com/Mostafa-SAID7",
  availabilityEn: "Replies within one working day.",
  availabilityAr: "برد خلال يوم عمل.",
};

describe("publishing the contact details", () => {
  test("a complete record publishes", () => {
    expect(contactPublishBlockers(complete)).toBeNull();
  });

  test("both languages are required", () => {
    expect(contactPublishBlockers({ ...complete, availabilityAr: "" })).toBe(
      "availability_required",
    );
  });

  test("a broken channel stops the publish", () => {
    expect(contactPublishBlockers({ ...complete, email: "not-an-email" })).toBe("email_invalid");
    expect(contactPublishBlockers({ ...complete, phone: "123" })).toBe("phone_invalid");
    expect(contactPublishBlockers({ ...complete, phoneHref: "+201026296173" })).toBe(
      "phone_link_invalid",
    );
    expect(contactPublishBlockers({ ...complete, whatsappHref: "http://wa.me/1" })).toBe(
      "whatsapp_link_invalid",
    );
    expect(contactPublishBlockers({ ...complete, linkedinHref: "" })).toBe("linkedin_link_invalid");
    expect(contactPublishBlockers({ ...complete, githubHref: "github.com/x" })).toBe(
      "github_link_invalid",
    );
  });
});

describe("saving the contact details", () => {
  test("values are trimmed and capped", () => {
    const parsed = parseContactDetails({ email: "  a@b.co  ", phone: "x".repeat(60) });
    expect(parsed.email).toBe("a@b.co");
    expect(parsed.phone.length).toBe(40);
  });

  test("a missing field is empty rather than a crash", () => {
    expect(parseContactDetails({})).toEqual({
      email: "",
      phone: "",
      phoneHref: "",
      whatsappHref: "",
      linkedinHref: "",
      githubHref: "",
      availabilityEn: "",
      availabilityAr: "",
    });
  });
});

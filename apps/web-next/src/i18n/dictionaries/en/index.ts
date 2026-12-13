import { about } from "./about";
import { consent } from "./consent";
import { contact } from "./contact";
import { errors } from "./errors";
import { expertise } from "./expertise";
import { experience } from "./experience";
import { footer } from "./footer";
import { hero } from "./hero";
import { impact } from "./impact";
import { language } from "./language";
import { meta } from "./meta";
import { nav } from "./navigation";
import { projects } from "./projects";
import { studio } from "./studio";
import { techStack } from "./tech-stack";
import { theme } from "./theme";

/**
 * English is the reference dictionary. Its inferred shape is the contract that
 * every other locale must satisfy — adding a key here breaks the Arabic build
 * until the matching key is added there.
 */
export const en = {
  meta,
  nav,
  consent,
  language,
  theme,
  hero,
  impact,
  projects,
  expertise,
  studio,
  techStack,
  experience,
  about,
  contact,
  footer,
  errors,
};

export type Dictionary = typeof en;

import type { Dictionary } from "../en";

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

/** Every section is checked against English at compile time — no silent drift. */
export const ar: Dictionary = {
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

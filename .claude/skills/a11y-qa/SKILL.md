---
name: a11y-qa
description: Check or fix accessibility and responsive behaviour across the public site and the dashboard. Use for issue #81, for any change to layout, navigation, forms, focus, colour or motion, and before calling a screen finished.
---

# Accessibility and responsive QA

`ACCESSIBILITY.md` at the root is the contract. This skill is how to hold it.

## The matrix

Every screen is checked across three axes together, not one at a time:

- **Viewport:** 390, 768, 1024, 1280.
- **Input:** keyboard only, and pointer.
- **Locale:** Arabic RTL and English LTR.

That is twelve combinations per screen, and the failures live in the combinations - a focus ring that works in LTR and disappears in RTL, a drawer that traps focus at 390 and not at 768.

## What to check

1. Keyboard: every control reachable, in a visible order, with a focus indicator that survives the token colours. Escape closes what it opened, and focus returns to where it came from.
2. Semantics: one main landmark, headings in order, form fields with labels, images with meaningful alt or none.
3. Contrast against the actual token values, in both themes if both ship.
4. RTL: logical properties rather than left/right, mirrored icons where direction carries meaning, numbers and dates formatted for the locale.
5. Motion: respect reduced-motion.
6. Forms: errors announced, not only coloured.

## How to verify

Automated tools catch a fraction. Run them, then drive the screen with the keyboard yourself and say what you did.

```bash
bun run --cwd apps/web-next test
bun run --cwd apps/admin test
```

Existing tests cover some accessibility helpers; they do not replace the manual pass. State plainly which checks ran and which did not - "axe clean" is not "checked".

## Reporting

List the combinations checked, the failures found, and the ones fixed. A finding you could not fix belongs in the issue, not in a comment nobody reads.

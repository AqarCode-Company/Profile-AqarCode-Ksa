# Design tokens

The brand palette and the semantic colours the surfaces paint with, as plain CSS custom
properties. No framework, no build step: a stylesheet imports `tokens.css` and the variables are
there.

```css
@import "@ms-realestate/tokens/tokens.css";
```

## What belongs here

A token belongs here when more than one surface needs it, or when it is a brand value. A colour,
shadow or radius used on one page belongs in that page's own stylesheet. Light and dark are always
declared together, so a token cannot ship in one theme only.

## What does not

Component look and behaviour: a button's padding, a card's hover radius, the site's editorial
serif, the dashboard's table density. Sharing those would couple two apps that are allowed to
differ. Each app keeps its own `app.css`/`globals.css` for layout and component styles, and imports
this package for the palette underneath.

## Who reads it today

- `apps/web-next/src/styles/app.css` imports it and keeps only its own layer on top: the font
  stacks, the section "craft" layer (edges, grid, scrim) and the page styles.
- `apps/admin/app/globals.css` imports this package too. It keeps the dashboard's Arabic-first
  font order and its own component and edge styles; the site's English-first order stays local.

## Adding a token

1. Add it to both `:root` and `.dark` in `tokens.css`, with a comment saying what it is for.
2. Read it where it is used; do not repeat the literal value.
3. If it is a text colour, check the pair it sits on (`--foreground` on `--background`,
   `--primary-foreground` on `--primary`, `--muted-foreground` on `--muted`).

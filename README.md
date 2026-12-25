# CV Builder

A single-page CV builder. Fill in the form, watch the preview, export a PDF.
Everything stays in your browser (localStorage). There is no backend and no account.

## What it does

- Sections: Personal, Summary, Experience, Education, Skills. Entries can be dragged to reorder.
- Four themes: Harvard, FAANG, Dense, Baskerville.
- Paper: A4 (default) or US Letter.
- Header spacing: Tight, Normal or Airy gap between the name and the contact line.
- The live preview is the real PDF, rendered page by page. What you see is what you export.

## How it works

- `lib/schema.ts` defines the CV data (zod). Saved data is validated on load; anything that
  fails is copied to a `cv-builder-backup-<time>` key instead of being deleted.
- `lib/pdf/document.tsx` builds the CV with `@react-pdf/renderer`. `lib/pdf/themes.ts` holds
  the four themes and registers the fonts in `public/fonts`.
- `lib/pdf/preview.tsx` generates that same PDF and draws each page with `pdfjs-dist`.
  Export (`lib/pdf/export.tsx`) downloads the same document.
- `lib/sections/*` are the form tabs. `lib/tips/*` is the tips modal.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build, needs no network (all fonts are local)
npm run lint
```

## Adding a theme

1. Add the id to `THEMES` in `lib/schema.ts`.
2. Add a `PdfTheme` in `lib/pdf/themes.ts` and register any new font files from `public/fonts`.
   Use static font files (one per weight). react-pdf can't read weights from variable fonts.

## Fonts

All fonts are under the SIL Open Font License: Source Serif 4, Libre Caslon Text,
Libre Baskerville and Inter (CV), plus Geist and Instrument Serif (interface).

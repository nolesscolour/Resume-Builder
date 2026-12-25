# CV Builder

A single-page CV builder. Fill in the form, watch the preview, export a PDF.
Everything stays in your browser (localStorage). There is no backend and no account.

## What it does

- Sections: Personal, Summary, Experience, Projects, Education, Skills, Certifications.
  Entries can be dragged to reorder.
- Four themes: Harvard, FAANG, Dense, Baskerville. Paper: A4 (default) or US Letter.
- Header spacing (Tight, Normal, Airy) and date placement (on the role line, or right-aligned).
- Month/Year pickers for dates. Degrees ending in the future print "Expected 2027".
- The live preview is the real PDF, rendered page by page. What you see is what you export.
- Backup & restore: download the CV as a JSON file, restore it on any device, or bring back
  one of the last five versions this browser kept (before a reset or restore).

## ATS

The PDF is built to survive automated parsing. Checked with pdftotext, pdfminer and pypdf:

- One column, real text, embedded fonts with Unicode mapping, standard section names.
- Section titles keep letter spacing under ~0.06em. Wider tracking reads as "W O R K".
- Dates default to the role line ("Role · Location · Mar 2022 – Present") as one text run.
  Right-aligned dates are offered for looks, with a warning: pdfminer moves them out of order.
- Contact details and project links are real PDF links.

## How it works

- `lib/schema.ts` defines the CV data (zod). Saved data is validated on load; anything that
  fails is copied to a `cv-builder-backup-<time>` key instead of being deleted.
- `lib/pdf/document.tsx` builds the CV with `@react-pdf/renderer`. `lib/pdf/themes.ts` holds
  the four themes and registers the fonts in `public/fonts`.
- `lib/pdf/preview.tsx` generates that same PDF and draws each page with `pdfjs-dist`.
  Export (`lib/pdf/export.tsx`) downloads the same document.
- `lib/sections/*` are the form tabs. Projects and Certifications use the shared
  `entry-list.tsx`; `date-cell.tsx` is the Month/Year picker. `lib/tips/*` is the tips modal.
- `lib/dates.ts` parses and formats dates (stored as `MM/YYYY` or `YYYY`).
- `lib/store.ts` loads, autosaves (flushed when the tab is hidden) and backs up the CV.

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

The serif CV fonts are static instances cut from the full Google Fonts variable files
(full Latin, Latin Extended and Vietnamese where the family has it). Each instance needs a
unique PostScript name, or react-pdf treats all weights as one font. Libre Caslon and Libre
Baskerville have no rupee sign or Vietnamese; those characters fall back to Source Serif.

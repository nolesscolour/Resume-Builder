import { Font, type Styles } from "@react-pdf/renderer";
import type { PaperSize, ThemeId } from "@/lib/schema";

type Style = Styles[string];

// Register fonts once at module load

Font.register({
  family: "Inter",
  fonts: [
    { src: "/fonts/Inter-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/Inter-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
    { src: "/fonts/Inter-Medium.ttf", fontWeight: 500 },
    { src: "/fonts/Inter-MediumItalic.ttf", fontWeight: 500, fontStyle: "italic" },
    { src: "/fonts/Inter-SemiBold.ttf", fontWeight: 600 },
    { src: "/fonts/Inter-SemiBoldItalic.ttf", fontWeight: 600, fontStyle: "italic" },
    { src: "/fonts/Inter-Bold.ttf", fontWeight: 700 },
    { src: "/fonts/Inter-BoldItalic.ttf", fontWeight: 700, fontStyle: "italic" },
    { src: "/fonts/Inter-ExtraBold.ttf", fontWeight: 800 },
    { src: "/fonts/Inter-ExtraBoldItalic.ttf", fontWeight: 800, fontStyle: "italic" },
    { src: "/fonts/Inter-Black.ttf", fontWeight: 900 },
    { src: "/fonts/Inter-BlackItalic.ttf", fontWeight: 900, fontStyle: "italic" },
  ],
});

// Static weights. react-pdf can't pick weights out of a variable font, so the
// old single SourceSerif4.ttf rendered every weight as regular.
Font.register({
  family: "SourceSerif",
  fonts: [
    { src: "/fonts/SourceSerif4-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/SourceSerif4-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
    { src: "/fonts/SourceSerif4-SemiBold.ttf", fontWeight: 600 },
    { src: "/fonts/SourceSerif4-Bold.ttf", fontWeight: 700 },
    { src: "/fonts/SourceSerif4-BoldItalic.ttf", fontWeight: 700, fontStyle: "italic" },
  ],
});

// Libre Baskerville and Libre Caslon have no rupee sign and no Vietnamese.
// react-pdf takes those characters from the next font in the stack.
const BASKERVILLE_STACK = ["LibreBaskerville", "SourceSerif"];
const CASLON_STACK = ["LibreCaslon", "SourceSerif"];

// CVs read badly with words split across lines. Turn hyphenation off.
Font.registerHyphenationCallback((word) => [word]);

Font.register({
  family: "LibreCaslon",
  fonts: [
    { src: "/fonts/LibreCaslonText-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/LibreCaslonText-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
    { src: "/fonts/LibreCaslonText-Bold.ttf", fontWeight: 700 },
  ],
});

Font.register({
  family: "LibreBaskerville",
  fonts: [
    { src: "/fonts/LibreBaskerville-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/LibreBaskerville-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
    { src: "/fonts/LibreBaskerville-SemiBold.ttf", fontWeight: 600 },
    { src: "/fonts/LibreBaskerville-Bold.ttf", fontWeight: 700 },
    { src: "/fonts/LibreBaskerville-BoldItalic.ttf", fontWeight: 700, fontStyle: "italic" },
  ],
});

export type PdfThemeId = ThemeId;

export type PdfTheme = {
  id: PdfThemeId;
  label: string;
  pageStyle: Style;
  headerStyle: Style;
  nameStyle: Style;
  contactRowStyle: Style;
  contactItemStyle: Style;
  contactSeparator: string;
  sectionStyle: Style;
  sectionTitleStyle: Style;
  itemHeaderStyle: Style;
  itemTitleStyle: Style;
  itemDateStyle: Style;
  itemSubtitleStyle: Style;
  bulletListStyle: Style;
  bulletItemStyle: Style;
  bulletDotStyle: Style;
  bulletTextStyle: Style;
  bodyStyle: Style;
  mutedStyle: Style;
};

// ATS rule: keep letterSpacing under ~0.06em (0.6pt at 10pt). Wider tracking
// makes parsers read headings as single letters ("W O R K") and lose sections.

// Color constants
const INK = "#1a1a1a";
const INK_SOFT = "#4a4843";
const INK_MID = "#8a8780";
const HAIRLINE = "#cdc6b1";

// Page padding for all themes
const PAGE_PADDING_NORMAL = 56; // ~0.78 inches
const PAGE_PADDING_DENSE = 40;  // ~0.55 inches

export const HARVARD: PdfTheme = {
  id: "harvard",
  label: "Harvard",
  pageStyle: {
    backgroundColor: "#ffffff",
    paddingTop: PAGE_PADDING_NORMAL,
    paddingBottom: PAGE_PADDING_NORMAL,
    paddingHorizontal: PAGE_PADDING_NORMAL,
    fontFamily: "SourceSerif",
    fontSize: 11,
    color: INK,
    lineHeight: 1.5,
  },
  headerStyle: {
    flexDirection: "column",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: INK,
    paddingBottom: 6,
    marginBottom: 12,
  },
  nameStyle: {
    fontFamily: CASLON_STACK,
    fontSize: 24,
    fontWeight: 700,
    letterSpacing: 1.4,
    color: INK,
    textTransform: "uppercase",
    lineHeight: 1,
    marginBottom: 6,
  },
  contactRowStyle: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 2,
    fontSize: 10,
  },
  contactItemStyle: { color: INK_SOFT },
  contactSeparator: "  ·  ",
  sectionStyle: { marginBottom: 10 },
  sectionTitleStyle: {
    fontFamily: CASLON_STACK,
    fontSize: 11.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    borderBottomWidth: 0.75,
    borderBottomColor: INK,
    paddingBottom: 1,
    marginBottom: 4,
  },
  itemHeaderStyle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  itemTitleStyle: { fontWeight: 700, fontSize: 12 },
  itemDateStyle: { fontSize: 10, color: INK_SOFT },
  itemSubtitleStyle: { fontSize: 10, marginBottom: 1, fontStyle: "italic", fontWeight: 400, color: INK_SOFT },
  bulletListStyle: { marginTop: 1, marginLeft: 14 },
  bulletItemStyle: { flexDirection: "row", marginBottom: 0 },
  bulletDotStyle: { width: 10, fontSize: 10 },
  bulletTextStyle: { flex: 1, fontSize: 10 },
  bodyStyle: { fontSize: 11 },
  mutedStyle: { fontSize: 10, color: INK_SOFT },
};

export const FAANG: PdfTheme = {
  id: "faang",
  label: "FAANG",
  pageStyle: {
    backgroundColor: "#ffffff",
    paddingTop: PAGE_PADDING_NORMAL,
    paddingBottom: PAGE_PADDING_NORMAL,
    paddingHorizontal: PAGE_PADDING_NORMAL,
    fontFamily: "Inter",
    fontSize: 10,
    color: INK,
    lineHeight: 1.4,
  },
  headerStyle: {
    flexDirection: "column",
    alignItems: "flex-start",
    borderBottomWidth: 2,
    borderBottomColor: INK,
    paddingBottom: 10,
    marginBottom: 14,
  },
  nameStyle: {
    fontFamily: "Inter",
    fontWeight: 900,
    fontSize: 24,
    color: INK,
    lineHeight: 1,
    marginBottom: 8,
  },
  contactRowStyle: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
    fontSize: 9,
  },
  contactItemStyle: { color: INK_SOFT },
  contactSeparator: "  ·  ",
  sectionStyle: { marginBottom: 14 },
  sectionTitleStyle: {
    fontFamily: "Inter",
    fontSize: 10,
    fontWeight: 900,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: INK,
    marginBottom: 6,
  },
  itemHeaderStyle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  itemTitleStyle: { fontWeight: 900, fontSize: 10.5 },
  itemDateStyle: { fontSize: 9, color: INK_MID },
  itemSubtitleStyle: { fontSize: 10, color: INK_SOFT, marginBottom: 2 },
  bulletListStyle: { marginTop: 2, marginLeft: 0 },
  bulletItemStyle: { flexDirection: "row", marginBottom: 1 },
  bulletDotStyle: { width: 10, fontSize: 10 },
  bulletTextStyle: { flex: 1, fontSize: 10 },
  bodyStyle: { fontSize: 10 },
  mutedStyle: { fontSize: 9, color: INK_MID },
};

export const DENSE: PdfTheme = {
  id: "dense",
  label: "Dense",
  pageStyle: {
    backgroundColor: "#ffffff",
    paddingTop: PAGE_PADDING_DENSE,
    paddingBottom: PAGE_PADDING_DENSE,
    paddingHorizontal: PAGE_PADDING_DENSE,
    fontFamily: "Inter",
    fontSize: 9.5,
    color: INK,
    lineHeight: 1.3,
  },
  headerStyle: {
    flexDirection: "column",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  nameStyle: {
    fontFamily: "Inter",
    fontWeight: 900,
    fontSize: 18,
    color: INK,
    lineHeight: 1,
    marginBottom: 6,
  },
  contactRowStyle: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 3,
    fontSize: 8.5,
  },
  contactItemStyle: { color: INK_SOFT },
  contactSeparator: "  ·  ",
  sectionStyle: { marginBottom: 8 },
  sectionTitleStyle: {
    fontFamily: "Inter",
    fontSize: 9,
    fontWeight: 900,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: INK,
    marginBottom: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: HAIRLINE,
    paddingBottom: 1,
  },
  itemHeaderStyle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  itemTitleStyle: { fontWeight: 900, fontSize: 10 },
  itemDateStyle: { fontSize: 8.5, color: INK_MID },
  itemSubtitleStyle: { fontSize: 9.5, color: INK_SOFT },
  bulletListStyle: { marginTop: 1, marginLeft: 0 },
  bulletItemStyle: { flexDirection: "row", marginBottom: 0 },
  bulletDotStyle: { width: 8, fontSize: 9.5 },
  bulletTextStyle: { flex: 1, fontSize: 9.5 },
  bodyStyle: { fontSize: 9.5 },
  mutedStyle: { fontSize: 8.5, color: INK_MID },
};

// Editorial classic: centred name in regular weight, italic contact line,
// centred spaced section titles over a hairline, italic dates.
export const BASKERVILLE: PdfTheme = {
  id: "baskerville",
  label: "Baskerville",
  pageStyle: {
    backgroundColor: "#ffffff",
    paddingTop: PAGE_PADDING_NORMAL,
    paddingBottom: PAGE_PADDING_NORMAL,
    paddingHorizontal: PAGE_PADDING_NORMAL,
    fontFamily: BASKERVILLE_STACK,
    fontSize: 10,
    color: INK,
    lineHeight: 1.45,
  },
  headerStyle: {
    flexDirection: "column",
    alignItems: "center",
    marginBottom: 14,
  },
  nameStyle: {
    fontFamily: BASKERVILLE_STACK,
    fontSize: 26,
    fontWeight: 400,
    letterSpacing: 0.4,
    color: INK,
    // Libre Baskerville's ascent+descent is 1.24em; lineHeight 1 crops the
    // descender space and pushes the name onto the contact line.
    lineHeight: 1.24,
    marginBottom: 8,
  },
  contactRowStyle: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    textAlign: "center",
    fontSize: 9,
    fontStyle: "italic",
  },
  contactItemStyle: { color: INK_SOFT },
  contactSeparator: "  ·  ",
  sectionStyle: { marginBottom: 12 },
  sectionTitleStyle: {
    fontFamily: BASKERVILLE_STACK,
    fontSize: 9.5,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: 0.55,
    textAlign: "center",
    borderBottomWidth: 0.5,
    borderBottomColor: INK,
    paddingBottom: 3,
    marginBottom: 6,
  },
  itemHeaderStyle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  itemTitleStyle: { fontWeight: 700, fontSize: 10.5 },
  itemDateStyle: { fontSize: 9.5, fontStyle: "italic", color: INK_SOFT },
  itemSubtitleStyle: { fontSize: 10, fontStyle: "italic", color: INK_SOFT, marginBottom: 1 },
  bulletListStyle: { marginTop: 2, marginLeft: 12 },
  bulletItemStyle: { flexDirection: "row", marginBottom: 1 },
  bulletDotStyle: { width: 10, fontSize: 10 },
  bulletTextStyle: { flex: 1, fontSize: 10 },
  bodyStyle: { fontSize: 10 },
  mutedStyle: { fontSize: 9.5, color: INK_SOFT },
};

export const PDF_THEMES: Record<PdfThemeId, PdfTheme> = {
  harvard: HARVARD,
  faang: FAANG,
  dense: DENSE,
  baskerville: BASKERVILLE,
};

export function getPdfTheme(id: PdfThemeId): PdfTheme {
  return PDF_THEMES[id] ?? HARVARD;
}

export type { PaperSize } from "@/lib/schema";

export const PAPER_SIZES: Record<
  PaperSize,
  { label: string; pdfSize: "LETTER" | "A4"; widthPt: number; heightPt: number }
> = {
  letter: { label: "Letter", pdfSize: "LETTER", widthPt: 612, heightPt: 792 },
  a4: { label: "A4", pdfSize: "A4", widthPt: 595.28, heightPt: 841.89 },
};
import { uid } from "@/lib/uid";
import { z } from "zod";

// ============================================================
// PRIMITIVES
// ============================================================

// Storage-level validation: accept any string. UI-level format hints
// are surface-level only; the schema's job is to ensure shape.
const dateString = z.string().default("");

const optionalEmail = z.string().trim().default("");

const optionalUrl = z.string().trim().default("");

// ============================================================
// SECTION DATA SHAPES
// ============================================================

export const personalInfoSchema = z.object({
  // Name is required to EXPORT (see canExport), not to SAVE. Requiring it here
  // made every saved draft without a name fail validation on reload.
  fullName: z.string().trim().default(""),
  email: optionalEmail,
  phone: z.string().trim().default(""),
  location: z.string().trim().default(""),
  linkedin: optionalUrl,
  github: optionalUrl,
  website: optionalUrl,
});

export const bulletSchema = z.object({
  id: z.string().default(() => uid()),
  text: z.string().default(""),
});

export const experienceSchema = z.object({
  id: z.string().default(() => uid()),
  company: z.string().trim().default(""),
  role: z.string().trim().default(""),
  location: z.string().trim().default(""),
  startDate: dateString.default(""),
  endDate: dateString.default(""),
  current: z.boolean().default(false),
  bullets: z.array(bulletSchema).default([]),
});

export const educationSchema = z.object({
  id: z.string().default(() => uid()),
  school: z.string().trim().default(""),
  degree: z.string().trim().default(""),
  field: z.string().trim().default(""),
  location: z.string().trim().default(""),
  startDate: dateString.default(""),
  endDate: dateString.default(""),
  gpa: z.string().trim().default(""),
});

export const skillGroupSchema = z.object({
  id: z.string().default(() => uid()),
  label: z.string().trim().default(""),
  items: z.array(z.string()).default([]),
});

export const projectSchema = z.object({
  id: z.string().default(() => uid()),
  name: z.string().trim().default(""),
  link: optionalUrl,
  description: z.string().default(""),
  bullets: z.array(bulletSchema).default([]),
});

export const certificationSchema = z.object({
  id: z.string().default(() => uid()),
  name: z.string().trim().default(""),
  issuer: z.string().trim().default(""),
  date: dateString.default(""),
});

// ============================================================
// SECTION REGISTRY (discriminated union)
// ============================================================

export const SECTION_TYPES = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export const sectionSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string(),
    type: z.literal("summary"),
    visible: z.boolean().default(true),
    data: z.object({ text: z.string().default("") }),
  }),
  z.object({
    id: z.string(),
    type: z.literal("experience"),
    visible: z.boolean().default(true),
    data: z.object({ items: z.array(experienceSchema).default([]) }),
  }),
  z.object({
    id: z.string(),
    type: z.literal("education"),
    visible: z.boolean().default(true),
    data: z.object({ items: z.array(educationSchema).default([]) }),
  }),
  z.object({
    id: z.string(),
    type: z.literal("skills"),
    visible: z.boolean().default(true),
    data: z.object({ groups: z.array(skillGroupSchema).default([]) }),
  }),
  z.object({
    id: z.string(),
    type: z.literal("projects"),
    visible: z.boolean().default(true),
    data: z.object({ items: z.array(projectSchema).default([]) }),
  }),
  z.object({
    id: z.string(),
    type: z.literal("certifications"),
    visible: z.boolean().default(true),
    data: z.object({ items: z.array(certificationSchema).default([]) }),
  }),
]);

// ============================================================
// THEME
// ============================================================

export const THEMES = ["harvard", "faang", "dense", "baskerville"] as const;
export type ThemeId = (typeof THEMES)[number];

export const themeSchema = z.enum(THEMES).default("harvard");

// Where dates and locations go in Experience and Education.
// "inline": on the role line. Every parser we tested keeps them with the job.
// "right": the classic right-aligned column. Some parsers move it out of order.
export const DATE_PLACEMENTS = ["inline", "right"] as const;
export type DatePlacement = (typeof DATE_PLACEMENTS)[number];

export const PAPER_SIZE_IDS = ["a4", "letter"] as const;
export type PaperSize = (typeof PAPER_SIZE_IDS)[number];

// Gap between the name and the contact line, as a multiple of each theme's
// own gap. Only the gap scales; the name's line height stays at the font's
// correct value so descenders can't collide at any setting.
export const HEADER_SPACINGS = ["tight", "normal", "airy"] as const;
export type HeaderSpacing = (typeof HEADER_SPACINGS)[number];
export const HEADER_SPACING_FACTOR: Record<HeaderSpacing, number> = {
  tight: 0.6,
  normal: 1,
  airy: 1.6,
};

// ============================================================
// ROOT CV SCHEMA
// ============================================================

export const cvSchema = z.object({
  schemaVersion: z.literal(2).default(2),
  theme: themeSchema,
  // Defaulted so saves from before this field existed still load.
  headerSpacing: z.enum(HEADER_SPACINGS).default("normal"),
  // A4 by default: most users outside the US and Canada need it.
  paperSize: z.enum(PAPER_SIZE_IDS).default("a4"),
  datePlacement: z.enum(DATE_PLACEMENTS).default("inline"),
  personalInfo: personalInfoSchema,
  sections: z.array(sectionSchema).default([]),
});

// ============================================================
// INFERRED TYPES
// ============================================================

export type CVData = z.infer<typeof cvSchema>;
export type PersonalInfo = z.infer<typeof personalInfoSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Certification = z.infer<typeof certificationSchema>;
export type Bullet = z.infer<typeof bulletSchema>;
export type Section = z.infer<typeof sectionSchema>;

export type SectionByType<T extends SectionType> = Extract<Section, { type: T }>;
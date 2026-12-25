import { Fragment } from "react";
import { Document, Page, View, Text, Link } from "@react-pdf/renderer";
import { getPdfTheme, PAPER_SIZES, type PaperSize, type PdfThemeId } from "./themes";
import {
  HEADER_SPACING_FACTOR,
  type CVData,
  type DatePlacement,
  type HeaderSpacing,
} from "@/lib/schema";
import { formatDate, formatDateRange } from "@/lib/dates";

type Props = {
  data: CVData;
  themeId: PdfThemeId;
  paperSize: PaperSize;
};

type PdfThemeStyles = ReturnType<typeof getPdfTheme>;

export function CVPdfDocument({ data, themeId, paperSize }: Props) {
  const theme = getPdfTheme(themeId);
  const paper = PAPER_SIZES[paperSize];
  const placement: DatePlacement = data.datePlacement ?? "inline";

  const summary = data.sections.find((s) => s.type === "summary");
  const experience = data.sections.find((s) => s.type === "experience");
  const education = data.sections.find((s) => s.type === "education");
  const skills = data.sections.find((s) => s.type === "skills");
  const projects = data.sections.find((s) => s.type === "projects");
  const certifications = data.sections.find((s) => s.type === "certifications");

  const name = data.personalInfo.fullName.trim();
  const role = experience?.type === "experience" ? experience.data.items[0]?.role.trim() : "";

  return (
    <Document
      title={name ? `${name}, CV` : "CV"}
      author={name || undefined}
      subject={role ? `CV: ${role}` : "CV"}
      creator="CV Builder"
      producer="CV Builder"
      language="en"
    >
      <Page size={paper.pdfSize} style={theme.pageStyle}>
        <PersonalHeader data={data.personalInfo} theme={theme} spacing={data.headerSpacing} />

        {summary?.type === "summary" && summary.data.text.trim() && (
          <View style={theme.sectionStyle}>
            <View wrap={false}>
              <Text style={theme.sectionTitleStyle}>Summary</Text>
              <Text style={theme.bodyStyle}>{summary.data.text.trim()}</Text>
            </View>
          </View>
        )}

        {experience?.type === "experience" && experience.data.items.length > 0 && (
          <ExperienceBlock items={experience.data.items} theme={theme} placement={placement} />
        )}

        {projects?.type === "projects" && projects.data.items.length > 0 && (
          <ProjectsBlock items={projects.data.items} theme={theme} />
        )}

        {education?.type === "education" && education.data.items.length > 0 && (
          <EducationBlock items={education.data.items} theme={theme} placement={placement} />
        )}

        {skills?.type === "skills" && skills.data.groups.length > 0 && (
          <SkillsBlock groups={skills.data.groups} theme={theme} />
        )}

        {certifications?.type === "certifications" && certifications.data.items.length > 0 && (
          <CertificationsBlock items={certifications.data.items} theme={theme} />
        )}
      </Page>
    </Document>
  );
}

// ---------------------------------------------------------------- header

function telHref(phone: string): string | undefined {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.replace(/\+/g, "").length >= 6 ? `tel:${digits}` : undefined;
}

function webHref(value: string): string | undefined {
  const v = value.trim();
  if (!v || /\s/.test(v)) return undefined;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function mailHref(value: string): string | undefined {
  const v = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? `mailto:${v}` : undefined;
}

function PersonalHeader({
  data,
  theme,
  spacing,
}: {
  data: CVData["personalInfo"];
  theme: PdfThemeStyles;
  spacing: HeaderSpacing;
}) {
  const baseGap =
    typeof theme.nameStyle.marginBottom === "number" ? theme.nameStyle.marginBottom : 6;
  const nameGap = baseGap * (HEADER_SPACING_FACTOR[spacing] ?? 1);

  const items: Array<{ text: string; href?: string }> = [
    { text: data.email.trim(), href: mailHref(data.email) },
    { text: data.phone.trim(), href: telHref(data.phone) },
    { text: data.location.trim() },
    { text: data.linkedin.trim(), href: webHref(data.linkedin) },
    { text: data.github.trim(), href: webHref(data.github) },
    { text: data.website.trim(), href: webHref(data.website) },
  ].filter((i) => i.text);

  // Links keep the contact line's colour and no underline: clickable for
  // recruiters, invisible as styling, and plain text for ATS parsers.
  const linkStyle = {
    color: (theme.contactItemStyle.color as string | undefined) ?? "#1a1a1a",
    textDecoration: "none" as const,
  };

  return (
    <View style={theme.headerStyle}>
      <Text style={[theme.nameStyle, { marginBottom: nameGap }]}>{data.fullName || "Your Name"}</Text>
      {items.length > 0 && (
        <Text style={[theme.contactRowStyle, theme.contactItemStyle]}>
          {items.map((item, i) => (
            <Fragment key={i}>
              {i > 0 ? theme.contactSeparator : null}
              {item.href ? (
                <Link src={item.href} style={linkStyle}>
                  {item.text}
                </Link>
              ) : (
                item.text
              )}
            </Fragment>
          ))}
        </Text>
      )}
    </View>
  );
}

// ---------------------------------------------------------------- shared

function Bullets({
  bullets,
  theme,
}: {
  bullets: Array<{ id: string; text: string }>;
  theme: PdfThemeStyles;
}) {
  if (bullets.length === 0) return null;
  return (
    <View style={theme.bulletListStyle}>
      {bullets.map((b) => (
        <View key={b.id} style={theme.bulletItemStyle}>
          <Text style={theme.bulletDotStyle}>•</Text>
          <Text style={theme.bulletTextStyle}>{b.text.trim()}</Text>
        </View>
      ))}
    </View>
  );
}

// Right placement: title left, date or location right. Either side may be empty.
function SplitRow({
  left,
  right,
  leftStyle,
  rightStyle,
  theme,
}: {
  left: string;
  right: string;
  leftStyle: PdfThemeStyles["itemTitleStyle"];
  rightStyle: PdfThemeStyles["itemDateStyle"];
  theme: PdfThemeStyles;
}) {
  if (!left && !right) return null;
  return (
    <View style={theme.itemHeaderStyle}>
      <Text style={leftStyle}>{left}</Text>
      {right ? <Text style={rightStyle}>{right}</Text> : null}
    </View>
  );
}

// Inline placement: "Role · Location · Mar 2022 – Present" as ONE text run,
// so every parser keeps the dates with the role they belong to.
function InlineMeta({
  lead,
  location,
  dates,
  theme,
}: {
  lead: string;
  location: string;
  dates: string;
  theme: PdfThemeStyles;
}) {
  const rest = [location, dates].filter(Boolean);
  if (!lead && rest.length === 0) return null;
  const metaStyle = {
    ...theme.itemDateStyle,
    fontStyle: theme.itemDateStyle.fontStyle ?? "normal",
  };
  return (
    <Text style={{ ...theme.itemSubtitleStyle, marginBottom: 1 }}>
      {lead}
      {rest.length > 0 && (
        <Text style={metaStyle}>
          {lead ? theme.contactSeparator : ""}
          {rest.join(theme.contactSeparator)}
        </Text>
      )}
    </Text>
  );
}

// ---------------------------------------------------------------- sections

function ExperienceBlock({
  items,
  theme,
  placement,
}: {
  items: Array<{
    id: string;
    company: string;
    role: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    bullets: Array<{ id: string; text: string }>;
  }>;
  theme: PdfThemeStyles;
  placement: DatePlacement;
}) {
  const filtered = items.filter(
    (i) => i.company.trim() || i.role.trim() || i.bullets.some((b) => b.text.trim())
  );
  if (filtered.length === 0) return null;

  return (
    <View style={theme.sectionStyle}>
      {filtered.map((job, index) => {
        const bullets = job.bullets.filter((b) => b.text.trim());
        const dates = formatDateRange(job.startDate, job.endDate, job.current);
        const company = job.company.trim() || "Company";
        const role = job.role.trim();
        const location = job.location.trim();
        return (
          <View key={job.id} style={{ marginBottom: 6 }}>
            {/* Keep the section title with the first entry's header. */}
            <View wrap={false}>
              {index === 0 && <Text style={theme.sectionTitleStyle}>Work Experience</Text>}
              {placement === "right" ? (
                <>
                  <SplitRow
                    left={company}
                    right={dates}
                    leftStyle={theme.itemTitleStyle}
                    rightStyle={theme.itemDateStyle}
                    theme={theme}
                  />
                  <SplitRow
                    left={role}
                    right={location}
                    leftStyle={theme.itemSubtitleStyle}
                    rightStyle={{ ...theme.itemDateStyle, marginBottom: 1 }}
                    theme={theme}
                  />
                </>
              ) : (
                <>
                  <Text style={theme.itemTitleStyle}>{company}</Text>
                  <InlineMeta lead={role} location={location} dates={dates} theme={theme} />
                </>
              )}
            </View>
            <Bullets bullets={bullets} theme={theme} />
          </View>
        );
      })}
    </View>
  );
}

function EducationBlock({
  items,
  theme,
  placement,
}: {
  items: Array<{
    id: string;
    school: string;
    degree: string;
    field: string;
    location: string;
    startDate: string;
    endDate: string;
    gpa: string;
  }>;
  theme: PdfThemeStyles;
  placement: DatePlacement;
}) {
  const filtered = items.filter((i) => i.school.trim() || i.degree.trim());
  if (filtered.length === 0) return null;

  return (
    <View style={theme.sectionStyle}>
      {filtered.map((edu, index) => {
        const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(", ");
        const dates = formatDateRange(edu.startDate, edu.endDate, false, { expected: true });
        const school = edu.school.trim() || "School";
        const location = edu.location.trim();
        return (
          <View key={edu.id} style={{ marginBottom: 6 }} wrap={false}>
            {index === 0 && <Text style={theme.sectionTitleStyle}>Education</Text>}
            {placement === "right" ? (
              <>
                <SplitRow
                  left={school}
                  right={dates}
                  leftStyle={theme.itemTitleStyle}
                  rightStyle={theme.itemDateStyle}
                  theme={theme}
                />
                <SplitRow
                  left={degreeLine}
                  right={location}
                  leftStyle={theme.itemSubtitleStyle}
                  rightStyle={{ ...theme.itemDateStyle, marginBottom: 1 }}
                  theme={theme}
                />
              </>
            ) : (
              <>
                <Text style={theme.itemTitleStyle}>{school}</Text>
                <InlineMeta lead={degreeLine} location={location} dates={dates} theme={theme} />
              </>
            )}
            {edu.gpa.trim() ? <Text style={theme.mutedStyle}>{formatGrade(edu.gpa)}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

function SkillsBlock({
  groups,
  theme,
}: {
  groups: Array<{ id: string; label: string; items: string[] }>;
  theme: PdfThemeStyles;
}) {
  const filtered = groups.filter((g) => g.items.length > 0);
  if (filtered.length === 0) return null;

  return (
    <View style={theme.sectionStyle}>
      {filtered.map((g, index) => (
        <View key={g.id} style={{ marginBottom: 1 }} wrap={false}>
          {index === 0 && <Text style={theme.sectionTitleStyle}>Skills</Text>}
          <Text style={theme.bodyStyle}>
            {g.label.trim() ? <Text style={{ fontWeight: 700 }}>{g.label.trim()}: </Text> : null}
            {g.items.join(", ")}
          </Text>
        </View>
      ))}
    </View>
  );
}

function ProjectsBlock({
  items,
  theme,
}: {
  items: Array<{
    id: string;
    name: string;
    link: string;
    description: string;
    bullets: Array<{ id: string; text: string }>;
  }>;
  theme: PdfThemeStyles;
}) {
  const filtered = items.filter((p) => p.name.trim());
  if (filtered.length === 0) return null;

  const linkStyle = {
    color: (theme.itemDateStyle.color as string | undefined) ?? "#1a1a1a",
    textDecoration: "none" as const,
  };

  return (
    <View style={theme.sectionStyle}>
      {filtered.map((p, index) => {
        const bullets = p.bullets.filter((b) => b.text.trim());
        const link = p.link.trim();
        const href = webHref(link);
        const about = p.description.trim();
        return (
          <View key={p.id} style={{ marginBottom: 6 }}>
            <View wrap={false}>
              {index === 0 && <Text style={theme.sectionTitleStyle}>Projects</Text>}
              <Text style={theme.itemTitleStyle}>{p.name.trim()}</Text>
              {(about || link) && (
                <Text style={{ ...theme.itemSubtitleStyle, marginBottom: 1 }}>
                  {about}
                  {link ? (
                    <Text style={{ ...theme.itemDateStyle, fontStyle: theme.itemDateStyle.fontStyle ?? "normal" }}>
                      {about ? theme.contactSeparator : ""}
                      {href ? (
                        <Link src={href} style={linkStyle}>
                          {link.replace(/^https?:\/\//i, "")}
                        </Link>
                      ) : (
                        link
                      )}
                    </Text>
                  ) : null}
                </Text>
              )}
            </View>
            <Bullets bullets={bullets} theme={theme} />
          </View>
        );
      })}
    </View>
  );
}

// One line per certification: "Name · Issuer · Mar 2024". Always inline:
// it's short, and one text run keeps the date with its certificate.
function CertificationsBlock({
  items,
  theme,
}: {
  items: Array<{ id: string; name: string; issuer: string; date: string }>;
  theme: PdfThemeStyles;
}) {
  const filtered = items.filter((c) => c.name.trim());
  if (filtered.length === 0) return null;
  const metaStyle = {
    ...theme.itemDateStyle,
    fontStyle: theme.itemDateStyle.fontStyle ?? "normal",
  };

  return (
    <View style={theme.sectionStyle}>
      {filtered.map((c, index) => {
        const meta = [c.issuer.trim(), formatDate(c.date)].filter(Boolean);
        return (
          <View key={c.id} style={{ marginBottom: 1 }} wrap={false}>
            {index === 0 && <Text style={theme.sectionTitleStyle}>Certifications</Text>}
            <Text style={theme.bodyStyle}>
              <Text style={{ fontWeight: 700 }}>{c.name.trim()}</Text>
              {meta.length > 0 ? (
                <Text style={metaStyle}>
                  {theme.contactSeparator}
                  {meta.join(theme.contactSeparator)}
                </Text>
              ) : null}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// Grades print as written when they carry their own label ("CGPA 8.6/10",
// "First Class"). A bare number gets one: /10 reads as CGPA, /4 or /5 as GPA,
// a percentage as Score.
function formatGrade(raw: string): string {
  const g = raw.trim();
  if (/[a-z]/i.test(g)) return g;
  if (/\/\s*10(\.0+)?$/.test(g)) return `CGPA: ${g}`;
  if (/%$/.test(g)) return `Score: ${g}`;
  return `GPA: ${g}`;
}

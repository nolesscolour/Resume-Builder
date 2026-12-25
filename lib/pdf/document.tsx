import { Document, Page, View, Text } from "@react-pdf/renderer";
import { getPdfTheme, PAPER_SIZES, type PaperSize, type PdfThemeId } from "./themes";
import { HEADER_SPACING_FACTOR, type CVData, type HeaderSpacing } from "@/lib/schema";

type Props = {
  data: CVData;
  themeId: PdfThemeId;
  paperSize: PaperSize;
};

export function CVPdfDocument({ data, themeId, paperSize }: Props) {
  const theme = getPdfTheme(themeId);
  const paper = PAPER_SIZES[paperSize];

  const summary = data.sections.find((s) => s.type === "summary");
  const experience = data.sections.find((s) => s.type === "experience");
  const education = data.sections.find((s) => s.type === "education");
  const skills = data.sections.find((s) => s.type === "skills");

  return (
    <Document
      title={data.personalInfo.fullName ? `${data.personalInfo.fullName}, CV` : "CV"}
      author={data.personalInfo.fullName || undefined}
    >
      <Page size={paper.pdfSize} style={theme.pageStyle}>
        <PersonalHeader data={data.personalInfo} theme={theme} spacing={data.headerSpacing} />

        {summary?.type === "summary" && summary.data.text.trim() && (
          <View style={theme.sectionStyle}>
            <Text style={theme.sectionTitleStyle}>Summary</Text>
            <Text style={theme.bodyStyle}>{summary.data.text.trim()}</Text>
          </View>
        )}

        {experience?.type === "experience" && experience.data.items.length > 0 && (
          <ExperienceBlock items={experience.data.items} theme={theme} />
        )}

        {education?.type === "education" && education.data.items.length > 0 && (
          <EducationBlock items={education.data.items} theme={theme} />
        )}

        {skills?.type === "skills" && skills.data.groups.length > 0 && (
          <SkillsBlock groups={skills.data.groups} theme={theme} />
        )}
      </Page>
    </Document>
  );
}

function PersonalHeader({
  data,
  theme,
  spacing,
}: {
  data: CVData["personalInfo"];
  theme: ReturnType<typeof getPdfTheme>;
  spacing: HeaderSpacing;
}) {
  const baseGap =
    typeof theme.nameStyle.marginBottom === "number" ? theme.nameStyle.marginBottom : 6;
  const nameGap = baseGap * (HEADER_SPACING_FACTOR[spacing] ?? 1);

  const items = [
    data.email,
    data.phone,
    data.location,
    data.linkedin,
    data.github,
    data.website,
  ].filter((v) => v.trim());

  const contactLine = items.join(theme.contactSeparator);

  return (
    <View style={theme.headerStyle}>
      <Text style={[theme.nameStyle, { marginBottom: nameGap }]}>{data.fullName || "Your Name"}</Text>
      {contactLine && (
        <Text style={[theme.contactRowStyle, theme.contactItemStyle]}>{contactLine}</Text>
      )}
    </View>
  );
}

type PdfThemeStyles = ReturnType<typeof getPdfTheme>;

function Bullets({ bullets, theme }: { bullets: Array<{ id: string; text: string }>; theme: PdfThemeStyles }) {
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

// Title on the left, date or location on the right. Either side may be empty.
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

function ExperienceBlock({
  items,
  theme,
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
}) {
  const filtered = items.filter(
    (i) => i.company.trim() || i.role.trim() || i.bullets.some((b) => b.text.trim())
  );
  if (filtered.length === 0) return null;

  return (
    <View style={theme.sectionStyle}>
      {filtered.map((job, index) => {
        const bullets = job.bullets.filter((b) => b.text.trim());
        const dateRange = formatDateRange(job.startDate.trim(), job.endDate.trim(), job.current);
        const header = (
          <>
            <SplitRow
              left={job.company.trim() || "Company"}
              right={dateRange}
              leftStyle={theme.itemTitleStyle}
              rightStyle={theme.itemDateStyle}
              theme={theme}
            />
            <SplitRow
              left={job.role.trim()}
              right={job.location.trim()}
              leftStyle={theme.itemSubtitleStyle}
              rightStyle={{ ...theme.itemDateStyle, marginBottom: 1 }}
              theme={theme}
            />
          </>
        );
        return (
          <View key={job.id} style={{ marginBottom: 6 }}>
            {/* Keep the section title with the first entry's header. */}
            <View wrap={false}>
              {index === 0 && <Text style={theme.sectionTitleStyle}>Work Experience</Text>}
              {header}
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
}) {
  const filtered = items.filter((i) => i.school.trim() || i.degree.trim());
  if (filtered.length === 0) return null;

  return (
    <View style={theme.sectionStyle}>
      {filtered.map((edu, index) => {
        const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(", ");
        const dateRange = formatDateRange(edu.startDate.trim(), edu.endDate.trim(), false);
        return (
          <View key={edu.id} style={{ marginBottom: 6 }} wrap={false}>
            {index === 0 && <Text style={theme.sectionTitleStyle}>Education</Text>}
            <SplitRow
              left={edu.school.trim() || "School"}
              right={dateRange}
              leftStyle={theme.itemTitleStyle}
              rightStyle={theme.itemDateStyle}
              theme={theme}
            />
            <SplitRow
              left={degreeLine}
              right={edu.location.trim()}
              leftStyle={theme.itemSubtitleStyle}
              rightStyle={{ ...theme.itemDateStyle, marginBottom: 1 }}
              theme={theme}
            />
            {edu.gpa.trim() ? <Text style={theme.mutedStyle}>GPA: {edu.gpa.trim()}</Text> : null}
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

// En dash for ranges (typographically correct, and not an em dash).
function formatDateRange(start: string, end: string, current: boolean): string {
  const endLabel = current ? "Present" : end;
  if (!start && !endLabel) return "";
  if (!start) return endLabel;
  if (!endLabel) return start;
  return `${start} – ${endLabel}`;
}

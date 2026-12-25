"use client";

import type { UseFormReturn } from "react-hook-form";
import type { CVData, DatePlacement, HeaderSpacing } from "@/lib/schema";
import { FieldRow } from "./field-row";

// Personal info is special — it lives at the root, not in sections[].
// It still follows the same form/screen pattern.

export function PersonalInfoForm({ form }: { form: UseFormReturn<CVData> }) {
  return (
    <>
    <div className="border border-hairline rounded-md bg-paper overflow-hidden">
      <FieldRow label="Full name" required tip="Use your real legal or professional name as it appears on LinkedIn and your ID. Drop nicknames and middle initials unless you actually publish under them.">
        <input
          type="text"
          {...form.register("personalInfo.fullName")}
          placeholder="Jane Doe"
          className={inputClass}
        />
      </FieldRow>
      <FieldRow label="Email" required tip="Use a clean firstname.lastname address from Gmail or your own domain. Skip nicknames, numbers, and old college emails.">
        <input
          type="email"
          {...form.register("personalInfo.email")}
          placeholder="jane@example.com"
          className={inputClass}
        />
      </FieldRow>
      <FieldRow label="Phone" required tip="Include country code (+91 for India, +1 for US). Use the number you actually answer. Recruiters call.">
        <input
          type="tel"
          {...form.register("personalInfo.phone")}
          placeholder="+91 98765 43210"
          className={inputClass}
        />
      </FieldRow>
      <FieldRow label="Location" required tip="City and country only. No street address. If you're open to relocation, write 'City, Country (open to relocation)'.">
        <input
          type="text"
          {...form.register("personalInfo.location")}
          placeholder="Kolkata, India"
          className={inputClass}
        />
      </FieldRow>
      <FieldRow label="LinkedIn" tip="Custom URL preferred: 'linkedin.com/in/janedoe', not the default string of numbers. Make sure your profile matches your CV.">
        <input
          type="url"
          {...form.register("personalInfo.linkedin")}
          placeholder="linkedin.com/in/..."
          className={inputClass}
        />
      </FieldRow>
      <FieldRow label="GitHub" tip="Include only if your GitHub shows real work: pinned repos, recent commits. An empty profile is worse than no link.">
        <input
          type="url"
          {...form.register("personalInfo.github")}
          placeholder="github.com/..."
          className={inputClass}
        />
      </FieldRow>
      <FieldRow label="Website" last tip="Personal portfolio, project showcase, or writing. Skip if it's outdated or under construction.">
        <input
          type="url"
          {...form.register("personalInfo.website")}
          placeholder="example.com"
          className={inputClass}
        />
      </FieldRow>
    </div>
    <OptionGroup
      form={form}
      name="headerSpacing"
      title="Header spacing"
      caption="Gap between your name and contact line"
      options={SPACING_OPTIONS}
    />
    <OptionGroup
      form={form}
      name="datePlacement"
      title="Date placement"
      caption="For Experience and Education"
      options={DATE_OPTIONS}
    />
    </>
  );
}

type Option = { value: string; label: string; hint: string };

const SPACING_OPTIONS: Option[] = [
  {
    value: "tight",
    label: "Tight",
    hint: "Pulls the contact line closer to your name. Use it for long names or when the page needs to fit.",
  },
  {
    value: "normal",
    label: "Normal",
    hint: "The theme's own spacing. Start here.",
  },
  {
    value: "airy",
    label: "Airy",
    hint: "More room under your name. Suits short names and sparse pages.",
  },
] satisfies Array<Option & { value: HeaderSpacing }>;

const DATE_OPTIONS: Option[] = [
  {
    value: "inline",
    label: "On the role line",
    hint: "Senior Designer · Remote · Mar 2022 – Present. Safest for ATS: dates stay attached to the right job.",
  },
  {
    value: "right",
    label: "Right-aligned",
    hint: "The classic look. Some ATS parsers read right-aligned dates out of order and can attach them to the wrong job.",
  },
] satisfies Array<Option & { value: DatePlacement }>;

function OptionGroup({
  form,
  name,
  title,
  caption,
  options,
}: {
  form: UseFormReturn<CVData>;
  name: "headerSpacing" | "datePlacement";
  title: string;
  caption: string;
  options: Option[];
}) {
  return (
    <fieldset className="mt-4 border border-hairline rounded-md bg-paper overflow-hidden">
      <legend className="sr-only">{title}</legend>
      <div className="px-4 py-3 border-b border-hairline flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10.5px] tracking-wider uppercase text-ink-mid">
          {title}
        </span>
        <span className="text-[12px] text-ink-faint text-right">{caption}</span>
      </div>
      {options.map((o, i) => (
        <label
          key={o.value}
          className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-ivory has-[:checked]:bg-ivory-warm ${
            i < options.length - 1 ? "border-b border-hairline" : ""
          }`}
        >
          <input
            type="radio"
            value={o.value}
            {...form.register(name)}
            className="mt-[3px] accent-ink"
          />
          <span className="min-w-0">
            <span className="block text-[13px] font-medium text-ink">{o.label}</span>
            <span className="block text-[12px] leading-snug text-ink-mid">{o.hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

const inputClass =
  "w-full bg-transparent border-0 text-[14px] text-ink py-3.5 pr-4 outline-none placeholder:text-ink-faint";

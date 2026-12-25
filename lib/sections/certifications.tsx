"use client";

import { uid } from "@/lib/uid";
import type { SectionEntry, SectionFormProps } from "./types";
import { FieldRow } from "./field-row";
import { DateCell } from "./date-cell";
import { EntryList, inputClass } from "./entry-list";
import type { SectionByType } from "@/lib/schema";

type CertificationsSection = SectionByType<"certifications">;

function makeEmptyCert() {
  return { id: uid(), name: "", issuer: "", date: "" };
}

function CertificationsForm({ form, sectionIndex }: SectionFormProps) {
  const base = `sections.${sectionIndex}.data.items` as const;
  return (
    <EntryList
      form={form}
      path={base}
      title="Certifications"
      addLabel="Add certification"
      removeLabel="Remove certification"
      intro="Optional. Licences, certificates and courses that a hiring team would check for."
      makeEmpty={makeEmptyCert}
      summary={(i) => {
        const name = form.watch(`${base}.${i}.name` as const);
        const issuer = form.watch(`${base}.${i}.issuer` as const);
        return [name, issuer].filter((s) => s && s.trim()).join(" · ") || `Certification #${i + 1}`;
      }}
      renderFields={(i) => (
        <>
          <FieldRow label="Name" required tip="The exact name the issuer uses, so ATS keyword matching finds it: 'AWS Certified Solutions Architect – Associate', not 'AWS cert'.">
            <input {...form.register(`${base}.${i}.name`)} placeholder="Google UX Design Certificate" className={inputClass} />
          </FieldRow>
          <FieldRow label="Issuer" tip="The organisation that awarded it: Google, AWS, PMI, Coursera.">
            <input {...form.register(`${base}.${i}.issuer`)} placeholder="Google" className={inputClass} />
          </FieldRow>
          <div className="grid grid-cols-1">
            <DateCell
              form={form}
              name={`${base}.${i}.date`}
              label="Date"
              first
              tip="When you earned it. Month and year is standard; year alone is fine."
            />
          </div>
        </>
      )}
    />
  );
}

export const certificationsEntry: SectionEntry<CertificationsSection> = {
  type: "certifications",
  label: "Certifications",
  description: "Licences, certificates, courses.",
  formComponent: CertificationsForm,
  isEmpty: (s) => s.data.items.every((i) => !i.name.trim()),
};

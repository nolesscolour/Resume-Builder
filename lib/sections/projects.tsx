"use client";

import { uid } from "@/lib/uid";
import type { SectionEntry, SectionFormProps } from "./types";
import { FieldRow } from "./field-row";
import { BulletsEditor, EntryList, inputClass } from "./entry-list";
import type { SectionByType } from "@/lib/schema";

type ProjectsSection = SectionByType<"projects">;

function makeEmptyProject() {
  return { id: uid(), name: "", link: "", description: "", bullets: [] };
}

function ProjectsForm({ form, sectionIndex }: SectionFormProps) {
  const base = `sections.${sectionIndex}.data.items` as const;
  return (
    <EntryList
      form={form}
      path={base}
      title="Projects"
      addLabel="Add project"
      removeLabel="Remove project"
      intro="Optional. Side projects, open source, case studies or freelance work that show skills your jobs don't."
      makeEmpty={makeEmptyProject}
      summary={(i) => {
        const name = form.watch(`${base}.${i}.name` as const);
        return name?.trim() || `Project #${i + 1}`;
      }}
      renderFields={(i) => (
        <>
          <FieldRow label="Name" required tip="What the project is called. If it has no name, describe it in a few words: 'Design system for a fintech app'.">
            <input {...form.register(`${base}.${i}.name`)} placeholder="Open-source icon set" className={inputClass} />
          </FieldRow>
          <FieldRow label="Link" tip="A live site, repo or case study. It prints as a clickable link. Skip it if the link is dead or private.">
            <input {...form.register(`${base}.${i}.link`)} placeholder="github.com/you/project" className={inputClass} />
          </FieldRow>
          <FieldRow label="About" tip="One line: what it is and who it's for. The bullets below carry the detail.">
            <input {...form.register(`${base}.${i}.description`)} placeholder="Figma plugin for exporting design tokens" className={inputClass} />
          </FieldRow>
          <BulletsEditor
            form={form}
            path={`${base}.${i}.bullets`}
            tip="What you built and what came of it. Start with a verb ('Built', 'Designed', 'Launched'). Numbers help when you have real ones: users, stars, downloads. 2 to 4 bullets."
            placeholder="What you built and what came of it."
          />
        </>
      )}
    />
  );
}

export const projectsEntry: SectionEntry<ProjectsSection> = {
  type: "projects",
  label: "Projects",
  description: "Side projects, open source, case studies.",
  formComponent: ProjectsForm,
  isEmpty: (s) => s.data.items.every((i) => !i.name.trim()),
};

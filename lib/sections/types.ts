import type { UseFormReturn } from "react-hook-form";
import type { CVData, Section, SectionType } from "@/lib/schema";

export type SectionFormProps = {
  form: UseFormReturn<CVData>;
  sectionIndex: number;
};

export type SectionFormComponent = React.ComponentType<SectionFormProps>;

export type SectionEntry<T extends Section = Section> = {
  type: SectionType;
  label: string;
  description: string;
  formComponent: SectionFormComponent;
  isEmpty: (section: T) => boolean;
};

export type SectionRegistry = Partial<Record<SectionType, SectionEntry>>;
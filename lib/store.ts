import { uid } from "@/lib/uid";
import { useEffect, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cvSchema, CVData, Section } from "./schema";

const STORAGE_KEY = "cv-builder-data";
const BACKUP_KEY_PREFIX = "cv-builder-backup-";

function makeDefaultSections(): Section[] {
  return [
    { id: uid(), type: "summary", visible: true, data: { text: "" } },
    { id: uid(), type: "experience", visible: true, data: { items: [] } },
    { id: uid(), type: "education", visible: true, data: { items: [] } },
    { id: uid(), type: "skills", visible: true, data: { groups: [] } },
  ];
}

function makeDefaultCV(): CVData {
  return {
    schemaVersion: 2,
    theme: "harvard",
    headerSpacing: "normal",
    paperSize: "a4",
    datePlacement: "inline",
    personalInfo: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      website: "",
    },
    sections: makeDefaultSections(),
  };
}

function loadFromStorage(): CVData {
  if (typeof window === "undefined") return makeDefaultCV();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return makeDefaultCV();
    const parsed = JSON.parse(raw);
    const result = cvSchema.safeParse(parsed);
    if (result.success) return result.data;
    // Never delete user data. Keep the unreadable copy under a backup key
    // so it survives the next autosave, then start fresh.
    console.warn("Stored CV failed validation, backed up and starting fresh", result.error);
    backupRaw(raw);
    return makeDefaultCV();
  } catch (err) {
    console.warn("Stored CV could not be read, backed up and starting fresh", err);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) backupRaw(raw);
    } catch {}
    return makeDefaultCV();
  }
}

function backupRaw(raw: string) {
  try {
    localStorage.setItem(`${BACKUP_KEY_PREFIX}${Date.now()}`, raw);
  } catch (err) {
    console.error("Failed to back up stored CV", err);
  }
}

function debounce<T extends (...args: never[]) => void>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function useCVForm() {
  const [isMounted, setIsMounted] = useState(false);

  const form = useForm<CVData>({
    resolver: zodResolver(cvSchema) as unknown as Resolver<CVData>,
    defaultValues: makeDefaultCV(),
    mode: "onChange",
  });

  useEffect(() => {
    const loaded = loadFromStorage();
    form.reset(loaded);
    setIsMounted(true);
  }, [form]);

  const persistRef = useRef(
    debounce((value: CVData) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      } catch (err) {
        console.error("Failed to persist CV", err);
      }
    }, 400)
  );

  useEffect(() => {
    if (!isMounted) return;
    const sub = form.watch((value) => {
      persistRef.current(value as CVData);
    });
    return () => sub.unsubscribe();
  }, [form, isMounted]);

  function resetForm() {
    const fresh = makeDefaultCV();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    form.reset(fresh);
  }

  return { form, isMounted, resetForm };
}

export { makeDefaultCV, makeDefaultSections };
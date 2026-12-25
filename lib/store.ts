import { uid } from "@/lib/uid";
import { useEffect, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cvSchema, type CVData, type Section, type SectionType } from "./schema";

const STORAGE_KEY = "cv-builder-data";
const BACKUP_KEY_PREFIX = "cv-builder-backup-";
const MAX_LOCAL_BACKUPS = 5;

// One section of each type, in document order.
function makeSection(type: SectionType): Section {
  const id = uid();
  switch (type) {
    case "summary":
      return { id, type, visible: true, data: { text: "" } };
    case "skills":
      return { id, type, visible: true, data: { groups: [] } };
    default:
      return { id, type, visible: true, data: { items: [] } } as Section;
  }
}

const DEFAULT_ORDER: SectionType[] = [
  "summary",
  "experience",
  "projects",
  "education",
  "skills",
  "certifications",
];

function makeDefaultSections(): Section[] {
  return DEFAULT_ORDER.map(makeSection);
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

// Saves from before Projects/Certifications existed lack those sections.
// Append any missing type so every tab has something to edit.
function withAllSections(data: CVData): CVData {
  const have = new Set(data.sections.map((s) => s.type));
  const missing = DEFAULT_ORDER.filter((t) => !have.has(t));
  if (missing.length === 0) return data;
  return { ...data, sections: [...data.sections, ...missing.map(makeSection)] };
}

/** Validate any parsed JSON as a CV. Returns null if it isn't one. */
export function parseCV(value: unknown): CVData | null {
  const result = cvSchema.safeParse(value);
  return result.success ? withAllSections(result.data) : null;
}

function loadFromStorage(): CVData {
  if (typeof window === "undefined") return makeDefaultCV();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return makeDefaultCV();
    const cv = parseCV(JSON.parse(raw));
    if (cv) return cv;
    // Never delete user data. Keep the unreadable copy under a backup key
    // so it survives the next autosave, then start fresh.
    console.warn("Stored CV failed validation, backed up and starting fresh");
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

// True when the CV holds anything the person typed (ids and settings aside).
function hasContent(cv: CVData): boolean {
  const typed = (v: unknown): boolean => {
    if (typeof v === "string") return v.trim() !== "";
    if (Array.isArray(v)) return v.some(typed);
    if (v && typeof v === "object")
      return Object.entries(v).some(([k, x]) => k !== "id" && k !== "type" && typed(x));
    return false;
  };
  return typed(cv.personalInfo) || cv.sections.some((s) => typed(s.data));
}

function backupRaw(raw: string) {
  try {
    // Skip empty CVs and exact repeats of the newest copy: they'd only push
    // real versions out of the five that are kept.
    let parsed: CVData | null = null;
    try {
      parsed = parseCV(JSON.parse(raw));
    } catch {}
    if (parsed && !hasContent(parsed)) return;
    const newest = Object.keys(localStorage)
      .filter((k) => k.startsWith(BACKUP_KEY_PREFIX))
      .sort()
      .pop();
    if (newest && localStorage.getItem(newest) === raw) return;

    localStorage.setItem(`${BACKUP_KEY_PREFIX}${Date.now()}`, raw);
    // Keep the newest few so backups can't fill the browser's storage.
    const keys = Object.keys(localStorage)
      .filter((k) => k.startsWith(BACKUP_KEY_PREFIX))
      .sort();
    keys.slice(0, Math.max(0, keys.length - MAX_LOCAL_BACKUPS)).forEach((k) =>
      localStorage.removeItem(k)
    );
  } catch (err) {
    console.error("Failed to back up stored CV", err);
  }
}

function persist(value: CVData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch (err) {
    console.error("Failed to persist CV", err);
  }
}

export type LocalBackup = { key: string; savedAt: Date; name: string };

/** Copies this browser kept automatically (before a reset, restore or failed load). */
export function listLocalBackups(): LocalBackup[] {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(BACKUP_KEY_PREFIX))
      .map((key) => {
        const savedAt = new Date(Number(key.slice(BACKUP_KEY_PREFIX.length)) || 0);
        let name = "Untitled CV";
        try {
          const n = JSON.parse(localStorage.getItem(key) || "{}")?.personalInfo?.fullName;
          if (typeof n === "string" && n.trim()) name = n.trim();
        } catch {}
        return { key, savedAt, name };
      })
      .sort((a, b) => b.savedAt.getTime() - a.savedAt.getTime());
  } catch {
    return [];
  }
}

export function readLocalBackup(key: string): CVData | null {
  try {
    return parseCV(JSON.parse(localStorage.getItem(key) || "null"));
  } catch {
    return null;
  }
}

/** Download the CV as a JSON file the person can keep and restore later. */
export function downloadBackup(data: CVData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const name = (data.personalInfo.fullName || "CV").trim().replace(/\s+/g, "_").replace(/[^\w-]/g, "");
  const date = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name || "CV"}-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Read a backup file. Returns the CV, or an error message for the person. */
export async function readBackup(file: File): Promise<{ cv: CVData } | { error: string }> {
  if (file.size > 2_000_000) return { error: "That file is too large to be a CV backup." };
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    return { error: "That file isn't a CV backup (it isn't valid JSON)." };
  }
  const cv = parseCV(json);
  if (!cv) return { error: "That file isn't a CV backup from this app." };
  return { cv };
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

  // Debounced autosave, flushed when the tab is hidden or closed so the last
  // keystrokes before leaving aren't lost.
  const pending = useRef<CVData | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isMounted) return;
    const flush = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      if (pending.current) {
        persist(pending.current);
        pending.current = null;
      }
    };
    const sub = form.watch((value) => {
      pending.current = value as CVData;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, 400);
    });
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      flush();
      sub.unsubscribe();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [form, isMounted]);

  function resetForm() {
    // Keep a local copy of what's being cleared, in case it was a mistake.
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) backupRaw(raw);
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    form.reset(makeDefaultCV());
  }

  function restore(cv: CVData) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) backupRaw(raw);
    } catch {}
    persist(cv);
    form.reset(cv);
  }

  return { form, isMounted, resetForm, restore };
}

export { makeDefaultCV, makeDefaultSections };

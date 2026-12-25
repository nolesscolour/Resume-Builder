"use client";

import { useId, useState } from "react";
import { useController, type FieldPath, type UseFormReturn } from "react-hook-form";
import type { CVData } from "@/lib/schema";
import { MONTHS, parseDate, toStored, yearOptions } from "@/lib/dates";
import { FieldTip } from "./field-row";

type Props = {
  form: UseFormReturn<CVData>;
  name: FieldPath<CVData>;
  label: string;
  tip?: string;
  /** First cell in its row: no leading divider. */
  first?: boolean;
  /** Show "Present" instead of the picker (current role). */
  present?: boolean;
};

const YEARS = yearOptions();

// Month + Year dropdowns that store "MM/YYYY" (or "YYYY" with no month).
// Consistent dates matter for ATS parsers, which compute time in each role.
export function DateCell({ form, name, label, tip, first, present }: Props) {
  const id = useId();
  // useController registers the field. Writing with setValue to an
  // unregistered path inside a field array made react-hook-form regenerate
  // the array's ids, remounting the whole job card on every pick.
  const { field } = useController({ name, control: form.control });
  const raw = typeof field.value === "string" ? field.value : "";
  const parsed = parseDate(raw);
  const unreadable = raw.trim() !== "" && parsed === null;

  // A month picked before any year is held here until a year arrives.
  const [pendingMonth, setPendingMonth] = useState<number | null>(null);

  const year = parsed?.year ?? null;
  const month = year ? (parsed?.month ?? null) : pendingMonth;

  const set = (m: number | null, y: number | null) => {
    if (!y) {
      setPendingMonth(m);
      if (raw) field.onChange("");
      return;
    }
    setPendingMonth(null);
    field.onChange(toStored({ month: m, year: y }));
  };

  return (
    <div
      className={`grid grid-cols-[60px_1fr_44px] items-center focus-within:bg-ivory-warm transition-colors ${
        first ? "" : "border-t sm:border-t-0 sm:border-l border-hairline"
      }`}
    >
      <label htmlFor={`${id}-m`} className="text-[13px] text-ink-soft px-3 py-3.5 font-medium">
        {label}
      </label>
      <div className="min-w-0 py-2 pr-2">
        {present ? (
          <span className="block text-[14px] text-ink-mid py-1.5">Present</span>
        ) : (
          <>
            <div className="flex items-center gap-1">
              <select
                id={`${id}-m`}
                onBlur={field.onBlur}
                aria-label={`${label} month`}
                value={month ?? ""}
                onChange={(e) => set(e.target.value ? Number(e.target.value) : null, year)}
                className={`${selectClass} ${month ? "text-ink" : "text-ink-faint"}`}
              >
                <option value="">Month</option>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                aria-label={`${label} year`}
                value={year ?? ""}
                onChange={(e) => set(month, e.target.value ? Number(e.target.value) : null)}
                className={`${selectClass} ${year ? "text-ink" : "text-ink-faint"}`}
              >
                <option value="">Year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            {unreadable && (
              <p className="text-[11.5px] leading-snug text-amber-700 mt-1">
                Couldn&apos;t read &ldquo;{raw}&rdquo;. Pick a month and year to replace it.
              </p>
            )}
          </>
        )}
      </div>
      <div className="border-l border-hairline h-full flex items-center justify-center">
        {tip && <FieldTip text={tip} />}
      </div>
    </div>
  );
}

const selectClass =
  "min-w-0 bg-transparent border border-transparent hover:border-hairline rounded-sm text-[14px] py-1.5 px-1 outline-none cursor-pointer focus:border-ink-mid";

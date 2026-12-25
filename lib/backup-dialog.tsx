"use client";

import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Download, Upload, RotateCcw, X } from "lucide-react";
import type { CVData } from "@/lib/schema";
import {
  downloadBackup,
  listLocalBackups,
  readBackup,
  readLocalBackup,
  type LocalBackup,
} from "@/lib/store";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: CVData;
  onRestore: (cv: CVData) => void;
};

// Your CV lives in this browser only. This dialog is the way to keep a copy
// somewhere safe, move it to another device, or undo a reset.
export function BackupDialog({ open, onOpenChange, data, onRestore }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  // Read on every render while open: the page opens this dialog by prop, so
  // there's no open event here to refresh a cached list from.
  const local: LocalBackup[] = open ? listLocalBackups() : [];

  function handleOpenChange(next: boolean) {
    if (!next) setError(null);
    onOpenChange(next);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const result = await readBackup(file);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(null);
    onRestore(result.cv);
  }

  function restoreLocal(key: string) {
    const cv = readLocalBackup(key);
    if (!cv) {
      setError("That copy couldn't be read.");
      return;
    }
    setError(null);
    onRestore(cv);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-ink/30 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-panel border border-hairline rounded-md p-6 w-[calc(100vw-2rem)] max-w-[460px] max-h-[calc(100vh-2rem)] overflow-y-auto z-50 shadow-[0_24px_60px_-20px_rgba(58,52,30,0.35)]">
          <div className="flex items-start justify-between gap-4 mb-3">
            <Dialog.Title className="font-display text-2xl text-ink leading-none">
              Backup &amp; restore
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close"
                className="text-ink-mid hover:text-ink transition-colors -mt-1"
              >
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="text-[13px] text-ink-mid leading-snug mb-5">
            Your CV is saved in this browser only. Clearing site data or switching device loses
            it, so keep a backup file somewhere safe.
          </Dialog.Description>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => downloadBackup(data)}
              className="w-full inline-flex items-center justify-center gap-2 bg-ink text-panel border border-ink rounded-sm px-4 py-2.5 text-[13px] font-medium hover:opacity-90 transition-opacity"
            >
              <Download className="w-3.5 h-3.5" />
              Download backup file
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 text-ink-soft border border-dashed border-hairline-strong rounded-sm px-4 py-2.5 text-[13px] hover:text-ink hover:border-ink-mid transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              Restore from a backup file
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFile}
              className="hidden"
            />
            <p className="text-[11.5px] text-ink-faint leading-snug">
              Restoring replaces what&apos;s on screen. The current version is kept below first.
            </p>
          </div>

          {error && <p className="mt-3 text-[12px] text-red-700">{error}</p>}

          {local.length > 0 && (
            <div className="mt-6">
              <h3 className="font-mono text-[10.5px] tracking-wider uppercase text-ink-mid mb-2">
                Earlier versions on this browser
              </h3>
              <ul className="border border-hairline rounded-md bg-paper divide-y divide-hairline">
                {local.map((b) => (
                  <li key={b.key} className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block text-[13px] text-ink truncate">{b.name}</span>
                      <span className="block text-[11.5px] text-ink-mid">
                        {b.savedAt.toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => restoreLocal(b.key)}
                      className="shrink-0 inline-flex items-center gap-1.5 text-[12px] text-ink-soft border border-dashed border-hairline-strong rounded-sm px-2.5 py-1.5 hover:text-ink hover:border-ink-mid transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
              <p className="text-[11.5px] text-ink-faint leading-snug mt-2">
                Kept automatically before a reset or restore. The newest five are kept.
              </p>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

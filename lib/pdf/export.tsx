"use client";

import { pdf } from "@react-pdf/renderer";
import { CVPdfDocument } from "./document";
import type { CVData } from "@/lib/schema";

export async function exportCVAsPdf(data: CVData): Promise<void> {
  const blob = await pdf(
    <CVPdfDocument data={data} themeId={data.theme} paperSize={data.paperSize} />
  ).toBlob();

  const fileName = buildFileName(data.personalInfo.fullName);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Revoking straight after click() can cancel the download in Safari.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function buildFileName(name: string): string {
  const safe = (name || "CV")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "");
  return `${safe || "CV"}.pdf`;
}

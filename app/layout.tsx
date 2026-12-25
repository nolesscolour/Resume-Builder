import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// UI fonts are bundled locally so the build never depends on fetching from
// Google Fonts. CV document fonts live in public/fonts and are only used by
// the PDF renderer (lib/pdf/themes.ts), which also drives the preview.
const instrumentSerif = localFont({
  src: [
    { path: "./fonts/InstrumentSerif-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSerif-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-display-src",
});
const geistSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  weight: "100 900",
  variable: "--font-sans-src",
});
const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  weight: "100 900",
  variable: "--font-mono-src",
});

export const metadata: Metadata = {
  title: "CV Builder",
  description: "Build clean, ATS-friendly CVs and export them as PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans bg-ivory text-ink">{children}</body>
    </html>
  );
}

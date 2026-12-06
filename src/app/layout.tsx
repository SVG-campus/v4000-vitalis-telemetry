import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "v4000 Vitalis Telemetry \u2014 Biomarkers, Rehab & Vitalis 500" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}

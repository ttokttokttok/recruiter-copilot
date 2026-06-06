import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Recruiter Copilot",
  description:
    "Find jobs as a candidate or warm leads as a recruiter — live data from Indeed and LinkedIn, powered by Apify.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

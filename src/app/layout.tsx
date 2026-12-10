import type { Metadata, Viewport } from "next";
import { Workspace } from "@/components/workspace";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MFin OS · Public Demo", template: "%s · MFin OS" },
  description: "A hands-on workspace for TMT research, source triage, and recruiting workflows.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f3f0e8" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Workspace>{children}</Workspace></body></html>;
}

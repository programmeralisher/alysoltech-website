import type { Metadata, Viewport } from "next";
import "@fontsource-variable/outfit";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { LogoDefs } from "@/components/Logo";
import { siteUrl } from "@/lib/site";

const description = "ERP, school and credit management software, custom apps and SaaS, AI automation, and video and design work. Offices in Sheridan, Wyoming and Karachi.";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Alysoltech: software, apps and AI video", template: "%s | Alysoltech" },
  description,
  openGraph: { title: "Alysoltech", description, type: "website", siteName: "Alysoltech" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0a0820" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><LogoDefs />{children}</body></html>;
}

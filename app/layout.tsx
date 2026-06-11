import type { Metadata } from "next";
import { Noto_Sans_SC } from "next/font/google";
import "./globals.css";
import LayoutShell from "@/components/LayoutShell";

/**
 * App root layout (App Router).
 *
 * Responsibilities:
 * - Loads global CSS and site-wide font.
 * - Defines default metadata used across the site.
 * - Wraps all pages with `LayoutShell` (global header/footer, etc.).
 *
 * Note:
 * - Keep this file server-only. If a client component is needed, wrap it inside `LayoutShell`.
 */
const font = Noto_Sans_SC({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: "义工之声 | 打工换宿评价平台",
    template: "%s | 义工之声",
  },
  description: "义工之声 — 来自真实义工的换宿体验分享平台，帮助你找到靠谱的打工换宿机会。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${font.className} antialiased bg-background text-foreground`}>
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}

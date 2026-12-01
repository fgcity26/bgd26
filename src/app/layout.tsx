import type { Metadata, Viewport } from "next";
import "./globals.css";

/**
 * Absolute base for canonical links and social images. Set
 * `NEXT_PUBLIC_APP_URL` to the public origin (for example
 * `https://bgd26.com`) in every deployed environment. The fallback keeps
 * local builds working without a second variable.
 */
function metadataBase(): URL {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: metadataBase(),
  title: {
    default: "bgd26 — বাংলাদেশের ব্যবসার এক ছাদের নিচে",
    template: "%s · bgd26",
  },
  description:
    "Unified business operating system for Bangladesh: eCommerce, POS, inventory, production, accounting, CRM and WhatsApp in one place.",
  applicationName: "bgd26",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#006a4e",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body className="min-h-dvh bg-white text-ink-900 antialiased">{children}</body>
    </html>
  );
}

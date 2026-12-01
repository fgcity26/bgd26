import type { NextConfig } from "next";

/**
 * Content-Security-Policy.
 *
 * Next injects inline bootstrap scripts and styles, so `'unsafe-inline'` stays
 * for those two directives; everything else is locked to this origin. Gallery
 * uploads go straight from the browser to Supabase Storage through signed URLs,
 * so the Supabase origin is allowed for images and connections.
 */
function contentSecurityPolicy(): string {
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const connect = ["'self'"];
  if (supabase) connect.push(supabase, supabase.replace(/^https:/, "wss:"));
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "manifest-src 'self'",
    "img-src 'self' data: blob: https://*.supabase.co",
    "media-src 'self' blob:",
    "font-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline'",
    `connect-src ${connect.join(" ")}`,
    "worker-src 'self' blob:",
  ].join("; ");
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

if (process.env.NODE_ENV === "production") {
  securityHeaders.push({
    key: "Content-Security-Policy",
    value: contentSecurityPolicy(),
  });
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pin the workspace root to this folder. Without it, a stray package-lock.json
  // in a parent directory (for example /home/<user>) makes Next treat the whole
  // home folder as the project and warn on every build.
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  // Server-only packages must never be bundled into client components.
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-pg", "pg"],
  experimental: {
    // Gallery uploads go straight to a server action. The 20 MB per-file cap is
    // enforced in `src/lib/media/validate.ts`; this limit only leaves room for
    // multipart overhead.
    serverActions: { bodySizeLimit: "22mb" },
  },
  images: {
    remotePatterns: [],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;

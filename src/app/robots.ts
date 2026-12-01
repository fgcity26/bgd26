import type { MetadataRoute } from "next";

/**
 * Crawl rules.
 *
 * The storefront is public; the console, account area, checkout, order links
 * and JSON APIs are not. `/media/` stays crawlable because product photographs
 * belong in image search.
 */
function baseUrl(): URL {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export default function robots(): MetadataRoute.Robots {
  const base = baseUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/login",
          "/forbidden",
          "/account",
          "/cart",
          "/checkout",
          "/order/",
          "/dashboard",
          "/pos",
          "/orders",
          "/shipping",
          "/accounting",
          "/products",
          "/categories",
          "/inventory",
          "/purchases",
          "/production",
          "/customers",
          "/suppliers",
          "/payments",
          "/refunds",
          "/loyalty",
          "/reviews",
          "/pages",
          "/newsletter",
          "/profile",
          "/team",
          "/storefront",
          "/whatsapp",
          "/assistant",
        ],
      },
    ],
    sitemap: new URL("/sitemap.xml", base).toString(),
    host: base.origin,
  };
}

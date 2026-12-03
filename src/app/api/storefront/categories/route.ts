import { listPublicCategories } from "@/lib/storefront/catalog";

/**
 * Category list endpoint.
 *
 * The header's category drawer asks this route for the list instead of the
 * layout reading the database during render, so catalogue pages stay
 * cacheable — the same pattern as the cart-count endpoint. The list changes
 * rarely, so responses are cached for a few minutes.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const categories = await listPublicCategories();
  return Response.json(
    { categories },
    {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      },
    },
  );
}

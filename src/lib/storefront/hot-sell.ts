import { prisma } from "@/lib/db";

/**
 * "Hot sell" is a short, owner-curated strip above Featured on the front page.
 *
 * The selection is a flag on the product, not a separate list, so the shop can
 * never show a deleted or unpublished product: the public query filters on the
 * same `ACTIVE` + published + not-archived rules as the rest of the catalogue.
 * Unpublishing a selected product hides it immediately and keeps the flag for
 * the day it comes back.
 */
export const MAX_HOT_SELL = 8;

export class HotSellError extends Error {}

export type HotSellCandidate = {
  id: string;
  name: string;
  nameBn: string | null;
  sku: string | null;
  price: string;
  categoryName: string;
  selected: boolean;
};

export async function getHotSellCandidates(): Promise<HotSellCandidate[]> {
  const rows = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      isPublished: true,
      archivedAt: null,
    },
    orderBy: [{ isHotSell: "desc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      nameBn: true,
      sku: true,
      basePrice: true,
      isHotSell: true,
      category: { select: { name: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    nameBn: row.nameBn,
    sku: row.sku,
    price: Number(row.basePrice).toFixed(2),
    categoryName: row.category.name,
    selected: row.isHotSell,
  }));
}

/**
 * Replace the whole selection in one transaction.
 *
 * A product that is no longer published is rejected instead of silently kept,
 * because the editor only shows what is currently sellable. Sending an empty
 * list is allowed: it turns the strip off without deleting anything.
 */
export async function saveHotSell(productIds: string[]): Promise<number> {
  const ids = [...new Set(productIds.map((id) => id.trim()).filter(Boolean))];

  if (ids.length > MAX_HOT_SELL) {
    throw new HotSellError(`Choose at most ${MAX_HOT_SELL} products for Hot sell.`);
  }

  if (ids.length > 0) {
    const available = await prisma.product.findMany({
      where: {
        id: { in: ids },
        status: "ACTIVE",
        isPublished: true,
        archivedAt: null,
      },
      select: { id: true },
    });

    if (available.length !== ids.length) {
      throw new HotSellError(
        "One of those products is no longer published. Refresh the page and choose again.",
      );
    }
  }

  await prisma.$transaction([
    prisma.product.updateMany({
      where: { isHotSell: true, id: { notIn: ids } },
      data: { isHotSell: false },
    }),
    prisma.product.updateMany({
      where: { id: { in: ids } },
      data: { isHotSell: true },
    }),
  ]);

  return ids.length;
}

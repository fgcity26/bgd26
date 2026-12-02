import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { prisma } from "../src/lib/db";
import { listHotSellProducts } from "../src/lib/storefront/catalog";
import { HotSellError, MAX_HOT_SELL, saveHotSell } from "../src/lib/storefront/hot-sell";

/**
 * "Hot sell" is a curated strip above Featured. The rules that matter are the
 * ones the shop depends on: never more than eight, never an unpublished pick,
 * and an empty selection quietly hides the strip instead of deleting products.
 *
 * `saveHotSell` writes through the shared client rather than a transaction the
 * test can roll back, so every scenario cleans up the rows it created and
 * clears the flags when it is done.
 */

function suffix(): string {
  return randomBytes(5).toString("hex");
}

async function makeCategory(run: string): Promise<string> {
  const category = await prisma.category.create({
    data: {
      name: `Hot sell ${run}`,
      nameBn: "হট সেল",
      slug: `hot-sell-${run}`,
    },
    select: { id: true },
  });
  return category.id;
}

async function makeProduct(
  categoryId: string,
  run: string,
  options: { published?: boolean; status?: "ACTIVE" | "DRAFT"; hot?: boolean } = {},
): Promise<string> {
  const product = await prisma.product.create({
    data: {
      categoryId,
      name: `Hot sell product ${run}`,
      slug: `hot-sell-product-${run}`,
      basePrice: "99.00",
      status: options.status ?? "ACTIVE",
      isPublished: options.published ?? true,
      isHotSell: options.hot ?? false,
    },
    select: { id: true },
  });
  return product.id;
}

test("hot sell refuses more than the eight-product cap", async () => {
  const ids = Array.from({ length: MAX_HOT_SELL + 1 }, (_, index) => `cap-${index}`);
  await assert.rejects(() => saveHotSell(ids), HotSellError);
});

test("hot sell round-trips a selection and an empty list hides the strip", async (t) => {
  const run = suffix();
  const categoryId = await makeCategory(run);
  const first = await makeProduct(categoryId, `${run}-a`);
  const second = await makeProduct(categoryId, `${run}-b`);

  t.after(async () => {
    await saveHotSell([]).catch(() => undefined);
    await prisma.product.deleteMany({ where: { id: { in: [first, second] } } });
    await prisma.category.delete({ where: { id: categoryId } });
  });

  assert.equal(await saveHotSell([first]), 1);
  let flags = await prisma.product.findMany({
    where: { id: { in: [first, second] } },
    select: { id: true, isHotSell: true },
    orderBy: { id: "asc" },
  });
  assert.equal(flags.find((row) => row.id === first)?.isHotSell, true);
  assert.equal(flags.find((row) => row.id === second)?.isHotSell, false);

  // Replacing the list deselects the product that dropped out.
  assert.equal(await saveHotSell([second]), 1);
  flags = await prisma.product.findMany({
    where: { id: { in: [first, second] } },
    select: { id: true, isHotSell: true },
    orderBy: { id: "asc" },
  });
  assert.equal(flags.find((row) => row.id === first)?.isHotSell, false);
  assert.equal(flags.find((row) => row.id === second)?.isHotSell, true);

  // An empty list turns the strip off without deleting anything.
  assert.equal(await saveHotSell([]), 0);
  const remaining = await prisma.product.count({
    where: { id: { in: [first, second] }, isHotSell: true },
  });
  assert.equal(remaining, 0);
});

test("hot sell rejects a product that is not published", async (t) => {
  const run = suffix();
  const categoryId = await makeCategory(run);
  const draft = await makeProduct(categoryId, run, { status: "DRAFT", published: false });

  t.after(async () => {
    await prisma.product.deleteMany({ where: { id: draft } });
    await prisma.category.delete({ where: { id: categoryId } });
  });

  await assert.rejects(() => saveHotSell([draft]), HotSellError);
  assert.equal(
    await prisma.product.count({ where: { id: draft, isHotSell: true } }),
    0,
  );
});

test("the public strip only shows published products and caps at eight", async (t) => {
  const warehouse = await prisma.warehouse.findFirst({
    where: { isDefault: true, isActive: true },
    select: { id: true },
  });
  if (!warehouse) {
    t.skip("no default warehouse in this database");
    return;
  }

  const run = suffix();
  const categoryId = await makeCategory(run);
  const published: string[] = [];
  const hidden: string[] = [];

  for (let index = 0; index < MAX_HOT_SELL + 1; index += 1) {
    published.push(await makeProduct(categoryId, `${run}-${index}`, { hot: true }));
  }
  hidden.push(
    await makeProduct(categoryId, `${run}-draft`, { status: "DRAFT", published: false, hot: true }),
  );

  t.after(async () => {
    await saveHotSell([]).catch(() => undefined);
    await prisma.product.deleteMany({
      where: { id: { in: [...published, ...hidden] } },
    });
    await prisma.category.delete({ where: { id: categoryId } });
  });

  const strip = await listHotSellProducts();
  assert.ok(strip.length <= MAX_HOT_SELL, "never shows more than the cap");
  assert.equal(strip.length, MAX_HOT_SELL);

  const shown = new Set(strip.map((product) => product.id));
  assert.equal(shown.has(hidden[0]), false, "draft picks stay out of the shop");
  assert.ok([...shown].every((id) => published.includes(id)));

  // Asking for more than the cap still returns at most the cap.
  assert.equal((await listHotSellProducts(50)).length, MAX_HOT_SELL);
});

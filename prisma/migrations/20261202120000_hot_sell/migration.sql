-- "Hot sell" is a curated storefront strip above Featured.
--
-- The owner picks up to eight published products on the front-page editor.
-- The flag lives on the product so an unpublished or archived product drops out
-- of the shop automatically, without deleting the selection.

ALTER TABLE "products"
ADD COLUMN "isHotSell" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "products_status_isHotSell_idx" ON "products"("status", "isHotSell");

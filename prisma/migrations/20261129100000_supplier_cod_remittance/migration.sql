-- Supplier COD remittance for dropship (net-margin model).
--
-- The supplier's courier collects the cash, the supplier keeps its product cost
-- and the courier fee, and the remainder is remitted to the shop. One item per
-- shipment makes a second remittance impossible at the database level.

-- CreateEnum
CREATE TYPE "CodRemittanceDestination" AS ENUM ('CASH', 'BANK');

-- CreateTable
CREATE TABLE "supplier_cod_remittances" (
    "id" TEXT NOT NULL,
    "remittanceNumber" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "grossCod" DECIMAL(14,2) NOT NULL,
    "supplierCost" DECIMAL(14,2) NOT NULL,
    "courierFee" DECIMAL(14,2) NOT NULL,
    "netReceived" DECIMAL(14,2) NOT NULL,
    "destination" "CodRemittanceDestination" NOT NULL,
    "reference" VARCHAR(120),
    "note" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "journalEntryId" TEXT,
    "actorUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplier_cod_remittances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supplier_cod_remittance_items" (
    "id" TEXT NOT NULL,
    "remittanceId" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "grossCod" DECIMAL(14,2) NOT NULL,
    "supplierCost" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "supplier_cod_remittance_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "supplier_cod_remittances_remittanceNumber_key" ON "supplier_cod_remittances"("remittanceNumber");

-- CreateIndex
CREATE INDEX "supplier_cod_remittances_supplierId_receivedAt_idx" ON "supplier_cod_remittances"("supplierId", "receivedAt");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_cod_remittance_items_shipmentId_key" ON "supplier_cod_remittance_items"("shipmentId");

-- CreateIndex
CREATE INDEX "supplier_cod_remittance_items_orderId_idx" ON "supplier_cod_remittance_items"("orderId");

-- AddForeignKey
ALTER TABLE "supplier_cod_remittances" ADD CONSTRAINT "supplier_cod_remittances_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_cod_remittances" ADD CONSTRAINT "supplier_cod_remittances_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_cod_remittance_items" ADD CONSTRAINT "supplier_cod_remittance_items_remittanceId_fkey" FOREIGN KEY ("remittanceId") REFERENCES "supplier_cod_remittances"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_cod_remittance_items" ADD CONSTRAINT "supplier_cod_remittance_items_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_cod_remittance_items" ADD CONSTRAINT "supplier_cod_remittance_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

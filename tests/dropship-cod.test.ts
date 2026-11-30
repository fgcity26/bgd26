import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Prisma } from "../src/generated/prisma/client";
import { prisma } from "../src/lib/db";
import { ACCOUNTS } from "../src/lib/accounting/journal";
import {
  confirmDropshipOrder,
  deliverDropshipOrder,
  sendDropshipOrder,
  shipDropshipOrder,
} from "../src/lib/dropship/service";
import { createSale, type SalePaymentInput } from "../src/lib/orders/service";
import { supplierPayable } from "../src/lib/purchasing/settlement";
import {
  eligibleSupplierCodRemittances,
  postSupplierCodRemittance,
} from "../src/lib/shipping/supplier-remittance";

/**
 * COD dropship remittance tests.
 *
 * The supplier's courier collects the cash, the supplier keeps its cost and the
 * courier fee, and the shop receives the net margin. Every scenario runs in one
 * transaction that is rolled back, so the real SQL, row locks and unique
 * constraints are exercised without leaving rows behind.
 */

class Rollback<T> extends Error {
  constructor(readonly value: T) {
    super("test rollback");
  }
}

async function rolledBack<T>(
  work: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const value = await work(tx);
        throw new Rollback(value);
      },
      { timeout: 30_000 },
    );
  } catch (error) {
    if (error instanceof Rollback) return error.value as T;
    throw error;
  }
}

function suffix(): string {
  return randomBytes(5).toString("hex");
}

let mobileCounter = 0;
function mobile(): string {
  mobileCounter += 1;
  const tail = String(
    (Number(String(Date.now()).slice(-8)) + mobileCounter) % 100_000_000,
  ).padStart(8, "0");
  return `+8801${3 + (mobileCounter % 7)}${tail}`;
}

async function actorId(tx: Prisma.TransactionClient): Promise<string> {
  const user = await tx.user.findFirst({
    where: { deletedAt: null, status: "ACTIVE" },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  assert.ok(user, "The local database must be seeded before running this test.");
  return user.id;
}

async function makeVariant(
  tx: Prisma.TransactionClient,
  input: {
    run: string;
    label: string;
    categoryId: string;
    price: string;
    supplierId: string;
    dropshipCost: string;
  },
) {
  const product = await tx.product.create({
    data: {
      categoryId: input.categoryId,
      name: `COD dropship ${input.label} ${input.run}`,
      slug: `cod-dropship-${input.label}-${input.run}`,
      basePrice: input.price,
      status: "ACTIVE",
      isPublished: false,
    },
    select: { id: true },
  });
  return tx.productVariant.create({
    data: {
      productId: product.id,
      sku: `COD-${input.label}-${input.run.toUpperCase()}`,
      name: input.label,
      price: input.price,
      costPrice: "0.0000",
      fulfillmentType: "DROPSHIP",
      dropshipSupplierId: input.supplierId,
      dropshipCost: input.dropshipCost,
    },
    select: { id: true },
  });
}

async function fixture(tx: Prisma.TransactionClient, run: string) {
  const actor = await actorId(tx);
  const warehouse = await tx.warehouse.findFirstOrThrow({
    where: { isActive: true },
    orderBy: { code: "asc" },
    select: { id: true },
  });
  const category = await tx.category.create({
    data: {
      name: `COD dropship test ${run}`,
      nameBn: "সিওডি ড্রপশিপ পরীক্ষা",
      slug: `cod-dropship-test-${run}`,
      vatPercentage: "0.00",
    },
    select: { id: true },
  });
  const supplierA = await tx.supplier.create({
    data: {
      code: `CDA-${run.toUpperCase()}`,
      name: `COD supplier A ${run}`,
      isDropshipVendor: true,
      status: "ACTIVE",
    },
    select: { id: true },
  });
  const supplierB = await tx.supplier.create({
    data: {
      code: `CDB-${run.toUpperCase()}`,
      name: `COD supplier B ${run}`,
      isDropshipVendor: true,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  const dropshipA = await makeVariant(tx, {
    run,
    label: "a",
    categoryId: category.id,
    price: "1150.00",
    supplierId: supplierA.id,
    dropshipCost: "700.0000",
  });
  const dropshipB = await makeVariant(tx, {
    run,
    label: "b",
    categoryId: category.id,
    price: "950.00",
    supplierId: supplierB.id,
    dropshipCost: "650.0000",
  });

  return { actor, warehouse, supplierA, supplierB, dropshipA, dropshipB };
}

type Fixture = Awaited<ReturnType<typeof fixture>>;

function sale(
  data: Fixture,
  variantIds: string[],
  payments: SalePaymentInput[],
) {
  return {
    source: "WEB" as const,
    warehouseId: data.warehouse.id,
    customerMobile: mobile(),
    customerName: "COD buyer",
    recipientName: "COD buyer",
    recipientMobile: mobile(),
    lines: variantIds.map((variantId) => ({ variantId, quantity: "1" })),
    payments,
    actorUserId: data.actor,
  };
}

async function codParcel(tx: Prisma.TransactionClient, data: Fixture) {
  const result = await createSale(
    sale(data, [data.dropshipA.id], [{ method: "COD" }]),
    tx,
  );
  const po = await tx.purchaseOrder.findFirstOrThrow({
    where: { orderId: result.orderId, poType: "DROPSHIP" },
  });
  await sendDropshipOrder(po.id, data.actor, tx);
  await confirmDropshipOrder(po.id, data.actor, undefined, tx);
  await shipDropshipOrder(po.id, data.actor, {}, tx);
  await deliverDropshipOrder(po.id, data.actor, "Delivered to the customer", tx);

  const shipment = await tx.shipment.findFirstOrThrow({
    where: { orderId: result.orderId, shipmentType: "DROPSHIP_DIRECT" },
  });
  return { result, po, shipment };
}

async function journalLines(tx: Prisma.TransactionClient, entryId: string) {
  return tx.journalEntryLine.findMany({
    where: { journalEntryId: entryId },
    select: {
      debit: true,
      credit: true,
      supplierId: true,
      account: { select: { code: true } },
    },
  });
}

test("a COD dropship order ships before payment and delivery leaves it pending", async () => {
  const run = suffix();

  await rolledBack(async (tx) => {
    const data = await fixture(tx, run);
    const result = await createSale(
      sale(data, [data.dropshipA.id], [{ method: "COD" }]),
      tx,
    );
    const po = await tx.purchaseOrder.findFirstOrThrow({
      where: { orderId: result.orderId, poType: "DROPSHIP" },
    });
    await sendDropshipOrder(po.id, data.actor, tx);
    await confirmDropshipOrder(po.id, data.actor, undefined, tx);

    const shipped = await shipDropshipOrder(po.id, data.actor, {}, tx);
    assert.ok(shipped.shipmentNumber);

    const shipment = await tx.shipment.findFirstOrThrow({
      where: { orderId: result.orderId, shipmentType: "DROPSHIP_DIRECT" },
      select: { id: true, codAmount: true, status: true },
    });
    assert.equal(shipment.codAmount.toFixed(2), "1150.00");
    assert.equal(shipment.status, "PICKED_UP");

    const order = await tx.order.findUniqueOrThrow({
      where: { id: result.orderId },
      select: { paymentStatus: true, dueAmount: true, status: true },
    });
    assert.equal(order.paymentStatus, "PENDING_VERIFICATION");
    assert.equal(order.dueAmount.toFixed(2), "1150.00");

    await deliverDropshipOrder(po.id, data.actor, "Received", tx);

    const payment = await tx.payment.findFirstOrThrow({
      where: { orderId: result.orderId, method: "COD" },
      select: { id: true, status: true, amount: true },
    });
    assert.equal(payment.status, "PENDING_VERIFICATION");
    assert.equal(payment.amount.toFixed(2), "1150.00");

    // Delivery alone does not recognise the cash in 1060.
    assert.equal(
      await tx.journalEntry.count({
        where: { referenceType: "payment", referenceId: payment.id },
      }),
      0,
    );

    const groups = await eligibleSupplierCodRemittances(tx);
    const group = groups.find((item) => item.supplierId === data.supplierA.id);
    assert.ok(group);
    assert.equal(group.parcels.length, 1);
    assert.equal(group.grossCod.toFixed(2), "1150.00");
    assert.equal(group.supplierCost.toFixed(2), "700.00");
    assert.equal(group.expectedNet.toFixed(2), "450.00");
    assert.equal(group.parcels[0]?.paymentPending, true);
  });
});

test("a pending digital payment blocks a COD dropship from shipping", async () => {
  const run = suffix();

  await rolledBack(async (tx) => {
    const data = await fixture(tx, run);
    const result = await createSale(
      sale(data, [data.dropshipA.id], [{ method: "BKASH", amount: "500.00" }]),
      tx,
    );
    const po = await tx.purchaseOrder.findFirstOrThrow({
      where: { orderId: result.orderId, poType: "DROPSHIP" },
    });
    await sendDropshipOrder(po.id, data.actor, tx);
    await confirmDropshipOrder(po.id, data.actor, undefined, tx);

    await assert.rejects(
      () => shipDropshipOrder(po.id, data.actor, {}, tx),
      /only a cash-on-delivery balance can ship/i,
    );
    assert.equal(
      (await tx.purchaseOrder.findUniqueOrThrow({ where: { id: po.id } })).status,
      "CONFIRMED",
    );
    assert.equal(
      await tx.shipment.count({ where: { orderId: result.orderId } }),
      0,
    );
  });
});

test("a COD order split across suppliers cannot ship one parcel", async () => {
  const run = suffix();

  await rolledBack(async (tx) => {
    const data = await fixture(tx, run);
    const result = await createSale(
      sale(data, [data.dropshipA.id, data.dropshipB.id], [{ method: "COD" }]),
      tx,
    );
    const orders = await tx.purchaseOrder.findMany({
      where: { orderId: result.orderId, poType: "DROPSHIP" },
    });
    assert.equal(orders.length, 2);
    for (const po of orders) {
      await sendDropshipOrder(po.id, data.actor, tx);
      await confirmDropshipOrder(po.id, data.actor, undefined, tx);
    }

    await assert.rejects(
      () => shipDropshipOrder(orders[0]!.id, data.actor, {}, tx),
      /more than one supplier/i,
    );
    assert.equal(
      await tx.shipment.count({ where: { orderId: result.orderId } }),
      0,
    );
  });
});

test("a supplier remittance clears COD clearing and payable and posts the courier fee", async () => {
  const run = suffix();

  await rolledBack(async (tx) => {
    const data = await fixture(tx, run);
    const { result, shipment } = await codParcel(tx, data);

    assert.equal(
      (await supplierPayable(data.supplierA.id, tx)).outstanding.toFixed(2),
      "700.00",
    );

    const remittance = await postSupplierCodRemittance(
      {
        supplierId: data.supplierA.id,
        shipmentIds: [shipment.id],
        courierFee: "100.00",
        netReceived: "350.00",
        destination: "BANK",
        reference: "BANK-COD-1",
        actorUserId: data.actor,
      },
      tx,
    );

    assert.equal(remittance.grossCod.toFixed(2), "1150.00");
    assert.equal(remittance.supplierCost.toFixed(2), "700.00");
    assert.equal(remittance.courierFee.toFixed(2), "100.00");
    assert.equal(remittance.netReceived.toFixed(2), "350.00");
    assert.equal(remittance.parcelCount, 1);
    assert.ok(remittance.journalEntryId);

    const lines = await journalLines(tx, remittance.journalEntryId!);
    const bank = lines.find((line) => line.account.code === ACCOUNTS.bank);
    const payable = lines.find((line) => line.account.code === ACCOUNTS.payable);
    const fee = lines.find((line) => line.account.code === ACCOUNTS.courierExpense);
    const clearing = lines.find((line) => line.account.code === ACCOUNTS.codClearing);
    assert.equal(bank?.debit.toFixed(2), "350.00");
    assert.equal(payable?.debit.toFixed(2), "700.00");
    assert.equal(payable?.supplierId, data.supplierA.id);
    assert.equal(fee?.debit.toFixed(2), "100.00");
    assert.equal(clearing?.credit.toFixed(2), "1150.00");

    // Verifying the COD payment debits 1060; the remittance credits it. The
    // clearing account must land at zero, not carry a balance either way.
    const payment = await tx.payment.findFirstOrThrow({
      where: { orderId: result.orderId, method: "COD" },
      select: { id: true, status: true, verifiedAt: true },
    });
    assert.equal(payment.status, "PAID");
    assert.ok(payment.verifiedAt);

    const clearingLines = await tx.journalEntryLine.findMany({
      where: {
        account: { code: ACCOUNTS.codClearing },
        journalEntry: {
          OR: [
            { referenceType: "payment", referenceId: payment.id },
            {
              referenceType: "supplier_cod_remittance",
              referenceId: remittance.id,
            },
          ],
        },
      },
      select: { debit: true, credit: true },
    });
    const clearingDebit = clearingLines.reduce(
      (sum, line) => sum + Number(line.debit),
      0,
    );
    const clearingCredit = clearingLines.reduce(
      (sum, line) => sum + Number(line.credit),
      0,
    );
    assert.equal(clearingDebit.toFixed(2), "1150.00");
    assert.equal(clearingCredit.toFixed(2), "1150.00");

    assert.equal(
      (await supplierPayable(data.supplierA.id, tx)).outstanding.toFixed(2),
      "0.00",
    );
    assert.equal(
      await tx.supplierCodRemittanceItem.count({ where: { shipmentId: shipment.id } }),
      1,
    );
    assert.equal((await eligibleSupplierCodRemittances(tx)).length, 0);
  });
});

test("a delivered parcel cannot be remitted twice", async () => {
  const run = suffix();

  await rolledBack(async (tx) => {
    const data = await fixture(tx, run);
    const { shipment } = await codParcel(tx, data);

    await postSupplierCodRemittance(
      {
        supplierId: data.supplierA.id,
        shipmentIds: [shipment.id],
        courierFee: "0",
        netReceived: "450.00",
        destination: "CASH",
        actorUserId: data.actor,
      },
      tx,
    );

    await assert.rejects(
      () =>
        postSupplierCodRemittance(
          {
            supplierId: data.supplierA.id,
            shipmentIds: [shipment.id],
            courierFee: "0",
            netReceived: "450.00",
            destination: "CASH",
            actorUserId: data.actor,
          },
          tx,
        ),
      /already been remitted/i,
    );

    assert.equal(
      await tx.supplierCodRemittance.count({ where: { supplierId: data.supplierA.id } }),
      1,
    );
    assert.equal(
      await tx.supplierCodRemittanceItem.count({ where: { shipmentId: shipment.id } }),
      1,
    );
  });
});

test("a remittance with the wrong net amount or an impossible fee is refused", async () => {
  const run = suffix();

  await rolledBack(async (tx) => {
    const data = await fixture(tx, run);
    const { result, shipment } = await codParcel(tx, data);

    await assert.rejects(
      () =>
        postSupplierCodRemittance(
          {
            supplierId: data.supplierA.id,
            shipmentIds: [shipment.id],
            courierFee: "100.00",
            netReceived: "300.00",
            destination: "BANK",
            actorUserId: data.actor,
          },
          tx,
        ),
      /amount received should be/i,
    );

    await assert.rejects(
      () =>
        postSupplierCodRemittance(
          {
            supplierId: data.supplierA.id,
            shipmentIds: [shipment.id],
            courierFee: "2000.00",
            netReceived: "0.00",
            destination: "BANK",
            actorUserId: data.actor,
          },
          tx,
        ),
      /courier fee is larger than the margin/i,
    );

    assert.equal(
      await tx.supplierCodRemittance.count({ where: { supplierId: data.supplierA.id } }),
      0,
    );
    const payment = await tx.payment.findFirstOrThrow({
      where: { orderId: result.orderId, method: "COD" },
      select: { status: true },
    });
    assert.equal(payment.status, "PENDING_VERIFICATION");
  });
});

test("a COD balance must cover the supplier cost before shipping", async () => {
  const run = suffix();

  await rolledBack(async (tx) => {
    const data = await fixture(tx, run);

    // 600 already taken in cash and 550 on delivery: the supplier would have to
    // remit a negative 150 after keeping its 700 cost.
    const short = await createSale(
      sale(data, [data.dropshipA.id], [
        { method: "CASH", amount: "600.00" },
        { method: "COD", amount: "550.00" },
      ]),
      tx,
    );
    const shortPo = await tx.purchaseOrder.findFirstOrThrow({
      where: { orderId: short.orderId, poType: "DROPSHIP" },
    });
    await sendDropshipOrder(shortPo.id, data.actor, tx);
    await confirmDropshipOrder(shortPo.id, data.actor, undefined, tx);
    await assert.rejects(
      () => shipDropshipOrder(shortPo.id, data.actor, {}, tx),
      /less than the supplier cost/i,
    );
    assert.equal(
      (await tx.purchaseOrder.findUniqueOrThrow({ where: { id: shortPo.id } })).status,
      "CONFIRMED",
    );

    // 100 cash and 1,050 on delivery leaves a 350 margin, so the parcel ships.
    const covered = await createSale(
      sale(data, [data.dropshipA.id], [
        { method: "CASH", amount: "100.00" },
        { method: "COD", amount: "1050.00" },
      ]),
      tx,
    );
    const coveredPo = await tx.purchaseOrder.findFirstOrThrow({
      where: { orderId: covered.orderId, poType: "DROPSHIP" },
    });
    await sendDropshipOrder(coveredPo.id, data.actor, tx);
    await confirmDropshipOrder(coveredPo.id, data.actor, undefined, tx);
    await shipDropshipOrder(coveredPo.id, data.actor, {}, tx);

    const shipment = await tx.shipment.findFirstOrThrow({
      where: { orderId: covered.orderId, shipmentType: "DROPSHIP_DIRECT" },
      select: { codAmount: true },
    });
    assert.equal(shipment.codAmount.toFixed(2), "1050.00");
  });
});

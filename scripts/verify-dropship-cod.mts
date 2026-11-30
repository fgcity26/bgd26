/**
 * End-to-end COD dropship remittance verification.
 *
 *   npm run build
 *   STORAGE_PROVIDER=local npm start     # in another terminal
 *   npm run verify:dropship-cod
 *
 * Point it elsewhere with BASE_URL=http://localhost:3100.
 *
 * Proves over real HTTP and the real database: a COD dropship order ships while
 * the cash is still with the courier, delivery leaves the payment pending, the
 * supplier's net-margin remittance verifies the payment, clears 1060 Courier COD
 * Clearing and the supplier payable, posts the courier fee to 5300, and cannot
 * be recorded twice. Permissions separate the owner and stock keeper from the
 * cashier and accountant.
 *
 * Each run uses a fresh supplier, product, variant and sale. The stock ledger
 * and journals are append-only, so the variant is archived, the supplier
 * deactivated and the customer blocked at the end; the history stays in the
 * books.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });

import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { prisma } from "../src/lib/db";
import { SESSION_VERSION, signSessionToken } from "../src/lib/auth/token";
import { ACCOUNTS } from "../src/lib/accounting/journal";
import {
  confirmDropshipOrder,
  deliverDropshipOrder,
  sendDropshipOrder,
  shipDropshipOrder,
} from "../src/lib/dropship/service";
import { createSale } from "../src/lib/orders/service";
import { supplierPayable } from "../src/lib/purchasing/settlement";
import {
  eligibleSupplierCodRemittances,
  postSupplierCodRemittance,
} from "../src/lib/shipping/supplier-remittance";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const COOKIE = process.env.SESSION_COOKIE_NAME?.trim() || "bgd26_session";

let failures = 0;
let checks = 0;

async function check(label: string, run: () => Promise<void>): Promise<void> {
  checks += 1;
  try {
    await run();
    console.log(`ok   ${label}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${label}\n     ${(error as Error).message}`);
  }
}

function sessionCookie(user: { id: string; email: string }): string {
  const now = Math.floor(Date.now() / 1000);
  const token = signSessionToken({
    v: SESSION_VERSION,
    userId: user.id,
    email: user.email,
    provider: "local",
    issuedAt: now,
    expiresAt: now + 3600,
  });
  return `${COOKIE}=${token}`;
}

async function get(path: string, cookie?: string) {
  const response = await fetch(`${BASE}${path}`, {
    redirect: "manual",
    headers: cookie ? { cookie } : undefined,
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  return {
    status: response.status,
    location: response.headers.get("location") ?? "",
    text: bytes.toString("utf8"),
  };
}

function visible(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

const run = randomBytes(4).toString("hex");

/** A valid BD mobile: +8801, then an operator digit 3–9 and eight digits. */
function bdMobile(offset = 0): string {
  const tail = String(
    (Number(String(Date.now()).slice(-8)) + offset) % 100_000_000,
  ).padStart(8, "0");
  return `+8801${3 + (offset % 7)}${tail}`;
}

const customerMobile = bdMobile(0);

const [ownerRole, stockRole, accountantRole, cashierRole, category, warehouse] =
  await Promise.all([
    prisma.role.findUniqueOrThrow({ where: { code: "OWNER" }, select: { id: true } }),
    prisma.role.findUniqueOrThrow({ where: { code: "STOCK" }, select: { id: true } }),
    prisma.role.findUniqueOrThrow({ where: { code: "ACCOUNTANT" }, select: { id: true } }),
    prisma.role.findUniqueOrThrow({ where: { code: "CASHIER" }, select: { id: true } }),
    prisma.category.findFirstOrThrow({ orderBy: { sortOrder: "asc" }, select: { id: true } }),
    prisma.warehouse.findFirstOrThrow({
      where: { isActive: true },
      orderBy: { code: "asc" },
      select: { id: true },
    }),
  ]);

const [owner, stock, accountant, cashier] = await Promise.all([
  prisma.user.create({
    data: {
      email: `verify-cod-owner-${run}@example.test`,
      fullName: "Verify COD owner",
      status: "ACTIVE",
      mustChangePassword: false,
      userRoles: { create: [{ roleId: ownerRole.id }] },
    },
    select: { id: true, email: true },
  }),
  prisma.user.create({
    data: {
      email: `verify-cod-stock-${run}@example.test`,
      fullName: "Verify COD stock keeper",
      status: "ACTIVE",
      mustChangePassword: false,
      userRoles: { create: [{ roleId: stockRole.id }] },
    },
    select: { id: true, email: true },
  }),
  prisma.user.create({
    data: {
      email: `verify-cod-accountant-${run}@example.test`,
      fullName: "Verify COD accountant",
      status: "ACTIVE",
      mustChangePassword: false,
      userRoles: { create: [{ roleId: accountantRole.id }] },
    },
    select: { id: true, email: true },
  }),
  prisma.user.create({
    data: {
      email: `verify-cod-cashier-${run}@example.test`,
      fullName: "Verify COD cashier",
      status: "ACTIVE",
      mustChangePassword: false,
      userRoles: { create: [{ roleId: cashierRole.id }] },
    },
    select: { id: true, email: true },
  }),
]);

const supplier = await prisma.supplier.create({
  data: {
    code: `VCD-${run.toUpperCase()}`,
    name: `Verify COD supplier ${run}`,
    isDropshipVendor: true,
    status: "ACTIVE",
  },
  select: { id: true, code: true, name: true },
});

const product = await prisma.product.create({
  data: {
    categoryId: category.id,
    name: `Verify COD product ${run}`,
    slug: `verify-cod-product-${run}`,
    status: "ACTIVE",
    isPublished: false,
    basePrice: "1150.00",
  },
  select: { id: true },
});

const variant = await prisma.productVariant.create({
  data: {
    productId: product.id,
    sku: `VCD-VAR-${run.toUpperCase()}`,
    name: "COD dropship unit",
    price: "1150.00",
    costPrice: "0.0000",
    fulfillmentType: "DROPSHIP",
    dropshipSupplierId: supplier.id,
    dropshipCost: "700.0000",
    status: "ACTIVE",
  },
  select: { id: true, sku: true },
});

const sale = await createSale({
  source: "WEB",
  warehouseId: warehouse.id,
  customerMobile,
  customerName: `Verify COD buyer ${run}`,
  recipientName: `Verify COD buyer ${run}`,
  recipientMobile: customerMobile,
  shippingAddress: {
    line1: "14 Test Road",
    area: "Gulshan",
    district: "Dhaka",
    division: "Dhaka",
  },
  lines: [{ variantId: variant.id, quantity: "1" }],
  payments: [{ method: "COD" }],
  actorUserId: owner.id,
});

const po = await prisma.purchaseOrder.findFirstOrThrow({
  where: { orderId: sale.orderId, poType: "DROPSHIP" },
  select: { id: true, poNumber: true, grandTotal: true },
});

await sendDropshipOrder(po.id, owner.id);
await confirmDropshipOrder(po.id, owner.id, "Supplier ref COD-1");
await shipDropshipOrder(po.id, owner.id, {
  trackingNumber: "TRK-COD-1",
  note: "Handed to the supplier courier",
});
await deliverDropshipOrder(po.id, owner.id, "Cash collected by the courier");

const shipment = await prisma.shipment.findFirstOrThrow({
  where: { orderId: sale.orderId, shipmentType: "DROPSHIP_DIRECT" },
  select: { id: true, shipmentNumber: true, codAmount: true, status: true },
});

const ownerCookie = sessionCookie(owner);
const stockCookie = sessionCookie(stock);
const accountantCookie = sessionCookie(accountant);
const cashierCookie = sessionCookie(cashier);

let remittanceId = "";

try {
  await check("anonymous visitors are sent to login from the dropship COD page", async () => {
    const response = await get("/shipping/supplier-remittances");
    assert.ok([302, 303, 307, 308].includes(response.status), String(response.status));
    assert.match(response.location, /\/login/);
  });

  await check("shipping and delivery leave the COD payment pending", async () => {
    assert.equal(shipment.status, "DELIVERED");
    assert.equal(shipment.codAmount.toFixed(2), "1150.00");

    const payment = await prisma.payment.findFirstOrThrow({
      where: { orderId: sale.orderId, method: "COD" },
      select: { id: true, status: true, amount: true },
    });
    assert.equal(payment.status, "PENDING_VERIFICATION");
    assert.equal(payment.amount.toFixed(2), "1150.00");
    assert.equal(
      await prisma.journalEntry.count({
        where: { referenceType: "payment", referenceId: payment.id },
      }),
      0,
    );
    assert.equal(
      (await supplierPayable(supplier.id)).outstanding.toFixed(2),
      "700.00",
    );
  });

  await check("the owner sees the parcel, margin and remittance form", async () => {
    const page = await get("/shipping/supplier-remittances", ownerCookie);
    assert.equal(page.status, 200);
    const text = visible(page.text);
    assert.match(text, /Dropship COD remittance/);
    assert.match(text, new RegExp(supplier.name));
    assert.match(text, new RegExp(shipment.shipmentNumber));
    assert.match(text, new RegExp(sale.orderNumber));
    assert.match(text, /1,150\.00/);
    assert.match(text, /700\.00/);
    assert.match(text, /450\.00/);
    assert.match(text, /Post supplier remittance/);
    assert.match(text, /Dropship COD/);
  });

  await check("the courier remittance page points to dropship COD", async () => {
    const page = await get("/shipping/remittances", ownerCookie);
    assert.equal(page.status, 200);
    assert.match(visible(page.text), /\/shipping\/supplier-remittances|Dropship COD/);
  });

  await check("a stock keeper can record the remittance", async () => {
    const page = await get("/shipping/supplier-remittances", stockCookie);
    assert.equal(page.status, 200);
    assert.match(visible(page.text), /Post supplier remittance/);
  });

  await check("a cashier can read but not post a remittance", async () => {
    const page = await get("/shipping/supplier-remittances", cashierCookie);
    assert.equal(page.status, 200);
    const text = visible(page.text);
    assert.match(text, /shipment\.approve/);
    assert.doesNotMatch(text, /Post supplier remittance/);
  });

  await check("an accountant is refused the shipping pages", async () => {
    const response = await get("/shipping/supplier-remittances", accountantCookie);
    assert.ok([302, 303, 307, 308].includes(response.status), String(response.status));
    assert.match(response.location, /\/forbidden/);
  });

  await check("the remittance clears COD clearing, payable and posts the fee", async () => {
    const groups = await eligibleSupplierCodRemittances();
    const group = groups.find((item) => item.supplierId === supplier.id);
    assert.ok(group, "The delivered parcel should be eligible.");
    assert.equal(group.expectedNet.toFixed(2), "450.00");

    const remittance = await postSupplierCodRemittance({
      supplierId: supplier.id,
      shipmentIds: [shipment.id],
      courierFee: "100.00",
      netReceived: "350.00",
      destination: "BANK",
      reference: "BANK-COD-VERIFY",
      actorUserId: owner.id,
    });
    remittanceId = remittance.id;
    assert.equal(remittance.parcelCount, 1);

    const lines = await prisma.journalEntryLine.findMany({
      where: { journalEntryId: remittance.journalEntryId! },
      select: { debit: true, credit: true, account: { select: { code: true } } },
    });
    const line = (code: string) => lines.find((item) => item.account.code === code);
    assert.equal(line(ACCOUNTS.bank)?.debit.toFixed(2), "350.00");
    assert.equal(line(ACCOUNTS.payable)?.debit.toFixed(2), "700.00");
    assert.equal(line(ACCOUNTS.courierExpense)?.debit.toFixed(2), "100.00");
    assert.equal(line(ACCOUNTS.codClearing)?.credit.toFixed(2), "1150.00");

    const payment = await prisma.payment.findFirstOrThrow({
      where: { orderId: sale.orderId, method: "COD" },
      select: { id: true, status: true },
    });
    assert.equal(payment.status, "PAID");

    const clearing = await prisma.journalEntryLine.findMany({
      where: {
        account: { code: ACCOUNTS.codClearing },
        journalEntry: {
          OR: [
            { referenceType: "payment", referenceId: payment.id },
            { referenceType: "supplier_cod_remittance", referenceId: remittance.id },
          ],
        },
      },
      select: { debit: true, credit: true },
    });
    const debit = clearing.reduce((sum, item) => sum + Number(item.debit), 0);
    const credit = clearing.reduce((sum, item) => sum + Number(item.credit), 0);
    assert.equal(debit.toFixed(2), "1150.00");
    assert.equal(credit.toFixed(2), "1150.00");

    assert.equal(
      (await supplierPayable(supplier.id)).outstanding.toFixed(2),
      "0.00",
    );
  });

  await check("the page no longer offers the parcel and lists the payout", async () => {
    const groups = await eligibleSupplierCodRemittances();
    assert.equal(
      groups.some((group) => group.supplierId === supplier.id),
      false,
      "The remitted supplier should no longer be waiting.",
    );
    const text = visible(
      (await get("/shipping/supplier-remittances", ownerCookie)).text,
    );
    assert.match(text, new RegExp(supplier.name));
    assert.match(text, /Recent supplier remittances/);
    assert.match(text, /350\.00/);
  });

  await check("the remittance cannot be posted twice", async () => {
    await assert.rejects(
      () =>
        postSupplierCodRemittance({
          supplierId: supplier.id,
          shipmentIds: [shipment.id],
          courierFee: "100.00",
          netReceived: "350.00",
          destination: "BANK",
          actorUserId: owner.id,
        }),
      /already been remitted/i,
    );
    assert.equal(
      await prisma.supplierCodRemittanceItem.count({ where: { shipmentId: shipment.id } }),
      1,
    );
  });

  await check("the journal opens from the remittance history", async () => {
    const entry = await prisma.supplierCodRemittance.findUniqueOrThrow({
      where: { id: remittanceId },
      select: { journalEntryId: true, remittanceNumber: true },
    });
    assert.ok(entry.journalEntryId);
    const page = await get(`/accounting/journals/${entry.journalEntryId}`, ownerCookie);
    assert.equal(page.status, 200);
    const text = visible(page.text);
    assert.match(text, /Supplier COD remittance/);
    assert.match(text, /1,150\.00/);
    assert.match(text, /350\.00/);
  });
} finally {
  await prisma.productVariant
    .updateMany({ where: { id: variant.id }, data: { status: "ARCHIVED" } })
    .catch(() => undefined);
  await prisma.product
    .update({ where: { id: product.id }, data: { isPublished: false, status: "ARCHIVED" } })
    .catch(() => undefined);
  await prisma.supplier
    .update({ where: { id: supplier.id }, data: { status: "INACTIVE" } })
    .catch(() => undefined);
  await prisma.customer
    .updateMany({
      where: { mobileNormalized: customerMobile },
      data: { status: "BLOCKED", deletedAt: new Date() },
    })
    .catch(() => undefined);
  await prisma.user
    .updateMany({
      where: { id: { in: [owner.id, stock.id, accountant.id, cashier.id] } },
      data: { status: "SUSPENDED", deletedAt: new Date() },
    })
    .catch(() => undefined);
  await prisma.$disconnect();
}

console.log(
  "\nThe stock ledger and journals are append-only, so this run's variant was " +
    "archived, its supplier deactivated and its customer blocked; the COD " +
    "remittance history is retained.",
);
console.log(`\n${checks - failures}/${checks} dropship COD checks passed.`);
process.exitCode = failures === 0 ? 0 : 1;

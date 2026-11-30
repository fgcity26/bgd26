import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { ACCOUNTS, postJournal, type JournalLineInput } from "@/lib/accounting/journal";
import { money, type Numeric } from "@/lib/inventory/decimal";
import { documentNumber } from "@/lib/inventory/stock";
import { verifyPayment } from "@/lib/orders/service";

/**
 * Supplier COD remittance (dropship, net-margin model).
 *
 * On a cash-on-delivery dropship order the supplier's courier collects the
 * cash. The supplier keeps its product cost and the courier fee, then sends the
 * shop the remaining margin. This module records that one transfer and clears
 * every account it touches:
 *
 *   DR  cash / bank            net received
 *   DR  1300 Accounts Payable  supplier cost
 *   DR  5300 Courier expense   courier fee
 *   CR  1060 Courier COD       gross collected
 *
 * The COD payment is verified in the same transaction (DR 1060 / CR 1050), so
 * the clearing account ends at zero and the supplier's payable ends at zero.
 * One item per shipment makes a second remittance impossible.
 */

export class SupplierCodRemittanceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupplierCodRemittanceError";
  }
}

function run<T>(
  outer: Prisma.TransactionClient | undefined,
  work: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (outer) return work(outer);
  return prisma.$transaction(work);
}

function text(value: string | null | undefined, max: number): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

export type EligibleSupplierCodParcel = {
  shipmentId: string;
  shipmentNumber: string;
  orderId: string;
  orderNumber: string;
  deliveredAt: Date | null;
  grossCod: Prisma.Decimal;
  supplierCost: Prisma.Decimal;
  expectedNet: Prisma.Decimal;
  paymentPending: boolean;
};

export type EligibleSupplierCodGroup = {
  supplierId: string;
  supplierName: string;
  parcels: EligibleSupplierCodParcel[];
  grossCod: Prisma.Decimal;
  supplierCost: Prisma.Decimal;
  expectedNet: Prisma.Decimal;
};

function supplierCostFor(
  purchaseOrders: Array<{
    supplierId: string;
    grandTotal: Prisma.Decimal;
    status: string;
  }>,
  supplierId: string,
): Prisma.Decimal {
  return purchaseOrders
    .filter((po) => po.supplierId === supplierId && po.status !== "CANCELLED")
    .reduce((sum, po) => sum.add(money(po.grandTotal)), money(0));
}

/**
 * Delivered COD dropship parcels that still need a supplier remittance, grouped
 * by supplier. A parcel is only listed when its COD payment is pending or paid
 * and the matching dropship purchase order still carries the supplier cost.
 */
export async function eligibleSupplierCodRemittances(
  outer?: Prisma.TransactionClient,
): Promise<EligibleSupplierCodGroup[]> {
  const db = outer ?? prisma;
  const shipments = await db.shipment.findMany({
    where: {
      shipmentType: "DROPSHIP_DIRECT",
      status: "DELIVERED",
      supplierId: { not: null },
      codAmount: { gt: 0 },
      codRemittanceItem: { is: null },
    },
    orderBy: [{ deliveredAt: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      shipmentNumber: true,
      supplierId: true,
      codAmount: true,
      deliveredAt: true,
      supplier: { select: { id: true, name: true, status: true } },
      order: {
        select: {
          id: true,
          orderNumber: true,
          payments: {
            where: { method: "COD" },
            select: { status: true, amount: true },
          },
          shipments: {
            where: { status: { notIn: ["CANCELLED", "FAILED"] } },
            select: { id: true, codAmount: true },
          },
          purchaseOrders: {
            where: { poType: "DROPSHIP" },
            select: { supplierId: true, grandTotal: true, status: true },
          },
        },
      },
    },
  });

  const groups = new Map<string, EligibleSupplierCodGroup>();

  for (const shipment of shipments) {
    const supplierId = shipment.supplierId;
    if (!supplierId || !shipment.supplier || shipment.supplier.status !== "ACTIVE") continue;

    const gross = money(shipment.codAmount);
    const cost = supplierCostFor(shipment.order.purchaseOrders, supplierId);
    if (!gross.greaterThan(0) || !cost.greaterThan(0) || gross.lessThan(cost)) continue;

    // A single COD collection belongs to one parcel. Never offer a parcel whose
    // order has another live COD shipment, or the cash would be settled twice.
    const competingShipment = shipment.order.shipments.some(
      (other) => other.id !== shipment.id && money(other.codAmount).greaterThan(0),
    );
    if (competingShipment) continue;

    // The cash the courier collected must match the COD payments on the order.
    const codPayments = shipment.order.payments.filter(
      (payment) => payment.status === "PENDING_VERIFICATION" || payment.status === "PAID",
    );
    const codTotal = codPayments.reduce(
      (sum, payment) => sum.add(money(payment.amount)),
      money(0),
    );
    if (!codTotal.equals(gross)) continue;

    const parcel: EligibleSupplierCodParcel = {
      shipmentId: shipment.id,
      shipmentNumber: shipment.shipmentNumber,
      orderId: shipment.order.id,
      orderNumber: shipment.order.orderNumber,
      deliveredAt: shipment.deliveredAt,
      grossCod: gross,
      supplierCost: cost,
      expectedNet: money(gross.sub(cost)),
      paymentPending: codPayments.some(
        (payment) => payment.status === "PENDING_VERIFICATION",
      ),
    };

    const group = groups.get(supplierId) ?? {
      supplierId,
      supplierName: shipment.supplier.name,
      parcels: [],
      grossCod: money(0),
      supplierCost: money(0),
      expectedNet: money(0),
    };
    group.parcels.push(parcel);
    group.grossCod = money(group.grossCod.add(gross));
    group.supplierCost = money(group.supplierCost.add(cost));
    group.expectedNet = money(group.grossCod.sub(group.supplierCost));
    groups.set(supplierId, group);
  }

  return [...groups.values()].sort((a, b) => a.supplierName.localeCompare(b.supplierName));
}

export type SupplierCodRemittanceInput = {
  supplierId: string;
  shipmentIds: string[];
  courierFee: Numeric;
  netReceived: Numeric;
  destination: "CASH" | "BANK";
  reference?: string | null;
  note?: string | null;
  receivedAt?: Date | null;
  actorUserId: string;
};

export type SupplierCodRemittanceResult = {
  id: string;
  remittanceNumber: string;
  grossCod: Prisma.Decimal;
  supplierCost: Prisma.Decimal;
  courierFee: Prisma.Decimal;
  netReceived: Prisma.Decimal;
  journalEntryId: string | null;
  parcelCount: number;
};

/**
 * Record the supplier's net payout. The caller supplies the courier fee and the
 * amount actually received; the gross COD and supplier cost come from the
 * database, so a mistyped total cannot invent money.
 */
export async function postSupplierCodRemittance(
  input: SupplierCodRemittanceInput,
  outer?: Prisma.TransactionClient,
): Promise<SupplierCodRemittanceResult> {
  const shipmentIds = [...new Set(input.shipmentIds.map((id) => id.trim()).filter(Boolean))];
  if (shipmentIds.length === 0) {
    throw new SupplierCodRemittanceError("Choose at least one delivered parcel.");
  }

  const fee = money(input.courierFee);
  const net = money(input.netReceived);
  if (fee.lessThan(0)) throw new SupplierCodRemittanceError("The courier fee cannot be negative.");
  if (net.lessThan(0)) throw new SupplierCodRemittanceError("The amount received cannot be negative.");

  const receivedAt = input.receivedAt ?? new Date();
  if (receivedAt.getTime() > Date.now() + 5 * 60 * 1000) {
    throw new SupplierCodRemittanceError("The received date cannot be in the future.");
  }

  return run(outer, async (tx) => {
    const supplier = await tx.supplier.findUnique({
      where: { id: input.supplierId },
      select: { id: true, name: true, status: true },
    });
    if (!supplier || supplier.status !== "ACTIVE") {
      throw new SupplierCodRemittanceError("Choose an active supplier.");
    }

    const shipments = await tx.shipment.findMany({
      where: { id: { in: shipmentIds } },
      select: {
        id: true,
        shipmentNumber: true,
        shipmentType: true,
        status: true,
        supplierId: true,
        codAmount: true,
        orderId: true,
        codRemittanceItem: { select: { id: true } },
        order: {
          select: {
            id: true,
            orderNumber: true,
            payments: {
              where: { method: "COD" },
              select: { id: true, status: true, amount: true },
            },
            shipments: {
              where: { status: { notIn: ["CANCELLED", "FAILED"] } },
              select: { id: true, codAmount: true },
            },
            purchaseOrders: {
              where: { poType: "DROPSHIP" },
              select: { supplierId: true, grandTotal: true, status: true },
            },
          },
        },
      },
    });
    if (shipments.length !== shipmentIds.length) {
      throw new SupplierCodRemittanceError("One of those parcels no longer exists.");
    }

    let gross = money(0);
    let cost = money(0);
    const items: Array<{
      shipmentId: string;
      orderId: string;
      grossCod: Prisma.Decimal;
      supplierCost: Prisma.Decimal;
    }> = [];

    for (const shipment of shipments) {
      if (shipment.shipmentType !== "DROPSHIP_DIRECT") {
        throw new SupplierCodRemittanceError(
          `Shipment ${shipment.shipmentNumber} is not a dropship parcel.`,
        );
      }
      if (shipment.status !== "DELIVERED") {
        throw new SupplierCodRemittanceError(
          `Shipment ${shipment.shipmentNumber} has not been delivered yet.`,
        );
      }
      if (shipment.supplierId !== supplier.id) {
        throw new SupplierCodRemittanceError(
          `Shipment ${shipment.shipmentNumber} belongs to another supplier.`,
        );
      }
      const competingShipment = shipment.order.shipments.some(
        (other) => other.id !== shipment.id && money(other.codAmount).greaterThan(0),
      );
      if (competingShipment) {
        throw new SupplierCodRemittanceError(
          `Order ${shipment.order.orderNumber} has another live COD parcel. One COD collection cannot be split between parcels; record the remittance against the parcel that collected the cash.`,
        );
      }
      if (shipment.codRemittanceItem) {
        throw new SupplierCodRemittanceError(
          `Shipment ${shipment.shipmentNumber} has already been remitted.`,
        );
      }

      const parcelGross = money(shipment.codAmount);
      if (!parcelGross.greaterThan(0)) {
        throw new SupplierCodRemittanceError(
          `Shipment ${shipment.shipmentNumber} collected no cash.`,
        );
      }

      const codPayments = shipment.order.payments.filter(
        (payment) =>
          payment.status === "PENDING_VERIFICATION" || payment.status === "PAID",
      );
      const codTotal = codPayments.reduce(
        (sum, payment) => sum.add(money(payment.amount)),
        money(0),
      );
      if (!codTotal.equals(parcelGross)) {
        throw new SupplierCodRemittanceError(
          `Shipment ${shipment.shipmentNumber} has ৳${parcelGross.toFixed(2)} COD but ৳${codTotal.toFixed(2)} in COD payments. Verify the payment first.`,
        );
      }

      const parcelCost = supplierCostFor(shipment.order.purchaseOrders, supplier.id);
      if (!parcelCost.greaterThan(0)) {
        throw new SupplierCodRemittanceError(
          `Shipment ${shipment.shipmentNumber} has no supplier cost to settle.`,
        );
      }

      gross = money(gross.add(parcelGross));
      cost = money(cost.add(parcelCost));
      items.push({
        shipmentId: shipment.id,
        orderId: shipment.order.id,
        grossCod: parcelGross,
        supplierCost: parcelCost,
      });
    }

    const margin = money(gross.sub(cost));
    if (margin.lessThan(0)) {
      throw new SupplierCodRemittanceError(
        `The COD collected (৳${gross.toFixed(2)}) is less than the supplier cost (৳${cost.toFixed(2)}); the supplier cannot remit a negative margin.`,
      );
    }
    const expectedNet = money(margin.sub(fee));
    if (expectedNet.lessThan(0)) {
      throw new SupplierCodRemittanceError(
        `The courier fee is larger than the margin. The most the supplier can remit is ৳${margin.toFixed(2)}.`,
      );
    }
    if (!expectedNet.equals(net)) {
      throw new SupplierCodRemittanceError(
        `The amount received should be ৳${expectedNet.toFixed(2)} ` +
          `(৳${gross.toFixed(2)} COD − ৳${cost.toFixed(2)} supplier cost − ৳${fee.toFixed(2)} courier fee).`,
      );
    }

    // Verifying the COD payments here posts DR 1060 / CR 1050. An already
    // verified payment is left alone, so the clearing account is never doubled.
    for (const shipment of shipments) {
      for (const payment of shipment.order.payments) {
        if (payment.status === "PENDING_VERIFICATION") {
          await verifyPayment(
            payment.id,
            input.actorUserId,
            {
              reference: text(input.reference, 120),
              note: text(input.note, 200) ?? `Supplier COD remittance · ${shipment.shipmentNumber}`,
            },
            tx,
          );
        } else if (payment.status !== "PAID") {
          throw new SupplierCodRemittanceError(
            `A COD payment on ${shipment.order.orderNumber} is ${payment.status.toLowerCase()} and cannot be remitted.`,
          );
        }
      }
    }

    const remittanceNumber = documentNumber("SCR");
    const remittance = await tx.supplierCodRemittance.create({
      data: {
        remittanceNumber,
        supplierId: supplier.id,
        grossCod: gross,
        supplierCost: cost,
        courierFee: fee,
        netReceived: net,
        destination: input.destination,
        reference: text(input.reference, 120),
        note: text(input.note, 200),
        receivedAt,
        actorUserId: input.actorUserId,
        items: { create: items },
      },
      select: { id: true },
    });

    const lines: JournalLineInput[] = [];
    // The cash line is omitted when the margin is zero; the entry still balances.
    if (net.greaterThan(0)) {
      lines.push({
        account: input.destination === "CASH" ? ACCOUNTS.cash : ACCOUNTS.bank,
        debit: net,
        description: `Supplier COD margin · ${supplier.name}`,
      });
    }
    lines.push({
      account: ACCOUNTS.payable,
      debit: cost,
      supplierId: supplier.id,
      description: `Supplier cost settled from COD · ${supplier.name}`,
    });
    if (fee.greaterThan(0)) {
      lines.push({
        account: ACCOUNTS.courierExpense,
        debit: fee,
        description: `Courier fee deducted from COD · ${supplier.name}`,
      });
    }
    lines.push({
      account: ACCOUNTS.codClearing,
      credit: gross,
      description: `COD collected by ${supplier.name}`,
    });

    const journal = await postJournal(tx, {
      entryDate: receivedAt,
      description:
        `Supplier COD remittance · ${supplier.name}` +
        (text(input.reference, 120) ? ` · ${text(input.reference, 120)}` : "") +
        ` · ${items.length} parcel${items.length === 1 ? "" : "s"}`,
      source: "MANUAL",
      referenceType: "supplier_cod_remittance",
      referenceId: remittance.id,
      actorUserId: input.actorUserId,
      lines,
    });

    if (journal) {
      await tx.supplierCodRemittance.update({
        where: { id: remittance.id },
        data: { journalEntryId: journal.id },
      });
    }

    return {
      id: remittance.id,
      remittanceNumber,
      grossCod: gross,
      supplierCost: cost,
      courierFee: fee,
      netReceived: net,
      journalEntryId: journal?.id ?? null,
      parcelCount: items.length,
    };
  });
}

/** Recent supplier COD remittances for the console. */
export async function listSupplierCodRemittances(limit = 20) {
  return prisma.supplierCodRemittance.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      remittanceNumber: true,
      grossCod: true,
      supplierCost: true,
      courierFee: true,
      netReceived: true,
      destination: true,
      receivedAt: true,
      createdAt: true,
      journalEntryId: true,
      supplier: { select: { name: true } },
      actor: { select: { fullName: true } },
      _count: { select: { items: true } },
    },
  });
}

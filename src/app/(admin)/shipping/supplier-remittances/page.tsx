import type { Metadata } from "next";
import Link from "next/link";
import { ShippingNav } from "@/components/shipping/shipping-nav";
import { SupplierRemittanceForm } from "@/components/shipping/shipping-forms";
import { hasPermission } from "@/lib/auth/permissions";
import { requirePagePermission } from "@/lib/auth/session";
import { formatMoney } from "@/lib/inventory/format";
import {
  eligibleSupplierCodRemittances,
  listSupplierCodRemittances,
} from "@/lib/shipping/supplier-remittance";

export const metadata: Metadata = {
  title: "Dropship COD remittance",
  robots: { index: false, follow: false },
};

const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Dhaka",
});

export default async function SupplierRemittancesPage() {
  const session = await requirePagePermission("shipment.read");
  const canApprove = hasPermission(session, "shipment.approve");

  const [groups, remittances] = await Promise.all([
    eligibleSupplierCodRemittances(),
    listSupplierCodRemittances(20),
  ]);

  const parcelCount = groups.reduce((sum, group) => sum + group.parcels.length, 0);
  const expectedNet = groups.reduce((sum, group) => sum + Number(group.expectedNet), 0);

  return (
    <div className="space-y-5">
      <header className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dropship COD remittance</h1>
          <p className="mt-1 text-sm text-ink-500">
            ড্রপশিপ সিওডি: কুরিয়ার টাকা কালেক্ট করে, সাপ্লায়ার নিজের পণ্যের দাম ও
            কুরিয়ার ফি রেখে বাকি মার্জিন আপনাকে পাঠায়।
          </p>
        </div>
        <ShippingNav />
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
            Suppliers waiting
          </p>
          <p className="mt-1 text-2xl font-semibold">{groups.length}</p>
          <p className="mt-1 text-xs text-ink-500">With delivered COD parcels</p>
        </div>
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
            Parcels to settle
          </p>
          <p className="mt-1 text-2xl font-semibold">{parcelCount}</p>
          <p className="mt-1 text-xs text-ink-500">Delivered, not yet remitted</p>
        </div>
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
            Expected margin
          </p>
          <p className="mt-1 text-2xl font-semibold">৳{formatMoney(expectedNet)}</p>
          <p className="mt-1 text-xs text-ink-500">Before courier fees</p>
        </div>
      </section>

      <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-ink-700">
        This page is for dropship parcels where the supplier collected the cash. For
        courier-collected COD on stocked orders, use{" "}
        <Link
          href="/shipping/remittances"
          className="font-semibold text-brand-700 hover:underline"
        >
          COD remittance
        </Link>
        .
      </p>

      {groups.length === 0 ? (
        <p className="rounded-2xl bg-white px-4 py-10 text-center text-sm text-ink-500 ring-1 ring-slate-200">
          No delivered dropship COD parcel is waiting for a supplier remittance.
        </p>
      ) : (
        groups.map((group) => (
          <section
            key={group.supplierId}
            className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:p-5"
          >
            <header className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">{group.supplierName}</h2>
                <p className="mt-1 text-xs text-ink-500">
                  {group.parcels.length} parcel{group.parcels.length === 1 ? "" : "s"} ·
                  COD ৳{formatMoney(group.grossCod)} · cost ৳
                  {formatMoney(group.supplierCost)} · margin ৳
                  {formatMoney(group.expectedNet)}
                </p>
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
                Awaiting remittance
              </span>
            </header>

            {canApprove ? (
              <SupplierRemittanceForm
                supplierId={group.supplierId}
                parcels={group.parcels.map((parcel) => ({
                  shipmentId: parcel.shipmentId,
                  shipmentNumber: parcel.shipmentNumber,
                  orderNumber: parcel.orderNumber,
                  grossCod: parcel.grossCod.toFixed(2),
                  supplierCost: parcel.supplierCost.toFixed(2),
                  expectedNet: parcel.expectedNet.toFixed(2),
                  paymentPending: parcel.paymentPending,
                }))}
              />
            ) : (
              <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-ink-700">
                Recording a supplier remittance needs <code>shipment.approve</code>.
              </p>
            )}
          </section>
        ))
      )}

      <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
        <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold">
          Recent supplier remittances
        </h2>
        {remittances.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-500">
            No supplier COD remittance has been recorded yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {remittances.map((remittance) => (
              <li key={remittance.id} className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink-900">
                    {remittance.remittanceNumber} · {remittance.supplier.name}
                  </p>
                  <p className="text-sm font-semibold text-brand-700">
                    ৳{formatMoney(remittance.netReceived)}
                  </p>
                </div>
                <p className="mt-1 text-xs text-ink-500">
                  {date.format(remittance.receivedAt)} ·{" "}
                  {remittance._count.items} parcel
                  {remittance._count.items === 1 ? "" : "s"} · COD ৳
                  {formatMoney(remittance.grossCod)} · cost ৳
                  {formatMoney(remittance.supplierCost)} · fee ৳
                  {formatMoney(remittance.courierFee)} ·{" "}
                  {remittance.destination === "CASH" ? "cash" : "bank"} ·{" "}
                  {remittance.actor?.fullName ?? "system"}
                  {remittance.journalEntryId ? (
                    <>
                      {" · "}
                      <Link
                        href={`/accounting/journals/${remittance.journalEntryId}`}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        Journal
                      </Link>
                    </>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

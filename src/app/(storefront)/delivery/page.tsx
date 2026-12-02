import type { Metadata } from "next";
import Link from "next/link";
import { SHOP_WHATSAPP_DISPLAY, SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "Delivery Policy",
  description:
    "Delivery areas, charges and times for bgd26 orders, cash on delivery, bKash and Nagad payment, and order tracking.",
  alternates: { canonical: "/delivery" },
};

export default function DeliveryPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Delivery Policy</h1>
        <p className="mt-2 text-sm text-ink-500">
          How delivery works when you order from bgd26 — areas, charges, times and payment.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Delivery areas and charges</h2>
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-ink-700">
                <th className="px-4 py-2 font-medium">Area</th>
                <th className="px-4 py-2 font-medium">Charge</th>
                <th className="px-4 py-2 font-medium">Estimated time</th>
              </tr>
            </thead>
            <tbody className="text-ink-600">
              <tr className="border-t border-slate-200">
                <td className="px-4 py-2">Dhaka City</td>
                <td className="px-4 py-2">৳60</td>
                <td className="px-4 py-2">1–2 days</td>
              </tr>
              <tr className="border-t border-slate-200">
                <td className="px-4 py-2">Outside Dhaka</td>
                <td className="px-4 py-2">৳120</td>
                <td className="px-4 py-2">2–4 days</td>
              </tr>
              <tr className="border-t border-slate-200">
                <td className="px-4 py-2">Feni Sadar pickup</td>
                <td className="px-4 py-2">Free</td>
                <td className="px-4 py-2">Same day</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-ink-500">
          <strong className="font-medium text-ink-700">Free delivery:</strong> delivery is free
          within Dhaka City on orders of ৳3,000 or more. The delivery charge for your area is shown
          at checkout and added to your order total.
        </p>
        <p className="text-sm text-ink-500">
          Delivery times are estimates from the day your order is confirmed. We will call you to
          confirm your order before dispatch. Please keep your phone switched on — if we cannot
          reach you, delivery may be delayed.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Cash on Delivery</h2>
        <p className="text-sm text-ink-500">Pay in cash when your order arrives.</p>
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
          <strong className="font-medium">Please check your goods when you receive them:</strong>{" "}
          open the parcel and check the product in front of the delivery person. If anything is
          damaged or wrong, inform the delivery person and message us on WhatsApp right away.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">bKash / Nagad</h2>
        <p className="text-sm text-ink-500">
          To pay by bKash or Nagad,{" "}
          <a
            href={SHOP_WHATSAPP_LINK}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand-700 hover:underline"
          >
            message us on WhatsApp ({SHOP_WHATSAPP_DISPLAY})
          </a>{" "}
          and we will share the payment number. Send the full amount (product price + delivery
          charge) and keep your Transaction ID — your order is confirmed after we verify the
          payment.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Tracking your order</h2>
        <p className="text-sm text-ink-500">
          You can check your order status anytime on our{" "}
          <Link href="/track" className="font-medium text-brand-700 hover:underline">
            Track Order
          </Link>{" "}
          page using your order number and mobile number. If you have any problem, message us on
          WhatsApp.
        </p>
      </section>
    </div>
  );
}

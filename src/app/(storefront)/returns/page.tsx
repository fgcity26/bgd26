import type { Metadata } from "next";
import { SHOP_WHATSAPP_DISPLAY, SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "Returns & Refund Policy",
  description:
    "How to return a bgd26 order within 7 days, and how refunds are paid within 3–5 working days.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Returns &amp; Refund Policy</h1>
        <p className="mt-2 text-sm text-ink-500">
          You can request a return within <strong className="font-medium text-ink-700">7 days of delivery</strong> if
          the product is damaged, defective or wrong, or different from what you ordered.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Check your goods on delivery</h2>
        <p className="text-sm text-ink-500">
          When your order arrives, please check the product in front of the delivery person. If
          anything is damaged or wrong, inform the delivery person and message us on WhatsApp right
          away — this makes your return or replacement fastest.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">How to request a return</h2>
        <p className="text-sm text-ink-500">
          Message us on{" "}
          <a
            href={SHOP_WHATSAPP_LINK}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand-700 hover:underline"
          >
            WhatsApp ({SHOP_WHATSAPP_DISPLAY})
          </a>{" "}
          with your order number, mobile number, and a photo or video of the problem.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Damaged, defective or wrong item</h2>
        <p className="text-sm text-ink-500">
          We will replace the item or refund you, including the delivery charge for the
          replacement. The item must be unused and in its original packaging.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Change of mind</h2>
        <p className="text-sm text-ink-500">
          Returns for change of mind are accepted only if the item is unused, unopened, and in its
          original packaging. The delivery charge is not refundable, and the return delivery cost
          is paid by the customer.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Refunds</h2>
        <p className="text-sm text-ink-500">
          Once we receive and check the returned item, we will refund you within{" "}
          <strong className="font-medium text-ink-700">3–5 working days</strong> — to your
          bKash/Nagad account for prepaid orders, or in cash / bKash for Cash on Delivery orders.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">What cannot be returned</h2>
        <p className="text-sm text-ink-500">
          Items damaged by misuse after delivery, and items without their original packaging,
          cannot be returned.
        </p>
      </section>
    </div>
  );
}

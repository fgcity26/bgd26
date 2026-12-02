import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you place an order with bgd26.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-ink-500">
          These terms apply when you place an order with bgd26.
        </p>
      </div>

      <section className="space-y-3">
        <ul className="list-disc space-y-2 pl-5 text-sm text-ink-500">
          <li>
            Prices on bgd26 include VAT. Prices and delivery charges may change without notice;
            the price shown at checkout is the price you pay.
          </li>
          <li>
            An order is confirmed only after we call you to verify it, or after we verify your
            bKash/Nagad payment.
          </li>
          <li>
            We may cancel an order if the product is out of stock, the delivery address cannot be
            served, or we cannot reach you to confirm the order. If you have already paid, we will
            refund the full amount.
          </li>
          <li>
            Product photos and descriptions are for reference. Colours may look slightly different
            on different screens.
          </li>
          <li>
            By placing an order, you agree to our{" "}
            <Link href="/delivery" className="font-medium text-brand-700 hover:underline">
              Delivery Policy
            </Link>{" "}
            and{" "}
            <Link href="/returns" className="font-medium text-brand-700 hover:underline">
              Returns &amp; Refund Policy
            </Link>
            .
          </li>
        </ul>
      </section>
    </div>
  );
}

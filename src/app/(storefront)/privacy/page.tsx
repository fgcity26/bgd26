import type { Metadata } from "next";
import { SHOP_WHATSAPP_DISPLAY, SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information bgd26 collects to deliver your order, and how it is used.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-sm text-ink-500">
          We collect only the information needed to deliver your order: your name, mobile number,
          delivery address, and order details. If you create an account, we also store your login
          details.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">How we use your information</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-ink-500">
          <li>We use your mobile number to confirm your order and send delivery updates.</li>
          <li>
            We do not sell or share your personal information with any third party, except the
            delivery service that delivers your order.
          </li>
          <li>
            Payment details: for bKash/Nagad orders we only store the Transaction ID you provide.
            We do not store your bKash/Nagad PIN or account password.
          </li>
          <li>
            If you contact us on WhatsApp, we will use that conversation only to help with your
            order.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink-900">Your choices</h2>
        <p className="text-sm text-ink-500">
          You can ask us to correct or delete your account information anytime — message us on{" "}
          <a
            href={SHOP_WHATSAPP_LINK}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand-700 hover:underline"
          >
            WhatsApp ({SHOP_WHATSAPP_DISPLAY})
          </a>
          .
        </p>
      </section>
    </div>
  );
}

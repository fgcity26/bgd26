import Link from "next/link";
import { CartBadge } from "@/components/storefront/cart-badge";
import {
  SHOP_ADDRESS,
  SHOP_FACEBOOK_LINK,
  SHOP_TELEGRAM_LINK,
  SHOP_WHATSAPP_DISPLAY,
  SHOP_WHATSAPP_LINK,
} from "@/lib/storefront/contact";
import { getCachedStorefrontBranding } from "@/lib/storefront/home-content";

/**
 * Public storefront shell. No session is read here, so the catalogue can be
 * cached; the only personalised element (the cart badge) asks an API route.
 *
 * The brand row is cached and tagged, so editing the logo in the console
 * refreshes every storefront page without a database read per request.
 */
export default async function StorefrontLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const brand = await getCachedStorefrontBranding();

  return (
    <div className="min-h-dvh bg-white">
      <div className="bg-brand-700 text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-4 py-1.5 text-center text-xs sm:px-6">
          <span>Cash on delivery available across Bangladesh</span>
          <span aria-hidden>·</span>
          <a
            href={SHOP_WHATSAPP_LINK}
            target="_blank"
            rel="noreferrer"
            className="font-medium underline-offset-2 hover:underline"
          >
            Order help on WhatsApp: {SHOP_WHATSAPP_DISPLAY}
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            {brand.logo ? (
              // Originals are served untouched; next/image would re-encode them.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={brand.logo.url}
                alt={brand.logo.alt || brand.logoText || "Shop logo"}
                width={brand.logo.width ?? 144}
                height={brand.logo.height ?? 36}
                className="h-9 w-auto max-w-36 object-contain"
              />
            ) : (
              <span
                aria-hidden
                className="grid size-9 place-items-center rounded-xl bg-brand-600 text-sm font-bold text-white"
              >
                {(brand.logoText.trim().slice(0, 1) || "b").toLowerCase()}
              </span>
            )}
            {brand.logoText ? (
              <span className="text-lg font-semibold tracking-tight">{brand.logoText}</span>
            ) : null}
          </Link>

          <nav className="order-3 flex w-full items-center gap-1 text-sm font-medium text-ink-700 sm:order-2 sm:w-auto">
            <Link
              href="/shop"
              className="rounded-lg px-3 py-2 transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              Shop
            </Link>
            <Link
              href="/track"
              className="rounded-lg px-3 py-2 transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              Track order
            </Link>
            <Link
              href="/account"
              className="rounded-lg px-3 py-2 transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              Account
            </Link>
          </nav>

          <div className="order-2 sm:order-3">
            <CartBadge />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-ink-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-medium text-ink-700">
              {brand.logoText ? `${brand.logoText} · ` : ""}বাংলাদেশের ব্যবসার এক ছাদের নিচে
            </p>
            <p className="mt-1 text-xs">
              Cash on delivery across Bangladesh. bKash and Nagad are verified before dispatch.
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <a
                href={SHOP_WHATSAPP_LINK}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-700 hover:underline"
              >
                WhatsApp: {SHOP_WHATSAPP_DISPLAY}
              </a>
              <span aria-hidden>·</span>
              <a
                href={SHOP_TELEGRAM_LINK}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-700 hover:underline"
              >
                Telegram
              </a>
              <span aria-hidden>·</span>
              <a
                href={SHOP_FACEBOOK_LINK}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-700 hover:underline"
              >
                Facebook
              </a>
              <span aria-hidden>·</span>
              <span>{SHOP_ADDRESS}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link href="/shop" className="hover:text-brand-700">
              Shop
            </Link>
            <Link href="/track" className="hover:text-brand-700">
              Track order
            </Link>
            <Link href="/account" className="hover:text-brand-700">
              Account
            </Link>
            <Link href="/delivery" className="hover:text-brand-700">
              Delivery Policy
            </Link>
            <Link href="/returns" className="hover:text-brand-700">
              Returns &amp; Refund
            </Link>
            <Link href="/privacy" className="hover:text-brand-700">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-brand-700">
              Terms
            </Link>
            {/*
             * Staff console entry point. The storefront is a separate shell from
             * the admin app, so without this link there is no way to reach
             * `/login` from the public site.
             */}
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              Staff sign in · স্টাফ লগইন
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

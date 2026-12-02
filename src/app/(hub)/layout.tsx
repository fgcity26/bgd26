import Link from "next/link";
import { DateStrip } from "@/components/storefront/date-strip";
import {
  FacebookIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/storefront/social-icons";
import {
  SHOP_ADDRESS,
  SHOP_FACEBOOK_LINK,
  SHOP_TELEGRAM_LINK,
  SHOP_WHATSAPP_LINK,
} from "@/lib/storefront/contact";

/**
 * Shell for the bgd26.com hub (front-door) page only. Deliberately clean —
 * no shop menu, no cart, no staff sign-in (owner's decision, 2026-12-03).
 * The shop itself keeps its full header and footer at shop.bgd26.com.
 */
export default function HubLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh bg-white">
      <DateStrip />
      <div className="bg-brand-700 text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-4 py-1.5 text-center text-xs sm:px-6">
          <span>Cash on delivery available across Bangladesh</span>
          <span className="flex items-center gap-2.5">
            <a href={SHOP_WHATSAPP_LINK} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp" className="transition-opacity hover:opacity-80">
              <WhatsAppIcon className="size-4" />
            </a>
            <a href={SHOP_TELEGRAM_LINK} target="_blank" rel="noreferrer" aria-label="Chat with us on Telegram" className="transition-opacity hover:opacity-80">
              <TelegramIcon className="size-4" />
            </a>
            <a href={SHOP_FACEBOOK_LINK} target="_blank" rel="noreferrer" aria-label="Visit our Facebook Page" className="transition-opacity hover:opacity-80">
              <FacebookIcon className="size-4" />
            </a>
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand-logo-round.webp"
              alt="bgd26 logo"
              width={44}
              height={44}
              className="size-11 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
            />
            <span className="text-lg font-semibold tracking-tight">bgd26</span>
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-ink-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-medium text-ink-700">bgd26 · Shop. Travel. Enjoy.</p>
            <p className="mt-1 text-xs">
              Cash on delivery across Bangladesh. bKash and Nagad are verified before dispatch.
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <a
                href={SHOP_WHATSAPP_LINK}
                target="_blank"
                rel="noreferrer"
                aria-label="Chat with us on WhatsApp"
                className="grid size-8 place-items-center rounded-full border border-slate-300 text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <WhatsAppIcon className="size-4" />
              </a>
              <a
                href={SHOP_TELEGRAM_LINK}
                target="_blank"
                rel="noreferrer"
                aria-label="Chat with us on Telegram"
                className="grid size-8 place-items-center rounded-full border border-slate-300 text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <TelegramIcon className="size-4" />
              </a>
              <a
                href={SHOP_FACEBOOK_LINK}
                target="_blank"
                rel="noreferrer"
                aria-label="Visit our Facebook Page"
                className="grid size-8 place-items-center rounded-full border border-slate-300 text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <FacebookIcon className="size-4" />
              </a>
              <span>{SHOP_ADDRESS}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a href="https://shop.bgd26.com" className="hover:text-brand-700">
              Shop
            </a>
            <a href="https://travel.bgd26.com" className="hover:text-brand-700">
              Travel
            </a>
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
          </div>
        </div>
      </footer>
    </div>
  );
}

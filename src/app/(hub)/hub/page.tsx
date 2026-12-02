import type { Metadata } from "next";
import {
  FacebookIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "@/components/storefront/social-icons";
import {
  SHOP_FACEBOOK_LINK,
  SHOP_TELEGRAM_LINK,
  SHOP_WHATSAPP_LINK,
} from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "bgd26 — Shop. Travel. Enjoy.",
  description:
    "BGD26 is one brand for shopping and travel: gadgets, gifts and home essentials with cash on delivery, plus holiday packages, Hajj & Umrah, visas and hotels from our Feni travel desk.",
  alternates: { canonical: "https://bgd26.com/" },
};

const SHOP_URL = "https://shop.bgd26.com";
const TRAVEL_URL = "https://travel.bgd26.com";

const shopPicks = [
  {
    name: "Wedding Gift Hamper",
    price: "৳5,450",
    was: "৳6,500",
    image: "/media/gallery/2026/11/4f58f235-b80d-4893-ae52-cb47203344cf.jpg",
    href: `${SHOP_URL}/product/wedding-gift-hamper`,
  },
  {
    name: "Wireless Earbuds Pro",
    price: "৳2,450",
    was: "৳3,200",
    image: "/media/gallery/2026/11/588150cb-21e6-45b1-bfab-993c172c9f41.jpg",
    href: `${SHOP_URL}/product/wireless-earbuds-pro`,
  },
  {
    name: "Minimal Oak Wall Clock",
    price: "৳2,190",
    was: "৳2,600",
    image: "/media/gallery/2026/11/9b630b62-d8ce-4094-9ddf-89858aa825a6.jpg",
    href: `${SHOP_URL}/product/minimal-oak-wall-clock`,
  },
  {
    name: "Personalised Acrylic LED Photo Lamp",
    price: "৳2,890",
    was: "৳3,400",
    image: "/media/gallery/2026/11/21fb02d5-e3f5-4958-b819-1a2d58cd0bad.jpg",
    href: `${SHOP_URL}/product/acrylic-led-photo-lamp`,
  },
];

const travelPicks = [
  {
    name: "Bali Temples & Sunset Coast",
    detail: "Holiday package · from ৳37,900",
    image: `${TRAVEL_URL}/media/gallery/bali-sanur-beach.jpg`,
    href: `${TRAVEL_URL}/tours/bali-temples-sunset-coast`,
  },
  {
    name: "North Malé Atoll Resort Break",
    detail: "Maldives resort holiday",
    image: `${TRAVEL_URL}/media/hero-maldives-bungalows.jpg`,
    href: `${TRAVEL_URL}/tours/north-mal-atoll-resort-break`,
  },
  {
    name: "Lauterbrunnen & Grindelwald Valley Walks",
    detail: "Switzerland holiday",
    image: `${TRAVEL_URL}/media/gallery/switzerland-matterhorn.jpg`,
    href: `${TRAVEL_URL}/tours/lauterbrunnen-grindelwald-valley-walks`,
  },
  {
    name: "Dubai Future & Marina City Break",
    detail: "Dubai city holiday",
    image: `${TRAVEL_URL}/media/gallery/dubai-skyline.jpg`,
    href: `${TRAVEL_URL}/tours/dubai-future-marina-city-break`,
  },
];

export default function HubPage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="rounded-3xl bg-[#07331f] px-5 py-10 text-center text-white sm:px-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand-logo-round.webp"
          alt="bgd26 logo"
          width={96}
          height={96}
          className="mx-auto size-24 rounded-full object-cover ring-2 ring-white/30"
        />
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
          Shop. Travel. Enjoy.
        </h1>
        <p lang="bn" className="mt-2 text-base text-emerald-100">
          কিনুন, ঘুরুন, উপভোগ করুন
        </p>
        <p className="mx-auto mt-3 max-w-xl text-sm text-emerald-50/90">
          One brand for your shopping and your journeys — gadgets, gifts and home essentials with
          cash on delivery, and a Feni travel desk for holidays, Hajj &amp; Umrah, visas and
          hotels.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={SHOP_URL}
            className="w-full max-w-xs rounded-xl bg-white px-5 py-2.5 text-center text-sm font-semibold text-[#07331f] transition-colors hover:bg-emerald-50 sm:w-72 sm:max-w-none"
          >
            <span className="block leading-tight">Shopping</span>
            <span lang="bn" className="block text-xs font-medium leading-tight opacity-80">
              কেনাকাটা
            </span>
          </a>
          <a
            href={TRAVEL_URL}
            className="w-full max-w-xs rounded-xl bg-red-600 px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-red-700 sm:w-72 sm:max-w-none"
          >
            <span className="block leading-tight">Traveling</span>
            <span lang="bn" className="block text-xs font-medium leading-tight opacity-80">
              ভ্রমণ
            </span>
          </a>
        </div>
      </section>

      {/* Two big choices */}
      <section className="grid gap-4 sm:grid-cols-2">
        <a
          href={SHOP_URL}
          className="group overflow-hidden rounded-3xl border border-slate-200 transition hover:border-brand-300 hover:shadow-md"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/gallery/2026/11/4f58f235-b80d-4893-ae52-cb47203344cf.jpg"
            alt="Shopping at bgd26"
            className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="p-5">
            <h2 className="text-xl font-semibold tracking-tight">Shop</h2>
            <p className="mt-1 text-sm text-ink-500">
              Gadgets, custom gifts and home essentials — cash on delivery across Bangladesh,
              bKash &amp; Nagad accepted.
            </p>
            <span className="mt-3 inline-block text-sm font-medium text-brand-700 group-hover:underline">
              Go to shop.bgd26.com →
            </span>
          </div>
        </a>
        <a
          href={TRAVEL_URL}
          className="group overflow-hidden rounded-3xl border border-slate-200 transition hover:border-brand-300 hover:shadow-md"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${TRAVEL_URL}/media/hero-maldives-bungalows.jpg`}
            alt="Travel with BGD26 Tours & Travels"
            className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="p-5">
            <h2 className="text-xl font-semibold tracking-tight">Travel</h2>
            <p className="mt-1 text-sm text-ink-500">
              Holiday packages, flights, hotels, visas and Hajj &amp; Umrah — planned by our Feni
              desk, prices in taka, book with 30% advance.
            </p>
            <span className="mt-3 inline-block text-sm font-medium text-brand-700 group-hover:underline">
              Go to travel.bgd26.com →
            </span>
          </div>
        </a>
      </section>

      {/* Shop showcase */}
      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">Hot sell at the shop</h2>
          <a href={SHOP_URL} className="text-sm font-medium text-brand-700 hover:underline">
            Shop all →
          </a>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {shopPicks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group overflow-hidden rounded-2xl border border-slate-200 transition hover:border-brand-300 hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.name}
                className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-3">
                <p className="text-sm font-medium text-ink-900">{item.name}</p>
                <p className="mt-1 text-sm">
                  <span className="font-semibold text-brand-700">{item.price}</span>{" "}
                  <span className="text-xs text-ink-400 line-through">{item.was}</span>
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Travel showcase */}
      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">Popular journeys</h2>
          <a href={TRAVEL_URL} className="text-sm font-medium text-brand-700 hover:underline">
            All packages →
          </a>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {travelPicks.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="group overflow-hidden rounded-2xl border border-slate-200 transition hover:border-brand-300 hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.name}
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-3">
                <p className="text-sm font-medium text-ink-900">{item.name}</p>
                <p className="mt-1 text-xs text-ink-500">{item.detail}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Contact band */}
      <section className="rounded-2xl bg-brand-50 px-5 py-6 text-center ring-1 ring-brand-100">
        <h2 className="text-lg font-semibold tracking-tight">Talk to us</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-ink-500">
          Questions about an order or a journey? Message us anytime — Feni, Bangladesh.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <a
            href={SHOP_WHATSAPP_LINK}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="grid size-11 place-items-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700"
          >
            <WhatsAppIcon className="size-5" />
          </a>
          <a
            href={SHOP_TELEGRAM_LINK}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with us on Telegram"
            className="grid size-11 place-items-center rounded-full border border-brand-300 bg-white text-brand-700 transition-colors hover:bg-brand-50"
          >
            <TelegramIcon className="size-5" />
          </a>
          <a
            href={SHOP_FACEBOOK_LINK}
            target="_blank"
            rel="noreferrer"
            aria-label="Visit our Facebook Page"
            className="grid size-11 place-items-center rounded-full border border-brand-300 bg-white text-brand-700 transition-colors hover:bg-brand-50"
          >
            <FacebookIcon className="size-5" />
          </a>
        </div>
      </section>
    </div>
  );
}

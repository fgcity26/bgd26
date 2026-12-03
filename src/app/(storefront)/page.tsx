import type { Metadata } from "next";
import Link from "next/link";
import { HomeBanners } from "@/components/storefront/home-banners";
import { ProductCard } from "@/components/storefront/product-card";
import { getStorefrontHome } from "@/lib/storefront/catalog";
import { buildCarouselSlides, getActiveBanners } from "@/lib/storefront/banners";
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
import { getHomeContent } from "@/lib/storefront/home-content";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "bgd26 — Shop online, pay cash on delivery",
  description:
    "Shop gadgets, custom gifts, home essentials and more. Cash on delivery across Bangladesh, with bKash and Nagad verification.",
  alternates: { canonical: "/" },
};

export default async function StorefrontHome() {
  const [{ categories, hotSell, featured, latest }, content, banners] = await Promise.all([
    getStorefrontHome(),
    getHomeContent(),
    getActiveBanners(),
  ]);
  const highlighted = featured.length > 0 ? featured : latest;
  const highlightedIds = new Set(highlighted.map((product) => product.id));
  const newArrivals = latest.filter((product) => !highlightedIds.has(product.id));
  const slides = buildCarouselSlides(content, banners, content.heroImage);

  return (
    <div className="space-y-10">
      {/* The hero sits first: one fifth of the viewport, then the catalogue.
          Up to six banner slides rotate here; the copy of slide one and the
          extra banners are edited at /storefront. */}
      {/* The trust chips that used to sit under the hero now render at the
          bottom of the page (owner's request, 2026-12-03), so the hero is
          followed straight by the categories. */}
      <HomeBanners slides={slides} bullets={[]} />

      {categories.length > 0 ? (
        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight">Shop by category</h2>
            <Link href="/shop" className="text-sm font-medium text-brand-700 hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="rounded-2xl border border-slate-200 p-3 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 hover:shadow-md"
              >
                <p className="text-sm font-medium text-ink-900">{category.name}</p>
                <p lang="bn" className="mt-0.5 text-xs text-ink-500">
                  {category.nameBn}
                </p>
                <p className="mt-2 text-xs text-ink-500">{category.productCount} items</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {hotSell.length > 0 ? (
        <section>
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight">Hot sell</h2>
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                Popular now
              </span>
            </div>
            <Link href="/shop" className="text-sm font-medium text-brand-700 hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {hotSell.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">
            {featured.length > 0 ? "Featured" : "New arrivals"}
          </h2>
          <Link href="/shop" className="text-sm font-medium text-brand-700 hover:underline">
            See everything
          </Link>
        </div>
        {highlighted.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-ink-500">
            Products are being added. Please check back soon.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {highlighted.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {newArrivals.length > 0 && featured.length > 0 ? (
        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight">New arrivals</h2>
            <Link href="/shop?sort=newest" className="text-sm font-medium text-brand-700 hover:underline">
              More new items
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl bg-brand-50 px-5 py-6 text-center ring-1 ring-brand-100">
        <h2 className="text-lg font-semibold tracking-tight">Need help ordering?</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-ink-500">
          Message us on WhatsApp or Telegram — we will confirm your order, show you the final look
          for custom items, and help with delivery.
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

      {content.bullets.length > 0 ? (
        <ul className="flex flex-wrap gap-2 text-xs text-ink-600">
          {content.bullets.map((bullet) => (
            <li key={bullet} className="rounded-full bg-slate-100 px-3 py-1.5">
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
      <section aria-label="Why shop with us" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 p-3">
          <p className="text-sm font-medium text-ink-900">Cash on Delivery</p>
          <p className="mt-0.5 text-xs text-ink-500">Pay when your order arrives at your door.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-3">
          <p className="text-sm font-medium text-ink-900">Delivery across Bangladesh</p>
          <p className="mt-0.5 text-xs text-ink-500">Dhaka City ৳60 · Dhaka Suburb ৳90 · nationwide by area.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-3">
          <p className="text-sm font-medium text-ink-900">bKash &amp; Nagad</p>
          <p className="mt-0.5 text-xs text-ink-500">Mobile payments are verified before dispatch.</p>
        </div>
        <a
          href={SHOP_WHATSAPP_LINK}
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-slate-200 p-3 transition-colors hover:border-brand-300 hover:bg-brand-50"
        >
          <p className="text-sm font-medium text-ink-900">WhatsApp support</p>
          <p className="mt-0.5 text-xs text-ink-500">Tap to chat with us.</p>
        </a>
      </section>
    </div>
  );
}

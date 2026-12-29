import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BookingForm, { StickyBookBar } from "./booking-form";
import { PANEL_SIZES, taka } from "./sizes";
import { SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "LED Matrix Panel — STOCK LIMITED, Order Now",
  description:
    "Programmable LED Matrix Panel for shop advertising — change offers and messages anytime from a mobile app. 5 sizes available with 20% discount, from ৳2,000. STOCK LIMITED — order now, cash on delivery.",
  alternates: { canonical: "/led-matrix-panel" },
};

const FEATURES = [
  { title: "মোবাইল অ্যাপে লেখা বদলান", body: "দোকানে বসেই ফোন থেকে যেকোনো সময় নতুন অফার, দাম বা বার্তা ডিসপ্লেতে তুলুন।", tint: "bg-emerald-50 ring-emerald-200", dot: "bg-emerald-500" },
  { title: "Animation ও Lighting Effect", body: "চলমান লেখা আর আকর্ষণীয় অ্যানিমেশনে পথচারীর চোখ আটকাবে আপনার দোকানেই।", tint: "bg-fuchsia-50 ring-fuchsia-200", dot: "bg-fuchsia-500" },
  { title: "নিজের পছন্দমতো Text", body: "SALE, DISCOUNT, NEW ARRIVAL, SPECIAL OFFER — প্রতিদিন নতুন মেসেজ সাজান নিজের মতো করে।", tint: "bg-sky-50 ring-sky-200", dot: "bg-sky-500" },
  { title: "৫টি ভিন্ন সাইজ", body: "ছোট কাউন্টার থেকে বড় শোরুম — দোকানের জায়গা অনুযায়ী সাইজ বেছে নিন।", tint: "bg-amber-50 ring-amber-200", dot: "bg-amber-500" },
  { title: "Remote Control সঙ্গে", body: "অ্যাপ ছাড়াও রিমোট দিয়ে দূর থেকে ডিসপ্লে বদলানো যায়।", tint: "bg-violet-50 ring-violet-200", dot: "bg-violet-500" },
  { title: "Digital Watch — Clock ও Date", body: "শুধু বিজ্ঞাপন নয় — Digital Watch হিসেবেও ব্যবহার করুন। Clock মোডে সময় আর Date মোডে তারিখ ও বার জ্বলজ্বল করে দেখাবে দোকান, অফিস বা বাসায়।", tint: "bg-cyan-50 ring-cyan-200", dot: "bg-cyan-500" },
  { title: "Flexible ও USB Power", body: "বাঁকানো যায় এমন পাতলা প্যানেল, চলে USB পাওয়ারে — লাগানো সহজ, ঝামেলা নেই।", tint: "bg-rose-50 ring-rose-200", dot: "bg-rose-500" },
];

const TRUST = ["ক্যাশ অন ডেলিভারি", "ডেলিভারির সময় পণ্য চেক করে নিন", "সারা দেশে ডেলিভারি", "ফেনী সদরে ফ্রি পিকআপ"];

const TICKER = ["SALE", "WELCOME", "NEW ARRIVAL", "DISCOUNT", "SPECIAL OFFER", "OPEN", "EID COLLECTION", "BEST PRICE"];
const TICKER_COLORS = ["text-emerald-400", "text-sky-400", "text-fuchsia-400", "text-amber-300", "text-rose-400", "text-lime-300", "text-cyan-300", "text-orange-300"];

const FAQS = [
  {
    q: "স্টক আছে কি?",
    a: "হ্যাঁ, STOCK LIMITED — স্টক সীমিত। এখনই অর্ডার করুন — ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দিন।",
  },
  {
    q: "অর্ডার করতে কি অগ্রিম টাকা লাগবে?",
    a: "না। অর্ডার করতে অগ্রিম টাকা লাগবে না। পণ্য হাতে পেয়ে ক্যাশ অন ডেলিভারিতে মূল্য পরিশোধ করবেন।",
  },
  {
    q: "ডেলিভারি চার্জ কত?",
    a: "ঢাকা সিটিতে ৳60, ঢাকার বাইরে ৳120, আর ফেনী সদরে পিকআপ সম্পূর্ণ ফ্রি। ঢাকা সিটিতে ৳3,000+ অর্ডারে ডেলিভারি ফ্রি।",
  },
  {
    q: "প্যানেলে কি বাংলা লেখা দেখানো যাবে?",
    a: "অ্যাপ থেকে নিজের পছন্দমতো text, emoji আর animation দেওয়া যায়। কোনো কিছু নিয়ে সন্দেহ থাকলে অর্ডারের সময় WhatsApp-এ জিজ্ঞেস করে নিন।",
  },
  {
    q: "পণ্যে সমস্যা থাকলে কী হবে?",
    a: "ডেলিভারির সময় ডেলিভারি ম্যানের সামনেই পণ্য চেক করে নিন। সমস্যা থাকলে তখনই জানান — আমাদের রিটার্ন নীতি অনুযায়ী ব্যবস্থা নেওয়া হবে।",
  },
];

export default function LedMatrixPanelLanding() {
  return (
    <div className="min-h-dvh bg-white pb-16 sm:pb-0">
      <style>{`
        @keyframes ledscroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .led-marquee { animation: ledscroll 22s linear infinite; }
      `}</style>

      {/* Announcement bar */}
      <div className="bg-brand-700 px-4 py-1.5 text-center text-xs text-white">
        🎉 Good News! Good News! Good News! · 5 Sizes Available · 20% Discount · STOCK LIMITED · Order Now — BGD26
      </div>

      {/* Minimal header: logo + call only */}
      <header className="border-b border-slate-100">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="https://bgd26.com" className="flex items-center gap-2.5">
            <Image src="/brand-logo-round.webp" alt="bgd26" width={40} height={40} className="size-10 rounded-full" />
            <span className="leading-tight">
              <span className="block text-sm font-bold text-ink-900">shop.bgd26.com</span>
              <span className="block text-[11px] font-medium tracking-wide text-ink-500">FENI · BANGLADESH</span>
            </span>
          </a>
          <a href="tel:+8801859180732" className="inline-flex min-h-10 items-center rounded-full bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">
            কল করুন
          </a>
        </div>
      </header>

      {/* Hero — dark, like the panel itself */}
      <section className="relative overflow-hidden bg-slate-950">
        <div aria-hidden className="pointer-events-none absolute -left-24 top-0 size-72 rounded-full bg-emerald-500/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 size-72 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-14">
          <div className="text-center lg:text-left">
            <p className="text-3xl font-extrabold tracking-tight text-amber-300 sm:text-4xl">
              🎉 Good News! Good News! Good News!
            </p>
            <p className="mt-4 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-amber-300/40">
              5 Sizes Available · 20% Discount · STOCK LIMITED
            </p>
            <h1 className="mt-4 bg-gradient-to-r from-emerald-300 via-sky-300 to-fuchsia-300 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
              LED Matrix Panel
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              দোকানের সামনেই জ্বলজ্বল করবে আপনার অফার আর ব্র্যান্ডের বার্তা — একটাই ডিসপ্লে,
              প্রতিদিন নতুন প্রচারণা। মোবাইল অ্যাপ দিয়ে লেখা বদলান যেকোনো সময়।
            </p>
            <p className="mt-5 text-2xl font-extrabold text-white">
              <span className="mr-2 text-base font-medium text-slate-400 line-through">{taka(PANEL_SIZES[0].originalPrice)}</span>
              {taka(PANEL_SIZES[0].price)} <span className="text-sm font-medium text-amber-300">থেকে শুরু · 20% Discount · ৫টি সাইজ</span>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a href="#book" className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-7 text-base font-bold text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-400">
                Order Now — এখনই অর্ডার করুন
              </a>
              <a href={SHOP_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full px-7 text-base font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
                WhatsApp-এ জিজ্ঞেস করুন
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
              {TRUST.map((t) => (
                <li key={t} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/15">✓ {t}</li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute inset-6 rounded-full bg-sky-500/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl ring-1 ring-white/20">
              <Image src="/led-matrix-panel.jpg" alt="Flexible LED Matrix Panel showing colourful scrolling text, with its mobile app and remote control" width={1200} height={1200} className="h-auto w-full object-cover" priority />
            </div>
          </div>
        </div>
        {/* LED ticker — like the panel's own scrolling text */}
        <div className="relative border-t border-white/10 bg-black/60 py-2.5">
          <div className="flex overflow-hidden">
            <div className="led-marquee flex shrink-0 items-center gap-8 whitespace-nowrap pr-8 font-mono text-sm font-bold tracking-widest">
              {[...TICKER, ...TICKER].map((w, i) => (
                <span key={i} className={TICKER_COLORS[i % TICKER_COLORS.length]}>✦ {w}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6">
        {/* Ad video */}
        <section className="overflow-hidden rounded-3xl bg-slate-950 text-center ring-1 ring-slate-800">
          <div className="px-5 pt-6">
            <h2 className="text-2xl font-extrabold text-white">5 Sizes Available</h2>
            <p className="mt-1 text-base font-bold text-amber-300">20% Discount — Order Now</p>
            <p className="mt-1 text-sm text-slate-300">BGD26 · shop.bgd26.com</p>
          </div>
          <video
            src="/bgd26-led-ad.mp4"
            poster="/led-matrix-panel.jpg"
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="mt-5 aspect-video w-full bg-black object-cover"
          />
          <div className="px-5 py-5">
            <a href="#book" className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-8 text-base font-bold text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-400">
              Order Now — BGD26
            </a>
          </div>
        </section>

        {/* Real shop use — digital watch */}
        <section className="overflow-hidden rounded-3xl bg-slate-950 text-center ring-1 ring-slate-800">
          <div className="px-5 pt-6">
            <h2 className="text-2xl font-extrabold text-white">দোকানে আসল ব্যবহার দেখুন</h2>
            <p className="mt-1 text-base font-bold text-amber-300">Digital Watch হিসেবেও ব্যবহার করা যায় — Clock ও Date</p>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-300">ভিডিওতে দেখুন: দোকানের উপরে চলমান রঙিন লেখায় প্রচারণা, আর ভেতরে প্যানেলে Digital Watch-এর মতো সময়, তারিখ ও বার। একই প্যানেল — বিজ্ঞাপনও, ঘড়িও।</p>
          </div>
          <video
            src="/bgd26-led-digital-watch.mp4"
            poster="/bgd26-led-digital-watch-poster.jpg"
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="mt-5 aspect-video w-full bg-black object-cover"
          />
          <div className="flex flex-wrap justify-center gap-2 px-5 py-5">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/15">✓ চলমান বিজ্ঞাপন</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/15">✓ Digital Watch — সময়</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/15">✓ Date ও বার</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/15">✓ মোবাইল অ্যাপে বদলান</span>
          </div>
        </section>

        {/* Stock notice */}
        <section className="rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-6 text-center ring-1 ring-amber-200 sm:px-8">
          <h2 className="text-xl font-bold text-amber-900">STOCK LIMITED — স্টক সীমিত, এখনই অর্ডার করুন</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-amber-900">
            Stock limited. ৫টি সাইজেই 20% discount চলছে — এখনই অর্ডার করুন, ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দিন।
          </p>
        </section>

        {/* Features */}
        <section>
          <h2 className="text-center text-xl font-bold text-ink-900">যা যা পাচ্ছেন এই প্যানেলে</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className={"rounded-2xl p-4 ring-1 " + f.tint}>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <span className={"flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white " + f.dot}>✓</span>
                  {f.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-600">{f.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-ink-500">
            মানানসই: কাপড়ের দোকান · কসমেটিকস শপ · মোবাইল শপ · রেস্টুরেন্ট · শোরুম · সুপারশপ
          </p>
        </section>

        {/* What's in the box */}
        <section className="grid items-center gap-6 rounded-3xl bg-slate-50 px-5 py-6 ring-1 ring-slate-200 sm:px-8 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
            <Image src="/led-matrix-panel-box.webp" alt="LED Matrix Panel in its box with remote control, USB cable and mobile app" width={1200} height={1200} className="h-auto w-full object-cover" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-ink-900">বাক্সে যা যা থাকছে</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
              <li className="flex gap-2"><span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">✓</span> Flexible LED Matrix Panel — বাঁকানো যায়, যেকোনো সমতল জায়গায় লাগানো যায়</li>
              <li className="flex gap-2"><span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">✓</span> Remote Control — দূর থেকে ডিসপ্লে বদলানোর জন্য</li>
              <li className="flex gap-2"><span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">✓</span> USB Power Cable — পাওয়ার ব্যাংক বা অ্যাডাপ্টারেই চলবে</li>
              <li className="flex gap-2"><span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">✓</span> Mobile App Control — Text, Gallery, DIY Animation, Clock ও Date মোড</li>
            </ul>
          </div>
        </section>

        {/* Sizes */}
        <section>
          <h2 className="text-center text-xl font-bold text-ink-900">5 Sizes Available — সব সাইজ ও দাম</h2>
          <p className="mt-2 text-center text-sm text-ink-500">প্রতিটি সাইজে 20% Discount — Original Price থেকে Discount Amount বাদ দিয়ে Discount Price দেওয়া হলো।</p>
          <div className="mx-auto mt-5 max-w-2xl overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="bg-brand-700 text-left text-white">
                  <th className="px-3 py-2.5 font-semibold sm:px-4">Size</th>
                  <th className="px-3 py-2.5 font-semibold sm:px-4">Original Price</th>
                  <th className="px-3 py-2.5 font-semibold sm:px-4">Discount</th>
                  <th className="px-3 py-2.5 font-semibold sm:px-4">Price</th>
                </tr>
              </thead>
              <tbody className="text-ink-600">
                {PANEL_SIZES.map((s, i) => (
                  <tr key={s.size} className={"border-t border-slate-200 " + (i % 2 === 1 ? "bg-slate-50" : "bg-white")}>
                    <td className="px-3 py-2.5 font-semibold text-ink-900 sm:px-4">{s.size} × {s.width}</td>
                    <td className="px-3 py-2.5 line-through sm:px-4">{taka(s.originalPrice)}</td>
                    <td className="px-3 py-2.5 font-semibold text-rose-600 sm:px-4">-20% ({taka(s.discount)})</td>
                    <td className="px-3 py-2.5 font-bold text-brand-700 sm:px-4">{taka(s.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Booking form */}
        <section id="book" className="mx-auto max-w-2xl scroll-mt-6 rounded-3xl bg-white px-5 py-6 shadow-xl ring-2 ring-brand-600 sm:px-8">
          <h2 className="text-center text-xl font-bold text-ink-900">এখনই অর্ডার করুন</h2>
          <p className="mt-1 text-center text-sm text-ink-500">ফর্মটি পূরণ করুন — স্টক সীমিত, অগ্রিম টাকা লাগবে না।</p>
          <div className="mt-5">
            <BookingForm />
          </div>
          <ol className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm text-ink-600">
            <li><strong className="font-semibold text-ink-900">১. অর্ডার করুন —</strong> ফর্ম পূরণ করে WhatsApp-এ পাঠালেই অর্ডার নোট হয়ে যাবে।</li>
            <li><strong className="font-semibold text-ink-900">২. কনফার্ম কল —</strong> আমরা ফোন করে অর্ডার কনফার্ম করব।</li>
            <li><strong className="font-semibold text-ink-900">৩. ক্যাশ অন ডেলিভারি —</strong> পণ্য হাতে পেয়ে টাকা দিন, ডেলিভারির সময় চেক করে নিন।</li>
          </ol>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl">
          <h2 className="text-center text-xl font-bold text-ink-900">সাধারণ জিজ্ঞাসা</h2>
          <div className="mt-5 space-y-3">
            {FAQS.map((f) => (
              <div key={f.q} className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-ink-900">{f.q}</h3>
                <p className="mt-1 text-sm text-ink-500">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-800 via-brand-700 to-teal-600 px-5 py-8 text-center text-white sm:px-8">
          <h2 className="text-2xl font-bold">STOCK LIMITED — এখনই অর্ডার করুন</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/85">কল করুন অথবা ফর্মে অর্ডার করুন। 20% discount-এ এখনই অর্ডার করুন।</p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#book" className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 text-base font-bold text-brand-800 shadow-lg sm:w-auto">Order Now — এখনই অর্ডার করুন</a>
            <a href="tel:+8801859180732" className="inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-base font-semibold text-white ring-1 ring-white/70 hover:bg-white/10 sm:w-auto">কল করুন</a>
          </div>
        </section>
      </main>

      {/* Minimal footer */}
      <footer className="border-t border-slate-100">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 py-6 text-center text-xs text-ink-500 sm:px-6">
          <p className="font-semibold text-ink-700">shop.bgd26.com · Feni, Bangladesh</p>
          <p>
            <Link href="/shop" className="underline">সব পণ্য দেখুন</Link>
            {" · "}
            <Link href="/delivery" className="underline">Delivery Policy</Link>
            {" · "}
            <Link href="/returns" className="underline">Returns</Link>
          </p>
          <p>Shop. Travel. Enjoy.</p>
        </div>
      </footer>

      <StickyBookBar />
    </div>
  );
}

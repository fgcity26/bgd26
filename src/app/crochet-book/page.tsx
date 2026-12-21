import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import OrderForm, { StickyOrderBar } from "./order-form";
import { SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "ক্রোশে প্র্যাকটিস বই (বাংলা PDF) — প্রথম ১০০ জনের জন্য মাত্র ৳৯৯",
  description:
    "বাংলায় ক্রোশে শেখার সম্পূর্ণ হ্যান্ডবুক: ১২টি স্টিচ লেসন, ছবিসহ ৩৪টি প্রজেক্ট, Level 1–4 লার্নিং পাথ আর বিক্রির গাইড। ৫৬ পৃষ্ঠার PDF, মোবাইলেই পড়া যায়। মূল্য ৳১,০০০ — প্রথম ১০০ জনের জন্য মাত্র ৳৯৯।",
  alternates: { canonical: "/crochet-book" },
};

const INSIDE = [
  { title: "১২টি স্টিচ লেসন", body: "স্লিপ নট, চেইন থেকে শুরু করে সব মূল স্টিচ — ছবিসহ ধাপে ধাপে, প্র্যাকটিস অনুশীলনী ও সাধারণ ভুলের সমাধানসহ।", tint: "bg-rose-50 ring-rose-200", dot: "bg-rose-500" },
  { title: "ছবিসহ ৩৪টি প্রজেক্ট", body: "ব্যাগ, স্লিপার, ফুল, টুপি, বেবি জুতা, টেডি বিয়ার, ব্ল্যাংকেটসহ আরও অনেক — প্রতিটির ছবি, উপকরণ ও বানানোর ধাপ।", tint: "bg-amber-50 ring-amber-200", dot: "bg-amber-500" },
  { title: "Level 1–4 লার্নিং পাথ", body: "কোন সপ্তাহে কী শিখবেন — একদম শুরু থেকে আত্মবিশ্বাসী হওয়া পর্যন্ত সাজানো রোডম্যাপ ও প্র্যাকটিস প্ল্যান।", tint: "bg-sky-50 ring-sky-200", dot: "bg-sky-500" },
  { title: "বিক্রির সম্পূর্ণ গাইড", body: "দাম নির্ধারণের হিসাব, মোবাইলে ভালো ছবি তোলা, Facebook/WhatsApp-এ অর্ডার নেওয়া — ঘরে বসে আয়ের পথ।", tint: "bg-emerald-50 ring-emerald-200", dot: "bg-emerald-500" },
  { title: "প্র্যাকটিস পেজ ও ট্র্যাকার", body: "স্টিচ স্যাম্পলার, রো কাউন্টার আর প্র্যাকটিস লগ — নিজের অগ্রগতি নিজেই দেখতে পারবেন।", tint: "bg-violet-50 ring-violet-200", dot: "bg-violet-500" },
  { title: "সার্টিফিকেট পেজ", body: "শেষে অর্জনের চেকলিস্টসহ সার্টিফিকেট পেজ — শেখা শেষ হলে নিজের নাম লিখে রাখুন।", tint: "bg-fuchsia-50 ring-fuchsia-200", dot: "bg-fuchsia-500" },
];

const GALLERY = [
  { src: "/crochet-tote-bag.jpg", name: "টোট ব্যাগ", alt: "হাতে বোনা ক্রোশে টোট ব্যাগ" },
  { src: "/crochet-slippers.jpg", name: "স্লিপার", alt: "হাতে বোনা ক্রোশে স্লিপার জোড়া" },
  { src: "/crochet-flower.jpg", name: "ফুল", alt: "হাতে বোনা ক্রোশে ফুল" },
  { src: "/crochet-baby-booties.jpg", name: "বেবি জুতা", alt: "হাতে বোনা ক্রোশে বেবি জুতা" },
  { src: "/crochet-sun-hat.jpg", name: "সান হ্যাট", alt: "হাতে বোনা ক্রোশে সান হ্যাট" },
  { src: "/crochet-teddy.jpg", name: "টেডি বিয়ার", alt: "হাতে বোনা ক্রোশে টেডি বিয়ার" },
];

const FAQS = [
  {
    q: "বইটি কীভাবে পাব?",
    a: "এটি একটি PDF বই। bKash Payment করে WhatsApp-এ মেসেজ পাঠালেই PDFটি আপনার WhatsApp-এ পাঠিয়ে দেওয়া হবে।",
  },
  {
    q: "মোবাইলে পড়া যাবে কি?",
    a: "হ্যাঁ। ৫৬ পৃষ্ঠার A4 PDF — মোবাইল, ট্যাব বা কম্পিউটার সবখানেই পড়া যায়, চাইলে প্রিন্টও করা যায়।",
  },
  {
    q: "English জানা লাগবে কি?",
    a: "না। পুরো বই সহজ বাংলায় লেখা। শুধু স্টিচের নাম ও সংক্ষেপ (ch, sc, dc) English-এ রাখা হয়েছে, কারণ ক্রোশের জগতে ওভাবেই চলে — প্রতিটির বাংলা ব্যাখ্যা দেওয়া আছে।",
  },
  {
    q: "আমি একদম নতুন, পারব কি?",
    a: "এই বই একদম শূন্য থেকে শুরু করার জন্যই — স্লিপ নট আর চেইন থেকে ধাপে ধাপে এগিয়ে যাওয়া। সব বয়সের জন্য উপযোগী।",
  },
  {
    q: "পেমেন্ট কীভাবে করব?",
    a: "bKash Payment করুন ৳৯৯ এই নম্বরে: 01849420000। তারপর নিচের ফর্মে অর্ডার পাঠান অথবা সরাসরি WhatsApp-এ স্ক্রিনশট পাঠান।",
  },
  {
    q: "অফার শেষ হলে দাম কত হবে?",
    a: "বইটির মূল দাম ৳১,০০০। প্রথম ১০০ জন ক্রেতার জন্য অফার মূল্য মাত্র ৳৯৯ — অফার শেষ হলে মূল দামেই বিক্রি হবে।",
  },
];

export default function CrochetBookLanding() {
  return (
    <div className="min-h-dvh bg-white pb-20 sm:pb-0">
      {/* Announcement bar */}
      <div className="bg-rose-600 px-4 py-1.5 text-center text-xs font-semibold text-white">
        বিশেষ অফার: প্রথম ১০০ জনের জন্য মাত্র ৳৯৯ · মূল দাম ৳১,০০০
      </div>

      {/* Minimal header: logo + WhatsApp only */}
      <header className="border-b border-slate-100">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="https://bgd26.com" className="flex items-center gap-2.5">
            <Image src="/brand-logo-round.webp" alt="bgd26" width={40} height={40} className="size-10 rounded-full" />
            <span className="leading-tight">
              <span className="block text-sm font-bold text-ink-900">shop.bgd26.com</span>
              <span className="block text-[11px] font-medium tracking-wide text-ink-500">FENI · BANGLADESH</span>
            </span>
          </a>
          <a href={SHOP_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">
            WhatsApp করুন
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-rose-50 via-amber-50 to-white">
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-14">
          <div className="text-center lg:text-left">
            <p className="inline-block rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">
              প্রথম ১০০ জনের জন্য মাত্র ৳৯৯
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-ink-900 sm:text-5xl">
              ক্রোশে প্র্যাকটিস বই
            </h1>
            <p className="mt-2 text-lg font-semibold text-rose-600">
              প্রথম চেইন থেকে প্রথম বিক্রি পর্যন্ত
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-600">
              বাংলায় ক্রোশে শেখার সম্পূর্ণ হ্যান্ডবুক — ১২টি স্টিচ লেসন, ছবিসহ ৩৪টি প্রজেক্ট,
              আর ঘরে বসে বিক্রি শুরু করার গাইড। সব বয়সের জন্য টিউটোরিয়াল, মোবাইলেই পড়া যায়।
            </p>
            <p className="mt-5 text-3xl font-extrabold text-ink-900">
              ৳৯৯{" "}
              <span className="text-lg font-medium text-ink-500 line-through">৳১,০০০</span>
              <span className="ml-2 align-middle text-sm font-semibold text-emerald-600">৯০% ছাড়</span>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a href="#order" className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-7 text-base font-bold text-white shadow-lg shadow-rose-500/30 hover:from-rose-400 hover:to-orange-400">
                এখনই অর্ডার করুন
              </a>
              <a href={SHOP_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full px-7 text-base font-semibold text-ink-900 ring-1 ring-slate-300 hover:bg-white">
                WhatsApp-এ জিজ্ঞেস করুন
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
              {["৫৬ পৃষ্ঠা PDF", "ছবিসহ ৩৪টি প্রজেক্ট", "বাংলায় সহজ ভাষা", "মোবাইলে পড়া যায়"].map((t) => (
                <li key={t} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-ink-700 ring-1 ring-slate-200">✓ {t}</li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute inset-6 rounded-full bg-rose-300/30 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl shadow-xl ring-1 ring-rose-200">
              <Image src="/crochet-book-cover.jpg" alt="রঙিন সুতা আর হাতে বোনা ক্রোশে পণ্য — ক্রোশে প্র্যাকটিস বইয়ের কভার" width={900} height={643} className="h-auto w-full object-cover" priority />
            </div>
            <p className="mt-3 text-center text-xs text-ink-500">GenAlfa Academy, Feni থেকে প্রকাশিত</p>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6">
        {/* What's inside */}
        <section>
          <h2 className="text-center text-xl font-bold text-ink-900">বইয়ে যা যা আছে</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INSIDE.map((f) => (
              <div key={f.title} className={"rounded-2xl p-4 ring-1 " + f.tint}>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <span className={"flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white " + f.dot}>✓</span>
                  {f.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-600">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Who is it for */}
        <section className="rounded-3xl bg-gradient-to-r from-teal-50 to-emerald-50 px-5 py-6 ring-1 ring-teal-200 sm:px-8">
          <h2 className="text-center text-xl font-bold text-teal-900">কার জন্য এই বই?</h2>
          <div className="mx-auto mt-4 grid max-w-3xl gap-3 text-sm text-teal-900 sm:grid-cols-3">
            <p className="rounded-2xl bg-white/70 p-4 ring-1 ring-teal-100"><strong className="font-semibold">একদম নতুনদের জন্য</strong><br />কখনো হুক ধরেননি? স্লিপ নট থেকে ধাপে ধাপে শেখানো হয়েছে।</p>
            <p className="rounded-2xl bg-white/70 p-4 ring-1 ring-teal-100"><strong className="font-semibold">ঘরে বসে আয় করতে চান যারা</strong><br />গৃহিণী ও ছাত্রীদের জন্য — বানানো শেখা থেকে বিক্রি পর্যন্ত গাইড।</p>
            <p className="rounded-2xl bg-white/70 p-4 ring-1 ring-teal-100"><strong className="font-semibold">সব বয়সের জন্য</strong><br />শিশু থেকে বয়স্ক — সহজ বাংলা আর বড় ছবিতে সবার জন্য উপযোগী।</p>
          </div>
        </section>

        {/* Gallery */}
        <section>
          <h2 className="text-center text-xl font-bold text-ink-900">বই দেখে যা যা বানাতে পারবেন</h2>
          <p className="mt-2 text-center text-sm text-ink-500">৩৪টি প্রজেক্টের কয়েকটি — প্রতিটির ছবি, উপকরণ আর ধাপে ধাপে নির্দেশ বইয়ে আছে।</p>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {GALLERY.map((g) => (
              <figure key={g.src} className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
                <Image src={g.src} alt={g.alt} width={900} height={600} className="aspect-[3/2] h-auto w-full object-cover" />
                <figcaption className="bg-white px-3 py-2 text-center text-sm font-semibold text-ink-900">{g.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* How to buy + order form */}
        <section id="order" className="mx-auto max-w-2xl scroll-mt-6 rounded-3xl bg-white px-5 py-6 shadow-xl ring-2 ring-rose-500 sm:px-8">
          <h2 className="text-center text-xl font-bold text-ink-900">কীভাবে কিনবেন</h2>
          <ol className="mt-4 space-y-2.5 text-sm text-ink-700">
            <li className="flex gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">১</span>
              <span><strong className="font-semibold text-ink-900">bKash Payment করুন ৳৯৯</strong> এই নম্বরে:{" "}
                <span className="rounded-lg bg-rose-50 px-2 py-0.5 font-mono text-base font-bold text-rose-700 ring-1 ring-rose-200">01849420000</span>
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">২</span>
              <span><strong className="font-semibold text-ink-900">WhatsApp-এ জানান</strong> — নিচের ফর্মে অর্ডার পাঠান, অথবা পেমেন্টের স্ক্রিনশট পাঠান।</span>
            </li>
            <li className="flex gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">৩</span>
              <span><strong className="font-semibold text-ink-900">PDF পেয়ে যাবেন</strong> আপনার WhatsApp-এ — মোবাইলেই পড়া শুরু করুন।</span>
            </li>
          </ol>
          <div className="mt-4 text-center"><img src="/bkash-qr.jpg" alt="bKash QR 01849420000" className="mx-auto w-44 rounded-xl" /></div>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <OrderForm />
          </div>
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
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 px-5 py-8 text-center text-white sm:px-8">
          <h2 className="text-2xl font-bold">প্রথম ১০০ জনের অফার — মাত্র ৳৯৯</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/90">
            মূল দাম ৳১,০০০। অফার শেষ হওয়ার আগেই আপনার কপিটি নিয়ে নিন — আজই শেখা শুরু করুন,
            কাল থেকেই বানানো আর বিক্রির পথে এগিয়ে যান।
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#order" className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 text-base font-bold text-rose-700 shadow-lg sm:w-auto">এখনই অর্ডার করুন — ৳৯৯</a>
            <a href={SHOP_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-base font-semibold text-white ring-1 ring-white/70 hover:bg-white/10 sm:w-auto">WhatsApp-এ জিজ্ঞেস করুন</a>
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

      <StickyOrderBar />
    </div>
  );
}

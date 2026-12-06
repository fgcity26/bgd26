import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "LED Matrix Panel — Coming Soon",
  description:
    "Programmable LED Matrix Panel for shop advertising — change offers and messages anytime from a mobile app. Current stock is finished; call or WhatsApp to book for the next batch.",
  alternates: { canonical: "/led-matrix-panel" },
};

const BOOKING_TEXT = encodeURIComponent(
  "আসসালামু আলাইকুম, আমি LED Matrix Panel-এর পরের ব্যাচের জন্য বুক করতে চাই।"
);

const FEATURES = [
  {
    title: "মোবাইল অ্যাপে লেখা বদলান",
    body: "দোকানে বসেই ফোন থেকে যেকোনো সময় নতুন অফার, দাম বা বার্তা ডিসপ্লেতে তুলুন।",
  },
  {
    title: "Animation ও Lighting Effect",
    body: "চলমান লেখা আর আকর্ষণীয় অ্যানিমেশনে পথচারীর চোখ আটকাবে আপনার দোকানেই।",
  },
  {
    title: "নিজের পছন্দমতো Text",
    body: "SALE, DISCOUNT, NEW ARRIVAL, SPECIAL OFFER — প্রতিদিন নতুন মেসেজ সাজান নিজের মতো করে।",
  },
  {
    title: "৫টি ভিন্ন সাইজ",
    body: "ছোট কাউন্টার থেকে বড় শোরুম — দোকানের জায়গা অনুযায়ী সাইজ বেছে নিন।",
  },
  {
    title: "Remote Control সঙ্গে",
    body: "অ্যাপ ছাড়াও রিমোট দিয়ে দূর থেকে ডিসপ্লে বদলানো যায়।",
  },
  {
    title: "Flexible ও USB Power",
    body: "বাঁকানো যায় এমন পাতলা প্যানেল, চলে USB পাওয়ারে — লাগানো সহজ, ঝামেলা নেই।",
  },
];

const FOR_WHOM = [
  "কাপড়ের দোকান",
  "কসমেটিকস শপ",
  "মোবাইল শপ",
  "রেস্টুরেন্ট",
  "শোরুম",
  "সুপারশপ",
];


const SIZES = [
  { size: "14 Inch", width: "4 Inch", price: "৳2,500" },
  { size: "24 Inch", width: "5 Inch", price: "৳3,600" },
  { size: "36 Inch", width: "8 Inch", price: "৳5,900" },
  { size: "54 Inch", width: "8 Inch", price: "৳9,500" },
  { size: "70 Inch", width: "8 Inch", price: "৳14,900" },
];

export default function LedMatrixPanelPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10">
      {/* Hero */}
      <section className="text-center">
        <p className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700 ring-1 ring-brand-200">
          Coming Soon · শীঘ্রই আসছে
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
          LED Matrix Panel
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-ink-600">
          দোকানের সামনেই জ্বলজ্বল করবে আপনার অফার আর ব্র্যান্ডের বার্তা — একটাই ডিসপ্লে,
          প্রতিদিন নতুন প্রচারণা।
        </p>
      </section>

      {/* Product photo */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <Image
          src="/led-matrix-panel.jpg"
          alt="Flexible LED Matrix Panel showing colourful scrolling text, with its mobile app and remote control"
          width={1200}
          height={1200}
          className="h-auto w-full object-cover"
          priority
        />
      </section>

      {/* Stock status + booking */}
      <section className="rounded-3xl bg-amber-50 px-5 py-6 text-center ring-1 ring-amber-200 sm:px-8">
        <h2 className="text-xl font-bold text-amber-900">বর্তমান স্টক শেষ</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-amber-900">
          Present stock is finished. পরের ব্যাচ আসছে শীঘ্রই — এখনই কল করে বা WhatsApp-এ
          বুক করে রাখুন। স্টক এলে আগে বুক করা কাস্টমাররাই আগে পাবেন।
        </p>
        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="tel:+8801859180732"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand-700 px-6 text-base font-semibold text-white shadow-sm transition hover:bg-brand-800 sm:w-auto"
          >
            কল করুন
          </a>
          <a
            href={`${SHOP_WHATSAPP_LINK}?text=${BOOKING_TEXT}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 text-base font-semibold text-brand-700 ring-1 ring-brand-600 transition hover:bg-brand-50 sm:w-auto"
          >
            WhatsApp-এ বুক করুন
          </a>
        </div>
        <p className="mt-3 text-xs text-amber-800">
          বুকিং সম্পূর্ণ ফ্রি — অগ্রিম টাকা লাগবে না, পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।
        </p>
      </section>

      {/* Features */}
      <section>
        <h2 className="text-center text-xl font-bold text-ink-900">যা যা পাচ্ছেন এই প্যানেলে</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-ink-900">{f.title}</h3>
              <p className="mt-1 text-sm text-ink-500">{f.body}</p>
            </div>
          ))}
        </div>
      </section>


      {/* Sizes */}
      <section>
        <h2 className="text-center text-xl font-bold text-ink-900">সব সাইজ ও দাম</h2>
        <p className="mt-2 text-center text-sm text-ink-500">
          মোট ৫টি সাইজ আসছে পরের ব্যাচে — দোকানের জায়গা অনুযায়ী পছন্দের সাইজ বুক করুন।
        </p>
        <div className="mx-auto mt-5 max-w-2xl overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-ink-700">
                <th className="px-4 py-2 font-medium">সাইজ (দৈর্ঘ্য)</th>
                <th className="px-4 py-2 font-medium">প্রস্থ</th>
                <th className="px-4 py-2 font-medium">মূল্য</th>
              </tr>
            </thead>
            <tbody className="text-ink-600">
              {SIZES.map((s) => (
                <tr key={s.size} className="border-t border-slate-200">
                  <td className="px-4 py-2 font-medium text-ink-900">{s.size}</td>
                  <td className="px-4 py-2">{s.width}</td>
                  <td className="px-4 py-2">{s.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Who it is for */}
      <section className="text-center">
        <h2 className="text-xl font-bold text-ink-900">যেসব দোকানের জন্য দারুণ মানানসই</h2>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {FOR_WHOM.map((name) => (
            <span
              key={name}
              className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-medium text-ink-700"
            >
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* How booking works */}
      <section className="rounded-3xl border border-slate-200 bg-white px-5 py-6 sm:px-8">
        <h2 className="text-xl font-bold text-ink-900">বুকিং যেভাবে কাজ করবে</h2>
        <ol className="mt-4 space-y-3 text-sm text-ink-600">
          <li>
            <strong className="font-semibold text-ink-900">১. বুক করুন —</strong> কল বা
            WhatsApp-এ আপনার নাম, ঠিকানা আর পছন্দের সাইজ জানিয়ে রাখুন।
          </li>
          <li>
            <strong className="font-semibold text-ink-900">২. কনফার্ম কল —</strong> পরের
            ব্যাচের স্টক এলেই আমরা ফোন করে আপনার বুকিং কনফার্ম করব।
          </li>
          <li>
            <strong className="font-semibold text-ink-900">৩. ক্যাশ অন ডেলিভারি —</strong>{" "}
            পণ্য হাতে পেয়ে টাকা পরিশোধ করুন, আর ডেলিভারির সময় পণ্য চেক করে নিন। ডেলিভারি
            চার্জ ও সময়ের বিস্তারিত{" "}
            <Link href="/delivery" className="font-medium text-brand-700 underline">
              Delivery Policy
            </Link>{" "}
            পেজে।
          </li>
        </ol>
      </section>
    </div>
  );
}

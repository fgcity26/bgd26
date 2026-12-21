"use client";

import { useState } from "react";
import { SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export default function OrderForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [payLast, setPayLast] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("আপনার নামটি লিখুন।");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01 দিয়ে শুরু)।");
      return;
    }
    setError("");
    const lines = [
      "আসসালামু আলাইকুম, আমি বাংলা ক্রোশে প্র্যাকটিস বইটি (PDF) কিনতে চাই — অফার মূল্য ৳৯৯।",
      `নাম: ${name.trim()}`,
      `মোবাইল: ${phone.trim()}`,
    ];
    if (payLast.trim()) {
      lines.push(`যে নম্বর থেকে bKash Payment করেছি তার শেষ ডিজিট: ${payLast.trim()}`);
    }
    lines.push("আমি ৳৯৯ bKash Payment করেছি 01849420000 নম্বরে। অনুগ্রহ করে PDFটি পাঠিয়ে দিন।");
    window.open(`${SHOP_WHATSAPP_LINK}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
  }

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-ink-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";
  const labelCls = "mb-1 block text-sm font-medium text-ink-700";

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label className={labelCls} htmlFor="cb-name">আপনার নাম</label>
        <input id="cb-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: ফাতেমা বেগম" autoComplete="name" />
      </div>
      <div>
        <label className={labelCls} htmlFor="cb-phone">মোবাইল নম্বর (WhatsApp)</label>
        <input id="cb-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" autoComplete="tel" />
      </div>
      <div>
        <label className={labelCls} htmlFor="cb-pay">bKash Payment করা নম্বরের শেষ ৪ ডিজিট (ঐচ্ছিক)</label>
        <input id="cb-pay" className={inputCls} value={payLast} onChange={(e) => setPayLast(e.target.value)} placeholder="যেমন: 1234" inputMode="numeric" maxLength={4} />
      </div>
      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">{error}</p>}
      <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-7 text-base font-bold text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-400">
        WhatsApp-এ অর্ডার পাঠান
      </button>
      <p className="text-center text-xs text-ink-500">
        বাটনে চাপ দিলে WhatsApp খুলবে — মেসেজটি পাঠালেই অর্ডার হয়ে যাবে।
      </p>
    </form>
  );
}

export function StickyOrderBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur sm:hidden">
      <div className="flex items-center gap-3">
        <div className="leading-tight">
          <span className="block text-base font-extrabold text-ink-900">
            ৳৯৯ <span className="text-xs font-medium text-ink-500 line-through">৳১,০০০</span>
          </span>
          <span className="block text-[11px] text-ink-500">প্রথম ১০০ জনের জন্য</span>
        </div>
        <a href="#order" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-500/30">
          এখনই অর্ডার করুন
        </a>
      </div>
    </div>
  );
}

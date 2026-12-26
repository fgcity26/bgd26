"use client";

import { useMemo, useState } from "react";
import { DELIVERY_AREAS, PANEL_SIZES, taka } from "./sizes";
import { SHOP_WHATSAPP_LINK } from "@/lib/storefront/contact";

export default function BookingForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [sizeIdx, setSizeIdx] = useState(2);
  const [areaIdx, setAreaIdx] = useState(1);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  const size = PANEL_SIZES[sizeIdx];
  const area = DELIVERY_AREAS[areaIdx];
  const total = useMemo(() => size.price * qty + area.charge, [size, qty, area]);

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
    if (address.trim().length < 8) {
      setError("ডেলিভারির পুরো ঠিকানা লিখুন।");
      return;
    }
    setError("");
    const lines = [
      "আসসালামু আলাইকুম, আমি LED Matrix Panel অর্ডার করতে চাই।",
      `নাম: ${name.trim()}`,
      `মোবাইল: ${phone.trim()}`,
      `ঠিকানা: ${address.trim()}`,
      `সাইজ: ${size.size} × ${size.width} (${taka(size.price)})`,
      `পরিমাণ: ${qty}টি`,
      `ডেলিভারি: ${area.name} (${area.charge === 0 ? "ফ্রি" : taka(area.charge)})`,
      `মোট (আনুমানিক): ${taka(total)}`,
    ];
    window.open(`${SHOP_WHATSAPP_LINK}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
  }

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-ink-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";
  const labelCls = "mb-1 block text-sm font-medium text-ink-700";

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label className={labelCls} htmlFor="bk-name">আপনার নাম</label>
        <input id="bk-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: মোঃ রফিকুল ইসলাম" autoComplete="name" />
      </div>
      <div>
        <label className={labelCls} htmlFor="bk-phone">মোবাইল নম্বর</label>
        <input id="bk-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" autoComplete="tel" />
      </div>
      <div>
        <label className={labelCls} htmlFor="bk-address">ডেলিভারির ঠিকানা</label>
        <textarea id="bk-address" className={inputCls} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="বাসা/হোল্ডিং, রোড, এলাকা, জেলা" autoComplete="street-address" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="bk-size">সাইজ বেছে নিন</label>
          <select id="bk-size" className={inputCls} value={sizeIdx} onChange={(e) => setSizeIdx(Number(e.target.value))}>
            {PANEL_SIZES.map((s, i) => (
              <option key={s.size} value={i}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="bk-qty">পরিমাণ</label>
          <select id="bk-qty" className={inputCls} value={qty} onChange={(e) => setQty(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}টি</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor="bk-area">ডেলিভারি এলাকা</label>
        <select id="bk-area" className={inputCls} value={areaIdx} onChange={(e) => setAreaIdx(Number(e.target.value))}>
          {DELIVERY_AREAS.map((a, i) => (
            <option key={a.name} value={i}>{a.label}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-ink-700 ring-1 ring-slate-200">
        <div className="flex justify-between"><span>পণ্যের মূল্য × {qty}</span><span>{taka(size.price * qty)}</span></div>
        <div className="mt-1 flex justify-between"><span>ডেলিভারি চার্জ</span><span>{area.charge === 0 ? "ফ্রি" : taka(area.charge)}</span></div>
        <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-ink-900"><span>মোট (আনুমানিক)</span><span>{taka(total)}</span></div>
        <p className="mt-1 text-xs text-ink-500">টাকা এখনই দিতে হবে না — পণ্য হাতে পেয়ে ক্যাশ অন ডেলিভারিতে পরিশোধ করবেন।</p>
      </div>

      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200">{error}</p>
      ) : null}

      <button type="submit" className="min-h-12 w-full rounded-full bg-brand-700 px-6 text-base font-bold text-white shadow-sm transition hover:bg-brand-800">
        WhatsApp-এ অর্ডার কনফার্ম করুন
      </button>
      <p className="text-center text-xs text-ink-500">
        বাটনে চাপলে আপনার তথ্যসহ WhatsApp চ্যাট খুলবে — পাঠালেই অর্ডার হয়ে যাবে।
      </p>
    </form>
  );
}

export function StickyBookBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 py-2 backdrop-blur sm:hidden">
      <div className="mx-auto flex max-w-xl gap-2">
        <a href="tel:+8801859180732" className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-white px-4 text-sm font-bold text-brand-700 ring-1 ring-brand-600">
          কল করুন
        </a>
        <a href="#book" className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand-700 px-4 text-sm font-bold text-white">
          Order Now — এখনই অর্ডার করুন
        </a>
      </div>
    </div>
  );
}

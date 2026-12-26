export type PanelSize = { size: string; width: string; originalPrice: number; discount: number; price: number; label: string };

export const PANEL_SIZES: PanelSize[] = [
  { size: "14 Inch", width: "4 Inch", originalPrice: 2500, discount: 500, price: 2000, label: "14 Inch × 4 Inch — ৳2,000 (20% discount)" },
  { size: "24 Inch", width: "5 Inch", originalPrice: 3600, discount: 720, price: 2880, label: "24 Inch × 5 Inch — ৳2,880 (20% discount)" },
  { size: "36 Inch", width: "8 Inch", originalPrice: 5900, discount: 1180, price: 4720, label: "36 Inch × 8 Inch — ৳4,720 (20% discount)" },
  { size: "54 Inch", width: "8 Inch", originalPrice: 9500, discount: 1900, price: 7600, label: "54 Inch × 8 Inch — ৳7,600 (20% discount)" },
  { size: "70 Inch", width: "8 Inch", originalPrice: 14900, discount: 2980, price: 11920, label: "70 Inch × 8 Inch — ৳11,920 (20% discount)" },
];

export const DELIVERY_AREAS = [
  { name: "Dhaka City", charge: 60, label: "ঢাকা সিটি — ডেলিভারি ৳60" },
  { name: "Outside Dhaka", charge: 120, label: "ঢাকার বাইরে — ডেলিভারি ৳120" },
  { name: "Feni Sadar pickup", charge: 0, label: "ফেনী সদর পিকআপ — ফ্রি" },
] as const;

export function taka(n: number): string {
  return "৳" + n.toLocaleString("en-IN");
}

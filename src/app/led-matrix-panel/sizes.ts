export type PanelSize = { size: string; width: string; price: number; label: string };

export const PANEL_SIZES: PanelSize[] = [
  { size: "14 Inch", width: "4 Inch", price: 2500, label: "14 Inch × 4 Inch — ৳2,500" },
  { size: "24 Inch", width: "5 Inch", price: 3600, label: "24 Inch × 5 Inch — ৳3,600" },
  { size: "36 Inch", width: "8 Inch", price: 5900, label: "36 Inch × 8 Inch — ৳5,900" },
  { size: "54 Inch", width: "8 Inch", price: 9500, label: "54 Inch × 8 Inch — ৳9,500" },
  { size: "70 Inch", width: "8 Inch", price: 14900, label: "70 Inch × 8 Inch — ৳14,900" },
];

export const DELIVERY_AREAS = [
  { name: "Dhaka City", charge: 60, label: "ঢাকা সিটি — ডেলিভারি ৳60" },
  { name: "Outside Dhaka", charge: 120, label: "ঢাকার বাইরে — ডেলিভারি ৳120" },
  { name: "Feni Sadar pickup", charge: 0, label: "ফেনী সদর পিকআপ — ফ্রি" },
] as const;

export function taka(n: number): string {
  return "৳" + n.toLocaleString("en-IN");
}

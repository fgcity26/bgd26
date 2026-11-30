"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/shipping", label: "Shipments", labelBn: "চালান" },
  { href: "/shipping/couriers", label: "Couriers", labelBn: "কুরিয়ার" },
  { href: "/shipping/remittances", label: "COD remittance", labelBn: "সিওডি জমা" },
  {
    href: "/shipping/supplier-remittances",
    label: "Dropship COD",
    labelBn: "ড্রপশিপ সিওডি",
  },
] as const;

const SECTION_PATHS = ITEMS.filter((item) => item.href !== "/shipping").map(
  (item) => item.href,
);

function isActive(href: string, pathname: string): boolean {
  if (href === "/shipping") {
    if (pathname === "/shipping") return true;
    // A shipment detail is `/shipping/<id>`, but a section root must light up
    // its own tab instead of also lighting up Shipments.
    return (
      pathname.startsWith("/shipping/") &&
      !SECTION_PATHS.some(
        (path) => pathname === path || pathname.startsWith(`${path}/`),
      )
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function ShippingNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Shipping sections" className="overflow-x-auto">
      <ul className="flex gap-1">
        {ITEMS.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "flex min-h-10 items-center rounded-xl px-3 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "bg-brand-600 text-white"
                    : "bg-white text-ink-700 ring-1 ring-slate-200 hover:bg-brand-50 hover:text-brand-700",
                ].join(" ")}
              >
                <span>{item.label}</span>
                <span className="ml-2 text-[11px] opacity-70">{item.labelBn}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

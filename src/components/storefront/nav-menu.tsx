"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * Header sandwich menu (owner's layout, 2026-12-03): the header shows the
 * logo on the left, the cart in the middle, and this hamburger button on
 * the right of the cart. Shop / Track order / Account live inside the
 * dropdown it opens. Closes on link click, outside click, or Escape.
 */
export function NavMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);

  const linkClass =
    "flex min-h-12 items-center rounded-xl px-4 py-3 text-base font-semibold text-ink-800 transition-colors hover:bg-brand-50 hover:text-brand-700";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open menu"
        className={`grid size-11 place-items-center rounded-xl border transition-colors ${
          open
            ? "border-brand-700 bg-brand-700 text-white"
            : "border-slate-300 text-ink-700 hover:border-brand-400 hover:text-brand-700"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-5"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open ? (
        <nav
          aria-label="Main menu"
          className="absolute right-12 top-full z-30 mt-2 flex w-72 max-w-[calc(100vw-5rem)] flex-col gap-1 rounded-2xl border-2 border-brand-700 bg-white p-2 shadow-2xl"
        >
          <Link href="/shop" className={linkClass} onClick={() => setOpen(false)}>
            Shop
          </Link>
          <Link href="/track" className={linkClass} onClick={() => setOpen(false)}>
            Track order
          </Link>
          <Link href="/account" className={linkClass} onClick={() => setOpen(false)}>
            Account
          </Link>
        </nav>
      ) : null}
    </div>
  );
}

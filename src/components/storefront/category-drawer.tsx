"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type DrawerCategory = {
  slug: string;
  name: string;
  nameBn: string | null;
  productCount: number;
};

/**
 * Category push menu (owner's request, 2026-12-03): a slim tab on the
 * right edge of the screen opens a drawer that slides in from the right
 * with every category, and a product search bar below the categories
 * (owner's layout, 2026-12-03). The list is fetched from
 * /api/storefront/categories on first open, so the layout itself stays
 * cacheable — the same pattern as the cart badge.
 */
export function CategoryDrawer() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [categories, setCategories] = useState<DrawerCategory[] | null>(null);

  useEffect(() => {
    if (!open) return;
    setMounted(true);
    if (categories !== null) return;
    let active = true;
    void (async () => {
      try {
        const response = await fetch("/api/storefront/categories");
        if (!response.ok) return;
        const data = (await response.json()) as { categories?: DrawerCategory[] };
        if (active) setCategories(Array.isArray(data.categories) ? data.categories : []);
      } catch {
        if (active) setCategories([]);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, categories]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open ]);

  return (
    <>
      {/* Side tab trigger (owner: no sandwich/hamburger button, 2026-12-03).
          A slim vertical tab fixed to the left edge of the screen; tapping it
          slides the drawer in from the right. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Open categories menu"
        className="fixed top-1/2 right-0 z-40 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-l-xl bg-brand-700 py-3 pr-1.5 pl-2 text-white shadow-lg transition-colors hover:bg-brand-800"
      >
        <span className="text-xs font-semibold tracking-widest uppercase [writing-mode:vertical-rl]">
          Categories
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <path d="m15 6-6 6 6 6" />
        </svg>
      </button>

      {mounted ? (
        <div
          className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
          role="dialog"
          aria-modal="true"
          aria-label="Categories"
          aria-hidden={!open}
        >
          <button
            type="button"
            aria-label="Close categories menu"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className={`absolute inset-0 h-full w-full cursor-default bg-slate-950/40 transition-opacity duration-300 ${
              open ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            className={`absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ${
              open ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <p className="text-base font-semibold text-ink-900">Categories</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="grid size-9 place-items-center rounded-full text-ink-500 transition-colors hover:bg-slate-100"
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
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2" aria-label="Product categories">
              <Link
                href="/shop"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium text-ink-900 transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                All products
              </Link>
              {categories === null ? (
                <p className="px-3 py-2 text-sm text-ink-500">Loading…</p>
              ) : (
                categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/shop?category=${encodeURIComponent(category.slug)}`}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-ink-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                  >
                    <span>
                      <span className="block font-medium">{category.name}</span>
                      {category.nameBn ? (
                        <span lang="bn" className="block text-xs text-ink-500">
                          {category.nameBn}
                        </span>
                      ) : null}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-ink-500">
                      {category.productCount} items
                    </span>
                  </Link>
                ))
              )}

            </nav>

            {/* Separate search section pinned to the bottom of the drawer,
                below the categories (owner's layout, 2026-12-03). */}
            <div className="border-t border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold tracking-wide text-ink-500 uppercase">
                Search products
              </p>
              <form
                action="/shop"
                method="get"
                className="mt-2 flex gap-2"
                onSubmit={() => setOpen(false)}
              >
                <input
                  name="q"
                  type="search"
                  placeholder="Product name"
                  aria-label="Search products"
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-11 shrink-0 rounded-xl bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

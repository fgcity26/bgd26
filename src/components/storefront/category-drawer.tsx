"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type DrawerCategory = {
  slug: string;
  name: string;
  nameBn: string | null;
  productCount: number;
};

type Panel = "categories" | "search";

/**
 * Side tabs + push drawers (owner's design, 2026-12-03): two completely
 * separate vertical tabs fixed to the right edge of the screen, up near
 * the cart (owner moved them up from mid-screen, 2026-12-03) —
 * "Categories" on top and "Search" directly below it. Each tab opens its
 * OWN drawer sliding in from the right: the Categories drawer holds only
 * the category list, and the Search drawer holds the search form — a
 * Category dropdown above the product search box (owner, 2026-12-03), the
 * search box itself, and the Sort dropdown the owner moved in from the
 * listing page. Picking a category there filters the products to it.
 *
 * The category list is fetched from /api/storefront/categories on first
 * open, so the layout itself stays cacheable — the same pattern as the
 * cart badge.
 */
export function CategoryDrawer() {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [mounted, setMounted] = useState<{ categories: boolean; search: boolean }>({
    categories: false,
    search: false,
  });
  const [categories, setCategories] = useState<DrawerCategory[] | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [searchCategory, setSearchCategory] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const openPanel = (next: Panel) => {
    setMounted((value) => ({ ...value, [next]: true }));
    setPanel(next);
  };
  const close = () => setPanel(null);

  useEffect(() => {
    if (!panel || categories !== null) return;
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
  }, [panel, categories]);

  useEffect(() => {
    if (!panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [panel]);

  useEffect(() => {
    if (panel !== "search") return;
    // Prefill from the current page's URL so the drawer reflects the
    // search and sort the customer is already looking at.
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") ?? "");
    setSearchCategory(params.get("category") ?? "");
    const urlSort = params.get("sort") ?? "newest";
    setSort(["newest", "featured", "price-asc", "price-desc"].includes(urlSort) ? urlSort : "newest");
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 250);
    return () => window.clearTimeout(timer);
  }, [panel]);

  const onSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const q = query.trim();
    if (q) params.set("q", q);
    if (searchCategory) params.set("category", searchCategory);
    if (sort !== "newest") params.set("sort", sort);
    close();
    router.push(params.toString() ? `/shop?${params}` : "/shop");
  };

  const tabClass =
    "flex flex-col items-center gap-1.5 rounded-l-xl bg-brand-700 py-3 pr-1.5 pl-2 text-white shadow-lg transition-colors hover:bg-brand-800";
  const tabLabelClass = "text-xs font-semibold tracking-widest uppercase [writing-mode:vertical-rl]";

  return (
    <>
      {/* The two side tabs: Categories on top, Search below it. */}
      <div className="fixed top-[104px] right-0 z-40 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => openPanel("categories")}
          aria-haspopup="dialog"
          aria-expanded={panel === "categories"}
          aria-label="Open categories menu"
          className={tabClass}
        >
          <span className={tabLabelClass}>Categories</span>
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
        <button
          type="button"
          onClick={() => openPanel("search")}
          aria-haspopup="dialog"
          aria-expanded={panel === "search"}
          aria-label="Open product search"
          className={tabClass}
        >
          <span className={tabLabelClass}>Search</span>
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
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </div>

      {mounted.categories ? (
        <div
          className={`fixed inset-0 z-50 ${panel === "categories" ? "" : "pointer-events-none"}`}
          role="dialog"
          aria-modal="true"
          aria-label="Categories"
          aria-hidden={panel !== "categories"}
        >
          <button
            type="button"
            aria-label="Close categories menu"
            tabIndex={panel === "categories" ? 0 : -1}
            onClick={close}
            className={`absolute inset-0 h-full w-full cursor-default bg-slate-950/40 transition-opacity duration-300 ${
              panel === "categories" ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            className={`absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ${
              panel === "categories" ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <p className="text-base font-semibold text-ink-900">Categories</p>
              <button
                type="button"
                onClick={close}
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
                onClick={close}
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
                    onClick={close}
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
          </div>
        </div>
      ) : null}

      {mounted.search ? (
        <div
          className={`fixed inset-0 z-50 ${panel === "search" ? "" : "pointer-events-none"}`}
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
          aria-hidden={panel !== "search"}
        >
          <button
            type="button"
            aria-label="Close product search"
            tabIndex={panel === "search" ? 0 : -1}
            onClick={close}
            className={`absolute inset-0 h-full w-full cursor-default bg-slate-950/40 transition-opacity duration-300 ${
              panel === "search" ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            className={`absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ${
              panel === "search" ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <p className="text-base font-semibold text-ink-900">Search products</p>
              <button
                type="button"
                onClick={close}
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
            <form className="space-y-3 p-4" onSubmit={onSearchSubmit}>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-500">Category</span>
                <select
                  value={searchCategory}
                  onChange={(event) => setSearchCategory(event.target.value)}
                  aria-label="Category"
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="">All categories</option>
                  {(categories ?? []).map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Product name"
                aria-label="Search products"
                className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-500">Sort</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="newest">Newest</option>
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </label>
              <button
                type="submit"
                className="min-h-11 w-full rounded-xl bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}

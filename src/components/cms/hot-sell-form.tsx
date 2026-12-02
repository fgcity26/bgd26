"use client";

import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveHotSellAction, type HomeContentState } from "@/app/actions/storefront-home";
import type { HotSellCandidate } from "@/lib/storefront/hot-sell";

const searchClass =
  "mt-1 block w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

function SubmitButton({ disabled, count }: { disabled: boolean; count: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="min-h-11 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving…" : count === 0 ? "Save (hide Hot sell)" : `Save ${count} product${count === 1 ? "" : "s"}`}
    </button>
  );
}

/**
 * Pick the products for the "Hot sell" strip.
 *
 * Only published products are offered, and the cap is enforced twice: unchecked
 * boxes disable at the limit here, and the server re-counts and re-validates
 * every id before writing. The selection is a flag on the product, so
 * unpublishing a pick removes it from the shop without losing the choice.
 */
export function HotSellForm({
  products,
  canWrite,
  max,
}: {
  products: HotSellCandidate[];
  canWrite: boolean;
  max: number;
}) {
  const [state, formAction] = useActionState<HomeContentState, FormData>(
    saveHotSellAction,
    {},
  );
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(products.filter((product) => product.selected).map((product) => product.id)),
  );
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return products;
    return products.filter((product) =>
      [product.name, product.nameBn ?? "", product.sku ?? "", product.categoryName]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [products, query]);

  const atLimit = selected.size >= max;

  function toggle(id: string, checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      if (checked && next.size >= max) return current;
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-200">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-800 ring-1 ring-brand-200">
          {state.success}
        </p>
      ) : null}

      <fieldset className="space-y-3" disabled={!canWrite}>
        <legend className="text-sm font-semibold text-ink-900">
          Choose products · পণ্য বাছুন
        </legend>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="block w-full max-w-sm text-sm font-medium text-ink-700">
            <span>Search products</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, SKU or category"
              className={searchClass}
            />
          </label>
          <p className={`text-sm ${atLimit ? "font-semibold text-brand-700" : "text-ink-500"}`}>
            {selected.size} of {max} selected
          </p>
        </div>

        {products.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-ink-500">
            No published products yet. Publish a product first, then pick it here.
          </p>
        ) : visible.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-ink-500">
            No product matches “{query}”.
          </p>
        ) : (
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 bg-white">
            {visible.map((product) => {
              const checked = selected.has(product.id);
              return (
                <li key={product.id}>
                  <label
                    className={`flex min-h-14 cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors ${
                      checked ? "bg-brand-50/60" : "hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="productIds"
                      value={product.id}
                      checked={checked}
                      disabled={!canWrite || (atLimit && !checked)}
                      onChange={(event) => toggle(product.id, event.target.checked)}
                      className="mt-1 size-4 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink-900">
                        {product.name}
                      </span>
                      {product.nameBn ? (
                        <span lang="bn" className="block truncate text-xs text-ink-500">
                          {product.nameBn}
                        </span>
                      ) : null}
                      <span className="mt-0.5 block truncate text-xs text-ink-500">
                        {product.sku ? `${product.sku} · ` : ""}
                        {product.categoryName}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-ink-800">
                      ৳{product.price}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
        <SubmitButton disabled={!canWrite} count={selected.size} />
        <p className="text-xs text-ink-500">
          Shown above Featured on the front page. An empty selection hides the strip.
        </p>
      </div>
    </form>
  );
}

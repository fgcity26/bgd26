"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { addToCartAction } from "@/app/actions/storefront";
import type { StorefrontActionState } from "@/lib/storefront/action-state";
import { formatMoney } from "@/lib/inventory/format";
import type { AddToCartVariant } from "@/components/storefront/add-to-cart-form";

function BarSubmitButton({ disabled, added }: { disabled: boolean; added: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="min-h-11 flex-1 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
    >
      {pending ? "Adding…" : disabled ? "Out of stock" : added ? "Added ✓" : "Add to cart"}
    </button>
  );
}

/**
 * Mobile-only sticky buy bar on product pages: keeps the price and an
 * Add to cart button on screen while the customer reads the details,
 * instead of leaving the button below the fold. Adds the first available
 * variant at quantity 1; the main form above remains the place to pick
 * options and quantities.
 */
export function StickyBuyBar({
  variants,
  price,
  compareAtPrice,
}: {
  variants: AddToCartVariant[];
  price: unknown;
  compareAtPrice: unknown;
}) {
  const router = useRouter();
  const [state, formAction] = useActionState<StorefrontActionState, FormData>(
    addToCartAction,
    {},
  );
  const selected = variants.find((variant) => variant.available) ?? variants[0];

  useEffect(() => {
    if (!state.ok) return;
    window.dispatchEvent(new Event("bgd26:cart"));
    router.refresh();
  }, [state.ok, router]);

  if (!selected) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-2 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] backdrop-blur sm:hidden">
      <form action={formAction} className="flex items-center gap-3">
        <input type="hidden" name="variantId" value={selected.id} />
        <input type="hidden" name="quantity" value={1} />
        <div className="leading-tight">
          <p className="text-base font-bold whitespace-nowrap text-brand-700">
            ৳{formatMoney(price)}
          </p>
          {compareAtPrice != null ? (
            <p className="text-xs whitespace-nowrap text-slate-400 line-through">
              ৳{formatMoney(compareAtPrice)}
            </p>
          ) : null}
        </div>
        <BarSubmitButton disabled={!selected.available} added={Boolean(state.ok)} />
      </form>
      {state.error ? (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

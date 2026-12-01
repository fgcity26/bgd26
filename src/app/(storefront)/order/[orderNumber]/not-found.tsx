import Link from "next/link";

/**
 * A missing or expired guest order link. Returning a real 404 keeps unknown
 * order numbers out of search results while still giving the customer a way to
 * ask for a fresh link.
 */
export default function OrderNotFound() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 px-6 py-12 text-center">
      <h1 className="text-xl font-semibold">This order link has expired</h1>
      <p className="mt-2 text-sm text-ink-500">
        For your privacy, order links last seven days. Enter your order number and mobile to get a
        fresh one.
      </p>
      <Link
        href="/track"
        className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Track your order
      </Link>
    </div>
  );
}

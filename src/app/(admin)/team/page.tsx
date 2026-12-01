import type { Metadata } from "next";
import Link from "next/link";
import { requirePagePermission } from "@/lib/auth/session";
import { listRoleSummaries, listTeamMembers } from "@/lib/auth/team";

export const metadata: Metadata = {
  title: "Team & roles",
  robots: { index: false, follow: false },
};

const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

const LEVELS = [
  {
    name: "Superadmin",
    code: "OWNER",
    summary: "Full control: every screen, role changes, settings and period unlocks.",
    className: "bg-brand-50 text-brand-800 ring-brand-200",
  },
  {
    name: "Admin",
    code: "ADMIN",
    summary: "Administrative control, including people. Cannot delete users or roles, and cannot edit a Superadmin.",
    className: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  },
  {
    name: "Manager",
    code: "MANAGER",
    summary: "Runs the shop day to day; approves adjustments and sees reports.",
    className: "bg-sky-50 text-sky-800 ring-sky-200",
  },
  {
    name: "Staff",
    code: "STAFF",
    summary: "Counter sales, customers and payment capture; no settings or reports.",
    className: "bg-slate-100 text-ink-700 ring-slate-200",
  },
  {
    name: "Guest",
    code: "GUEST",
    summary: "Anonymous storefront visitor: browse, cart, checkout and track. No console login.",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
  },
] as const;

function roleBadge(code: string): string {
  const level = LEVELS.find((entry) => entry.code === code);
  if (level) return level.className;
  return "bg-slate-100 text-ink-600 ring-slate-200";
}

function statusBadge(status: string): string {
  if (status === "ACTIVE") return "bg-brand-50 text-brand-700 ring-brand-200";
  if (status === "SUSPENDED") return "bg-red-50 text-red-700 ring-red-200";
  return "bg-slate-100 text-ink-500 ring-slate-200";
}

export default async function TeamPage() {
  await requirePagePermission("role.write");

  const [members, roles] = await Promise.all([
    listTeamMembers(),
    listRoleSummaries(),
  ]);
  const active = members.filter((member) => member.status === "ACTIVE").length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team &amp; roles</h1>
          <p className="mt-1 text-sm text-ink-500">
            দলের সদস্য, তাদের ভূমিকা ও প্রবেশাধিকার। গেস্টরা লগইন ছাড়াই শুধু দোকান দেখতে পারেন।
          </p>
        </div>
        <Link
          href="/team/new"
          className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Add team member · নতুন সদস্য
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">People</p>
          <p className="mt-1 text-2xl font-bold">{members.length}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Active</p>
          <p className="mt-1 text-2xl font-bold text-brand-700">{active}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Suspended</p>
          <p className="mt-1 text-2xl font-bold text-red-700">{members.length - active}</p>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
        <h2 className="text-base font-semibold">Access levels</h2>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {LEVELS.map((level) => (
            <li key={level.code} className="rounded-xl border border-slate-200 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${level.className}`}
                >
                  {level.name}
                </span>
                <span className="text-xs font-normal text-ink-500">
                  {roles.find((role) => role.code === level.code)?.permissionCount ?? "—"} permissions
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-600">{level.summary}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-500">
          Specialist roles — Cashier, Accountant, Stock keeper and Content editor — are still
          available when you add someone.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
        <div className="border-b border-slate-100 px-4 py-3">
          <h2 className="text-base font-semibold">Members</h2>
          <p className="text-xs text-ink-500">
            Sign-in is by email. Passwords are set as temporary and must be changed at first use.
          </p>
        </div>

        {members.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-500">
            No team members yet. Add the first person above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {members.map((member) => (
              <li key={member.id}>
                <Link
                  href={`/team/${member.id}`}
                  className="flex flex-col gap-2 px-4 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-ink-900">{member.fullName}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${statusBadge(member.status)}`}
                      >
                        {member.status}
                      </span>
                      {member.mustChangePassword ? (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
                          Password change due
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-500">{member.email}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {member.roles.map((role) => (
                        <span
                          key={role.id}
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${roleBadge(role.code)}`}
                        >
                          {role.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <p className="text-xs text-ink-500">
                      {member.lastLoginAt
                        ? `Last sign-in ${dateTime.format(member.lastLoginAt)}`
                        : "Never signed in"}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

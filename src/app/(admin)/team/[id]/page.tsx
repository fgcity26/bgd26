import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePagePermission } from "@/lib/auth/session";
import { getTeamMember, listTeamRoles } from "@/lib/auth/team";
import { EditTeamMemberForm, TeamPasswordForm, TeamStatusForm } from "@/components/team/team-forms";

export const metadata: Metadata = {
  title: "Team member",
  robots: { index: false, follow: false },
};

const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

function statusStyle(status: string): string {
  if (status === "ACTIVE") return "bg-brand-50 text-brand-700 ring-brand-200";
  if (status === "SUSPENDED") return "bg-red-50 text-red-700 ring-red-200";
  return "bg-slate-100 text-ink-500 ring-slate-200";
}

export default async function TeamMemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const session = await requirePagePermission("role.write");
  const { id } = await params;
  const { created } = await searchParams;

  const member = await getTeamMember(id);
  if (!member) notFound();

  const roles = await listTeamRoles(session);
  const isSelf = member.id === session.user.id;
  const actorIsOwner = session.roles.includes("OWNER");
  const targetIsOwner = member.roles.some((role) => role.code === "OWNER");
  const canEdit = !isSelf && (actorIsOwner || !targetIsOwner);

  const facts = [
    { label: "Email", labelBn: "ইমেইল", value: member.email },
    { label: "Phone", labelBn: "মোবাইল", value: member.phone ?? "Not set" },
    {
      label: "Last sign-in",
      labelBn: "সর্বশেষ প্রবেশ",
      value: member.lastLoginAt ? dateTime.format(member.lastLoginAt) : "Never signed in",
    },
    {
      label: "Added",
      labelBn: "যোগ হয়েছে",
      value: dateTime.format(member.createdAt),
    },
  ];

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <Link href="/team" className="text-sm font-medium text-brand-700 hover:underline">
          ← Team &amp; roles
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">{member.fullName}</h1>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusStyle(member.status)}`}
          >
            {member.status}
          </span>
          {isSelf ? (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-ink-600 ring-1 ring-slate-200">
              This is you
            </span>
          ) : null}
          {member.mustChangePassword ? (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
              Password change due
            </span>
          ) : null}
        </div>
        <p className="text-sm text-ink-500">
          সদস্যের ভূমিকা, অ্যাকাউন্টের অবস্থা ও পাসওয়ার্ড এখান থেকে পরিচালনা করুন।
        </p>
      </header>

      {created ? (
        <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-800 ring-1 ring-brand-200">
          Team member created. Share the temporary password privately; they must change it at
          first sign-in.
        </p>
      ) : null}

      <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
        <h2 className="text-base font-semibold">Account</h2>
        <dl className="mt-3 divide-y divide-slate-100">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
              <dt className="text-sm text-ink-500">
                {fact.label} · {fact.labelBn}
              </dt>
              <dd className="break-all text-sm font-medium text-ink-900">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex flex-wrap gap-1">
          {member.roles.map((role) => (
            <span
              key={role.id}
              className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 ring-1 ring-brand-200"
            >
              {role.name}
            </span>
          ))}
        </div>
      </section>

      {canEdit || isSelf ? (
        <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <h2 className="text-base font-semibold">Name, phone and roles</h2>
          <p className="mb-3 mt-1 text-sm text-ink-500">
            {isSelf
              ? "You can update your own name and phone; your roles stay locked."
              : "Changing roles takes effect on their next page load."}
          </p>
          <EditTeamMemberForm
            userId={member.id}
            fullName={member.fullName}
            phone={member.phone}
            roles={roles}
            selected={member.roles.map((role) => role.code)}
            canEditRoles={canEdit}
          />
        </section>
      ) : (
        <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <h2 className="text-base font-semibold">Protected account</h2>
          <p className="mt-1 text-sm text-ink-600">
            Only a Superadmin can change a Superadmin account. Ask the owner if this person&apos;s
            access must change.
          </p>
        </section>
      )}

      {canEdit ? (
        <>
          <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <h2 className="text-base font-semibold">Account status</h2>
            <div className="mt-3">
              <TeamStatusForm
                userId={member.id}
                status={member.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE"}
              />
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <h2 className="text-base font-semibold">Temporary password</h2>
            <p className="mb-3 mt-1 text-sm text-ink-500">
              Sets a new temporary password, unlocks the account and forces a change at the next
              sign-in. The password is never stored in plain text or in the audit log.
            </p>
            <TeamPasswordForm userId={member.id} />
          </section>
        </>
      ) : null}

      {isSelf ? (
        <p className="text-sm text-ink-500">
          To change your own password or manager PIN, open{" "}
          <Link href="/profile" className="font-medium text-brand-700 hover:underline">
            My profile
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}

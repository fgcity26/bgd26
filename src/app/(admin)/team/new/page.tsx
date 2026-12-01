import type { Metadata } from "next";
import Link from "next/link";
import { requirePagePermission } from "@/lib/auth/session";
import { listTeamRoles } from "@/lib/auth/team";
import { CreateTeamMemberForm } from "@/components/team/team-forms";

export const metadata: Metadata = {
  title: "New team member",
  robots: { index: false, follow: false },
};

export default async function NewTeamMemberPage() {
  const session = await requirePagePermission("role.write");
  const roles = await listTeamRoles(session);

  return (
    <div className="space-y-5">
      <header>
        <Link href="/team" className="text-sm font-medium text-brand-700 hover:underline">
          ← Team &amp; roles
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">New team member</h1>
        <p className="mt-1 text-sm text-ink-500">
          নতুন সদস্য যোগ করুন। অস্থায়ী পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলবে; প্রথম প্রবেশে নিজের
          পাসওয়ার্ড বদলাতে হবে।
        </p>
      </header>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
        <CreateTeamMemberForm roles={roles} />
      </section>
    </div>
  );
}

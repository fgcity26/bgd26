"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  createTeamMemberAction,
  resetTeamMemberPasswordAction,
  setTeamMemberStatusAction,
  updateTeamMemberAction,
  type TeamActionState,
} from "@/app/actions/team";

const inputClass =
  "mt-1 block w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

const labelClass = "block text-sm font-medium text-ink-700";

export type RoleOption = {
  code: string;
  name: string;
  description: string | null;
  permissionCount: number;
};

function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-11 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

function FormMessage({ state }: { state: TeamActionState }) {
  return (
    <>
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
    </>
  );
}

function RoleChoices({
  roles,
  selected,
  disabled,
}: {
  roles: RoleOption[];
  selected: string[];
  disabled?: boolean;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className={labelClass}>
        Roles <span className="text-xs font-normal text-ink-500">ভূমিকা</span>
      </legend>
      <p className="text-xs text-ink-500">
        A person can hold more than one role; the permissions are combined. Staff sees the counter
        screens only, Manager sees the shop, and Admin sees everything except deleting users or
        roles.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {roles.map((role) => (
          <label
            key={role.code}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 hover:border-brand-300"
          >
            <input
              type="checkbox"
              name="roleCodes"
              value={role.code}
              defaultChecked={selected.includes(role.code)}
              disabled={disabled}
              className="mt-0.5 size-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink-900">{role.name}</span>
              <span className="block text-xs text-ink-500">
                {role.description ?? "No description."} · {role.permissionCount} permissions
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CreateTeamMemberForm({ roles }: { roles: RoleOption[] }) {
  const [state, formAction] = useActionState<TeamActionState, FormData>(
    createTeamMemberAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <FormMessage state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          <span>
            Full name <span className="text-xs font-normal text-ink-500">পুরো নাম</span>
          </span>
          <input name="fullName" required maxLength={160} className={inputClass} />
        </label>
        <label className={labelClass}>
          <span>
            Email <span className="text-xs font-normal text-ink-500">ইমেইল</span>
          </span>
          <input name="email" type="email" required maxLength={200} className={inputClass} />
          <span className="mt-1 block text-xs font-normal text-ink-500">
            This becomes their sign-in name.
          </span>
        </label>
      </div>

      <label className={labelClass}>
        <span>
          Phone <span className="text-xs font-normal text-ink-500">মোবাইল (ঐচ্ছিক)</span>
        </span>
        <input name="phone" inputMode="tel" maxLength={32} className={inputClass} />
      </label>

      <RoleChoices roles={roles} selected={[]} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          <span>
            Temporary password <span className="text-xs font-normal text-ink-500">অস্থায়ী পাসওয়ার্ড</span>
          </span>
          <input
            name="password"
            type="password"
            required
            autoComplete="new-password"
            className={inputClass}
          />
          <span className="mt-1 block text-xs font-normal text-ink-500">
            At least 10 characters with a letter and a number.
          </span>
        </label>
        <label className={labelClass}>
          <span>
            Confirm password <span className="text-xs font-normal text-ink-500">আবার লিখুন</span>
          </span>
          <input
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
      </div>

      <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-ink-600 ring-1 ring-slate-200">
        The person must choose a new password at their first sign-in. Share the temporary one
        privately and never in a group chat.
      </p>

      <SubmitButton label="Create team member" pendingLabel="Creating…" />
    </form>
  );
}

export function EditTeamMemberForm({
  userId,
  fullName,
  phone,
  roles,
  selected,
  canEditRoles,
}: {
  userId: string;
  fullName: string;
  phone: string | null;
  roles: RoleOption[];
  selected: string[];
  canEditRoles: boolean;
}) {
  const [state, formAction] = useActionState<TeamActionState, FormData>(
    updateTeamMemberAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="userId" value={userId} />
      <FormMessage state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          <span>
            Full name <span className="text-xs font-normal text-ink-500">পুরো নাম</span>
          </span>
          <input
            name="fullName"
            required
            maxLength={160}
            defaultValue={fullName}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          <span>
            Phone <span className="text-xs font-normal text-ink-500">মোবাইল</span>
          </span>
          <input
            name="phone"
            inputMode="tel"
            maxLength={32}
            defaultValue={phone ?? ""}
            className={inputClass}
          />
        </label>
      </div>

      {canEditRoles ? (
        <RoleChoices roles={roles} selected={selected} />
      ) : (
        <>
          {selected.map((code) => (
            <input key={code} type="hidden" name="roleCodes" value={code} />
          ))}
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-ink-600 ring-1 ring-slate-200">
            You cannot change your own roles. Ask another Superadmin if your access must change.
          </p>
        </>
      )}

      <SubmitButton label="Save changes" pendingLabel="Saving…" />
    </form>
  );
}

export function TeamStatusForm({
  userId,
  status,
}: {
  userId: string;
  status: "ACTIVE" | "SUSPENDED";
}) {
  const [state, formAction] = useActionState<TeamActionState, FormData>(
    setTeamMemberStatusAction,
    {},
  );
  const suspending = status === "ACTIVE";

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="status" value={suspending ? "SUSPENDED" : "ACTIVE"} />
      <FormMessage state={state} />
      <p className="text-sm text-ink-600">
        {suspending
          ? "Suspending signs them out immediately. Their history and audit trail stay intact."
          : "Reactivating lets them sign in again and clears any login lock."}
      </p>
      <button
        type="submit"
        className={[
          "min-h-11 rounded-xl px-5 text-sm font-semibold text-white transition-colors",
          suspending ? "bg-red-600 hover:bg-red-700" : "bg-brand-600 hover:bg-brand-700",
        ].join(" ")}
      >
        {suspending ? "Suspend account" : "Reactivate account"}
      </button>
    </form>
  );
}

export function TeamPasswordForm({ userId }: { userId: string }) {
  const [state, formAction] = useActionState<TeamActionState, FormData>(
    resetTeamMemberPasswordAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="userId" value={userId} />
      <FormMessage state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          <span>
            Temporary password <span className="text-xs font-normal text-ink-500">অস্থায়ী পাসওয়ার্ড</span>
          </span>
          <input
            name="newPassword"
            type="password"
            required
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          <span>
            Confirm password <span className="text-xs font-normal text-ink-500">আবার লিখুন</span>
          </span>
          <input
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
      </div>

      <p className="text-xs text-ink-500">
        This also unlocks the account and forces a password change at the next sign-in.
      </p>

      <SubmitButton label="Set temporary password" pendingLabel="Saving…" />
    </form>
  );
}

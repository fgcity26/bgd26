"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { audit } from "@/lib/auth/audit";
import { requestMeta } from "@/lib/auth/request-meta";
import { requirePermission } from "@/lib/auth/session";
import {
  TeamError,
  createTeamMember,
  resetTeamMemberPassword,
  setTeamMemberStatus,
  updateTeamMember,
} from "@/lib/auth/team";

/**
 * Team actions.
 *
 * Every action re-checks `role.write` on the server; the service then applies
 * the ownership rules (who may grant Superadmin, last-owner protection, no
 * self-suspension). Passwords are hashed inside the service and never written
 * to the audit trail.
 */
export type TeamActionState = {
  error?: string;
  success?: string;
};

const createSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  email: z.string().trim().min(1).max(200),
  phone: z.string().trim().max(32).optional(),
  password: z.string().min(1).max(200),
  confirmPassword: z.string().min(1).max(200),
});

const updateSchema = z.object({
  userId: z.string().trim().min(1),
  fullName: z.string().trim().min(1).max(160),
  phone: z.string().trim().max(32).optional(),
});

const statusSchema = z.object({
  userId: z.string().trim().min(1),
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

const passwordSchema = z.object({
  userId: z.string().trim().min(1),
  newPassword: z.string().min(1).max(200),
  confirmPassword: z.string().min(1).max(200),
});

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function roleCodes(formData: FormData): string[] {
  return formData
    .getAll("roleCodes")
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
}

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the highlighted fields.";
}

function explain(error: unknown): string {
  if (error instanceof TeamError) return error.message;
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return "That email or phone number is already in use.";
  }
  console.error("[team] action failed", error);
  return "Could not save the changes. Try again.";
}

export async function createTeamMemberAction(
  _previous: TeamActionState,
  formData: FormData,
): Promise<TeamActionState> {
  const session = await requirePermission("role.write");

  const parsed = createSchema.safeParse({
    fullName: text(formData, "fullName"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    password: text(formData, "password"),
    confirmPassword: text(formData, "confirmPassword"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const codes = roleCodes(formData);
  if (codes.length === 0) return { error: "Choose at least one role." };

  const { fullName, email, phone, password, confirmPassword } = parsed.data;
  if (password !== confirmPassword) {
    return { error: "The temporary password and confirmation do not match." };
  }

  let userId: string;
  try {
    userId = await createTeamMember(session, {
      fullName,
      email,
      phone: phone || null,
      password,
      roleCodes: codes,
    });
  } catch (error) {
    return { error: explain(error) };
  }

  await audit({
    actorUserId: session.user.id,
    action: "team.user.created",
    entityType: "user",
    entityId: userId,
    metadata: { email, roleCodes: codes },
    ...(await requestMeta()),
  });

  revalidatePath("/team");
  redirect(`/team/${userId}?created=1`);
}

export async function updateTeamMemberAction(
  _previous: TeamActionState,
  formData: FormData,
): Promise<TeamActionState> {
  const session = await requirePermission("role.write");

  const parsed = updateSchema.safeParse({
    userId: text(formData, "userId"),
    fullName: text(formData, "fullName"),
    phone: text(formData, "phone"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const codes = roleCodes(formData);
  if (codes.length === 0) return { error: "Choose at least one role." };

  try {
    await updateTeamMember(session, {
      userId: parsed.data.userId,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone || null,
      roleCodes: codes,
    });
  } catch (error) {
    return { error: explain(error) };
  }

  await audit({
    actorUserId: session.user.id,
    action: "team.user.updated",
    entityType: "user",
    entityId: parsed.data.userId,
    metadata: { roleCodes: codes },
    ...(await requestMeta()),
  });

  revalidatePath("/team");
  revalidatePath(`/team/${parsed.data.userId}`);
  return { success: "Team member updated." };
}

export async function setTeamMemberStatusAction(
  _previous: TeamActionState,
  formData: FormData,
): Promise<TeamActionState> {
  const session = await requirePermission("role.write");

  const parsed = statusSchema.safeParse({
    userId: text(formData, "userId"),
    status: text(formData, "status"),
  });
  if (!parsed.success) return { error: "Choose suspend or reactivate." };

  try {
    await setTeamMemberStatus(session, parsed.data.userId, parsed.data.status);
  } catch (error) {
    return { error: explain(error) };
  }

  await audit({
    actorUserId: session.user.id,
    action:
      parsed.data.status === "SUSPENDED" ? "team.user.suspended" : "team.user.reactivated",
    entityType: "user",
    entityId: parsed.data.userId,
    ...(await requestMeta()),
  });

  revalidatePath("/team");
  revalidatePath(`/team/${parsed.data.userId}`);
  return {
    success:
      parsed.data.status === "SUSPENDED"
        ? "Account suspended. They lose access immediately."
        : "Account reactivated. They can sign in again.",
  };
}

export async function resetTeamMemberPasswordAction(
  _previous: TeamActionState,
  formData: FormData,
): Promise<TeamActionState> {
  const session = await requirePermission("role.write");

  const parsed = passwordSchema.safeParse({
    userId: text(formData, "userId"),
    newPassword: text(formData, "newPassword"),
    confirmPassword: text(formData, "confirmPassword"),
  });
  if (!parsed.success) return { error: "Enter the temporary password twice." };

  if (parsed.data.newPassword !== parsed.data.confirmPassword) {
    return { error: "The temporary password and confirmation do not match." };
  }

  try {
    await resetTeamMemberPassword(session, parsed.data.userId, parsed.data.newPassword);
  } catch (error) {
    return { error: explain(error) };
  }

  await audit({
    actorUserId: session.user.id,
    action: "team.user.password_reset",
    entityType: "user",
    entityId: parsed.data.userId,
    ...(await requestMeta()),
  });

  revalidatePath(`/team/${parsed.data.userId}`);
  return {
    success:
      "Temporary password set. Share it privately; they must choose a new one at first sign-in.",
  };
}

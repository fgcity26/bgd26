import { normalizeEmail, passwordProblem } from "@/lib/auth/policy";
import { hashSecret } from "@/lib/password";
import { prisma } from "@/lib/db";
import type { StaffSession } from "./session";

/**
 * Team and role management.
 *
 * The rules that matter live here, not in the forms:
 *
 * - only a Superadmin (the `OWNER` role) may assign or edit the Superadmin role;
 * - nobody may change their own roles or suspend themselves;
 * - the last active Superadmin can never be removed, suspended or demoted;
 * - an admin has `role.write` but not `role.delete` or `user.delete`;
 * - a member always keeps at least one role.
 *
 * Guests are anonymous storefront visitors: they have no `users` row and never
 * sign in to the console, so they are intentionally absent from this service.
 */
export class TeamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TeamError";
  }
}

// Display order, most powerful first. Unknown roles fall to the end.
const ROLE_ORDER = ["OWNER", "ADMIN", "MANAGER", "STAFF", "CASHIER", "ACCOUNTANT", "STOCK", "CONTENT"];

export type TeamRole = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  permissionCount: number;
};

export type TeamMember = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  status: string;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  roles: Array<{ id: string; code: string; name: string }>;
};

export function roleRank(code: string): number {
  const index = ROLE_ORDER.indexOf(code);
  return index === -1 ? ROLE_ORDER.length : index;
}

function sortRoles<T extends { code: string }>(roles: T[]): T[] {
  return [...roles].sort((a, b) => roleRank(a.code) - roleRank(b.code));
}

function nameProblem(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) return "Enter the person's full name.";
  if (trimmed.length > 160) return "Keep the name under 160 characters.";
  return null;
}

function emailProblem(email: string): string | null {
  if (email.length < 5 || email.length > 200) return "Enter a valid email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
  return null;
}

function phoneProblem(phone: string | null): string | null {
  if (!phone) return null;
  if (phone.length > 32) return "Keep the phone number under 32 characters.";
  if (!/^[0-9+\-()\s]{6,32}$/.test(phone)) return "Use digits, spaces, +, - or brackets for the phone.";
  return null;
}

function cleanRoleCodes(codes: string[]): string[] {
  const unique = [...new Set(codes.map((code) => code.trim()).filter(Boolean))];
  if (unique.length === 0) throw new TeamError("Choose at least one role.");
  return unique;
}

async function requireRoles(codes: string[]): Promise<Array<{ id: string; code: string }>> {
  const roles = await prisma.role.findMany({
    where: { code: { in: codes } },
    select: { id: true, code: true },
  });
  if (roles.length !== codes.length) {
    const known = new Set(roles.map((role) => role.code));
    const missing = codes.filter((code) => !known.has(code));
    throw new TeamError(`Unknown role: ${missing.join(", ")}`);
  }
  return roles;
}

function actorIsOwner(actor: StaffSession): boolean {
  return actor.roles.includes("OWNER");
}

function assertPermission(actor: StaffSession): void {
  if (!actor.permissions.has("role.write")) {
    throw new TeamError("You do not have permission to manage the team.");
  }
}

function assertCanAssign(actor: StaffSession, roleCodes: string[]): void {
  if (roleCodes.includes("OWNER") && !actorIsOwner(actor)) {
    throw new TeamError("Only a Superadmin can grant the Superadmin role.");
  }
}

function assertCanManage(actor: StaffSession, target: { roles: Array<{ code: string }> }): void {
  if (target.roles.some((role) => role.code === "OWNER") && !actorIsOwner(actor)) {
    throw new TeamError("Only a Superadmin can change a Superadmin account.");
  }
}

async function ensureAnotherActiveOwner(excludeUserId: string): Promise<void> {
  const remaining = await prisma.user.count({
    where: {
      id: { not: excludeUserId },
      deletedAt: null,
      status: "ACTIVE",
      userRoles: { some: { role: { code: "OWNER" } } },
    },
  });
  if (remaining === 0) {
    throw new TeamError("At least one active Superadmin must remain.");
  }
}

/** Every role with its permission count, in display order. */
export async function listRoleSummaries(): Promise<TeamRole[]> {
  const roles = await prisma.role.findMany({
    select: {
      id: true,
      code: true,
      name: true,
      description: true,
      _count: { select: { permissions: true } },
    },
  });

  return sortRoles(roles).map((role) => ({
    id: role.id,
    code: role.code,
    name: role.name,
    description: role.description,
    permissionCount: role._count.permissions,
  }));
}

/** Roles that may be offered in a form. Admins do not see Superadmin. */
export async function listTeamRoles(actor: StaffSession): Promise<TeamRole[]> {
  const roles = await listRoleSummaries();
  return roles.filter((role) => role.code !== "OWNER" || actorIsOwner(actor));
}

export async function listTeamMembers(): Promise<TeamMember[]> {
  const members = await prisma.user.findMany({
    // A user with no role is a system row (for example the storefront sales
    // channel), not a person who can sign in to the console.
    where: { deletedAt: null, userRoles: { some: {} } },
    orderBy: [{ status: "asc" }, { fullName: "asc" }],
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      status: true,
      mustChangePassword: true,
      lastLoginAt: true,
      createdAt: true,
      userRoles: {
        select: { role: { select: { id: true, code: true, name: true } } },
      },
    },
  });

  return members.map((member) => ({
    ...member,
    roles: sortRoles(member.userRoles.map((row) => row.role)),
  }));
}

export async function getTeamMember(id: string): Promise<TeamMember | null> {
  const member = await prisma.user.findFirst({
    where: { id, deletedAt: null, userRoles: { some: {} } },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      status: true,
      mustChangePassword: true,
      lastLoginAt: true,
      createdAt: true,
      userRoles: {
        select: { role: { select: { id: true, code: true, name: true } } },
      },
    },
  });
  if (!member) return null;
  return { ...member, roles: sortRoles(member.userRoles.map((row) => row.role)) };
}

export async function createTeamMember(
  actor: StaffSession,
  input: {
    fullName: string;
    email: string;
    phone?: string | null;
    password: string;
    roleCodes: string[];
  },
): Promise<string> {
  assertPermission(actor);

  const fullName = input.fullName.trim();
  const problem = nameProblem(fullName);
  if (problem) throw new TeamError(problem);

  const email = normalizeEmail(input.email);
  const emailIssue = emailProblem(email);
  if (emailIssue) throw new TeamError(emailIssue);

  const phone = input.phone?.trim() || null;
  const phoneIssue = phoneProblem(phone);
  if (phoneIssue) throw new TeamError(phoneIssue);

  const passwordIssue = passwordProblem(input.password);
  if (passwordIssue) throw new TeamError(passwordIssue);

  const roleCodes = cleanRoleCodes(input.roleCodes);
  assertCanAssign(actor, roleCodes);
  const roles = await requireRoles(roleCodes);

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, deletedAt: true },
  });
  if (existing) {
    throw new TeamError(
      existing.deletedAt
        ? "A closed account uses that email. Choose another address."
        : "An account with that email already exists.",
    );
  }

  if (phone) {
    const phoneTaken = await prisma.user.findUnique({ where: { phone }, select: { id: true } });
    if (phoneTaken) throw new TeamError("That phone number is already on another account.");
  }

  const created = await prisma.user.create({
    data: {
      email,
      fullName,
      phone,
      passwordHash: await hashSecret(input.password),
      // The person must pick their own password before reaching any other
      // screen, so a temporary password never becomes permanent.
      mustChangePassword: true,
      status: "ACTIVE",
      userRoles: {
        create: roles.map((role) => ({ roleId: role.id, assignedByUserId: actor.user.id })),
      },
    },
    select: { id: true },
  });

  return created.id;
}

export async function updateTeamMember(
  actor: StaffSession,
  input: {
    userId: string;
    fullName: string;
    phone?: string | null;
    roleCodes: string[];
  },
): Promise<void> {
  assertPermission(actor);

  const target = await prisma.user.findFirst({
    where: { id: input.userId, deletedAt: null, userRoles: { some: {} } },
    select: {
      id: true,
      status: true,
      phone: true,
      userRoles: { select: { role: { select: { id: true, code: true } } } },
    },
  });
  if (!target) throw new TeamError("That team member no longer exists.");

  const currentRoles = target.userRoles.map((row) => row.role);
  assertCanManage(actor, { roles: currentRoles });

  const fullName = input.fullName.trim();
  const problem = nameProblem(fullName);
  if (problem) throw new TeamError(problem);

  const phone = input.phone?.trim() || null;
  const phoneIssue = phoneProblem(phone);
  if (phoneIssue) throw new TeamError(phoneIssue);

  const roleCodes = cleanRoleCodes(input.roleCodes);
  const currentCodes = new Set(currentRoles.map((role) => role.code));
  const nextCodes = new Set(roleCodes);

  if (input.userId === actor.user.id) {
    const unchanged =
      currentCodes.size === nextCodes.size && [...nextCodes].every((code) => currentCodes.has(code));
    if (!unchanged) throw new TeamError("You cannot change your own roles.");
  }

  assertCanAssign(actor, roleCodes);

  if (
    target.status === "ACTIVE" &&
    currentCodes.has("OWNER") &&
    !nextCodes.has("OWNER")
  ) {
    await ensureAnotherActiveOwner(target.id);
  }

  if (phone && phone !== target.phone) {
    const phoneTaken = await prisma.user.findFirst({
      where: { phone, id: { not: target.id } },
      select: { id: true },
    });
    if (phoneTaken) throw new TeamError("That phone number is already on another account.");
  }

  const roles = await requireRoles(roleCodes);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: target.id },
      data: { fullName, phone },
    });

    await tx.userRole.deleteMany({
      where: { userId: target.id, roleId: { notIn: roles.map((role) => role.id) } },
    });

    await tx.userRole.createMany({
      data: roles.map((role) => ({
        userId: target.id,
        roleId: role.id,
        assignedByUserId: actor.user.id,
      })),
      skipDuplicates: true,
    });
  });
}

export async function setTeamMemberStatus(
  actor: StaffSession,
  userId: string,
  status: "ACTIVE" | "SUSPENDED",
): Promise<void> {
  assertPermission(actor);

  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null, userRoles: { some: {} } },
    select: {
      id: true,
      status: true,
      userRoles: { select: { role: { select: { code: true } } } },
    },
  });
  if (!target) throw new TeamError("That team member no longer exists.");

  assertCanManage(actor, { roles: target.userRoles.map((row) => row.role) });
  if (userId === actor.user.id) throw new TeamError("You cannot suspend your own account.");

  if (status === "SUSPENDED" && target.status === "ACTIVE" && target.userRoles.some((row) => row.role.code === "OWNER")) {
    await ensureAnotherActiveOwner(target.id);
  }

  await prisma.user.update({
    where: { id: target.id },
    data:
      status === "SUSPENDED"
        ? { status }
        : { status, failedLoginCount: 0, lockedUntil: null },
  });
}

export async function resetTeamMemberPassword(
  actor: StaffSession,
  userId: string,
  newPassword: string,
): Promise<void> {
  assertPermission(actor);

  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null, userRoles: { some: {} } },
    select: {
      id: true,
      userRoles: { select: { role: { select: { code: true } } } },
    },
  });
  if (!target) throw new TeamError("That team member no longer exists.");

  assertCanManage(actor, { roles: target.userRoles.map((row) => row.role) });
  if (userId === actor.user.id) {
    throw new TeamError("Use My profile to change your own password.");
  }

  const problem = passwordProblem(newPassword);
  if (problem) throw new TeamError(problem);

  await prisma.user.update({
    where: { id: target.id },
    data: {
      passwordHash: await hashSecret(newPassword),
      mustChangePassword: true,
      failedLoginCount: 0,
      lockedUntil: null,
    },
  });
}

import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { loadAccess } from "../src/lib/auth/permissions";
import type { StaffSession } from "../src/lib/auth/session";
import {
  TeamError,
  createTeamMember,
  getTeamMember,
  listTeamRoles,
  resetTeamMemberPassword,
  setTeamMemberStatus,
  updateTeamMember,
} from "../src/lib/auth/team";
import { verifySecret } from "../src/lib/password";
import { prisma } from "../src/lib/db";

const run = randomBytes(4).toString("hex");
const emailFor = (label: string) => `test-team-${label}-${run}@example.test`;
const password = "CounterPass2026";

const createdUserIds: string[] = [];

async function sessionFor(roleCode: string, label = roleCode.toLowerCase()): Promise<StaffSession> {
  const role = await prisma.role.findUniqueOrThrow({
    where: { code: roleCode },
    select: { id: true },
  });
  const email = emailFor(label);
  const user = await prisma.user.create({
    data: {
      email,
      fullName: `Team ${label}`,
      userRoles: { create: [{ roleId: role.id }] },
    },
    select: { id: true },
  });
  createdUserIds.push(user.id);

  const access = await loadAccess(user.id);
  return {
    ...access,
    token: {
      v: 1,
      userId: user.id,
      email,
      provider: "local",
      issuedAt: Math.floor(Date.now() / 1000),
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
    },
    user: {
      id: user.id,
      email,
      fullName: `Team ${label}`,
      phone: null,
      locale: "bn",
      status: "ACTIVE",
      mustChangePassword: false,
      managerPinHash: null,
      managerPinUpdatedAt: null,
      lastLoginAt: null,
    },
  } as StaffSession;
}

test.after(async () => {
  if (createdUserIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  }
  await prisma.$disconnect();
});

test("the five access levels are seeded with the right ceilings", async () => {
  const roles = await prisma.role.findMany({
    select: {
      code: true,
      name: true,
      permissions: { select: { permission: { select: { code: true } } } },
    },
  });
  const byCode = new Map(roles.map((role) => [role.code, role]));
  const permissionCodes = (code: string) =>
    new Set(byCode.get(code)?.permissions.map((row) => row.permission.code) ?? []);

  const owner = byCode.get("OWNER");
  assert.ok(owner, "OWNER must be seeded");
  assert.equal(owner.name, "Superadmin");
  assert.equal(permissionCodes("OWNER").size, 126);

  const admin = byCode.get("ADMIN");
  assert.ok(admin, "ADMIN must be seeded");
  assert.equal(admin.name, "Admin");
  assert.equal(permissionCodes("ADMIN").has("role.write"), true);
  assert.equal(permissionCodes("ADMIN").has("user.write"), true);
  assert.equal(permissionCodes("ADMIN").has("role.delete"), false);
  assert.equal(permissionCodes("ADMIN").has("user.delete"), false);

  const staff = permissionCodes("STAFF");
  const cashier = permissionCodes("CASHIER");
  assert.ok(byCode.get("STAFF"), "STAFF must be seeded");
  assert.deepEqual([...staff].sort(), [...cashier].sort());
  assert.equal(staff.has("pos.write"), true);
  assert.equal(staff.has("role.write"), false);

  assert.equal(byCode.has("GUEST"), false, "Guests are anonymous and have no role row");
});

test("an admin can create staff who must change their temporary password", async () => {
  const admin = await sessionFor("ADMIN", "actor-admin");
  const email = emailFor("new-staff");

  const userId = await createTeamMember(admin, {
    fullName: "New Counter Staff",
    email,
    phone: null,
    password,
    roleCodes: ["STAFF"],
  });
  createdUserIds.push(userId);

  const member = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      email: true,
      status: true,
      mustChangePassword: true,
      passwordHash: true,
      userRoles: { select: { role: { select: { code: true } } } },
    },
  });

  assert.equal(member.email, email);
  assert.equal(member.status, "ACTIVE");
  assert.equal(member.mustChangePassword, true);
  assert.deepEqual(member.userRoles.map((row) => row.role.code), ["STAFF"]);
  assert.ok(member.passwordHash);
  assert.equal(await verifySecret(password, member.passwordHash), true);

  const options = await listTeamRoles(admin);
  assert.equal(options.some((role) => role.code === "OWNER"), false, "Admin cannot offer Superadmin");

  await assert.rejects(
    createTeamMember(admin, {
      fullName: "Second Admin",
      email,
      phone: null,
      password,
      roleCodes: ["STAFF"],
    }),
    (error: unknown) => error instanceof TeamError && /already exists/.test(error.message),
  );
});

test("only a superadmin can grant or edit the superadmin level", async () => {
  const admin = await sessionFor("ADMIN", "guard-admin");
  const owner = await prisma.user.findFirstOrThrow({
    where: { email: "owner@bgd26.com", deletedAt: null },
    select: { id: true, fullName: true, userRoles: { select: { role: { select: { code: true } } } } },
  });

  await assert.rejects(
    createTeamMember(admin, {
      fullName: "Rogue Owner",
      email: emailFor("rogue-owner"),
      phone: null,
      password,
      roleCodes: ["OWNER"],
    }),
    (error: unknown) => error instanceof TeamError && /Only a Superadmin/.test(error.message),
  );

  await assert.rejects(
    updateTeamMember(admin, {
      userId: owner.id,
      fullName: owner.fullName,
      phone: null,
      roleCodes: owner.userRoles.map((row) => row.role.code),
    }),
    (error: unknown) => error instanceof TeamError && /Only a Superadmin/.test(error.message),
  );

  await assert.rejects(
    setTeamMemberStatus(admin, owner.id, "SUSPENDED"),
    (error: unknown) => error instanceof TeamError && /Only a Superadmin/.test(error.message),
  );

  await assert.rejects(
    resetTeamMemberPassword(admin, owner.id, "AnotherPass2026"),
    (error: unknown) => error instanceof TeamError && /Only a Superadmin/.test(error.message),
  );

  const staff = await sessionFor("STAFF", "guard-staff");
  await assert.rejects(
    createTeamMember(staff, {
      fullName: "No Permission",
      email: emailFor("staff-created"),
      phone: null,
      password,
      roleCodes: ["STAFF"],
    }),
    (error: unknown) => error instanceof TeamError && /permission/.test(error.message),
  );
});

test("roles, suspension, reactivation and password reset obey the team rules", async () => {
  const admin = await sessionFor("ADMIN", "manage-admin");
  const target = await createTeamMember(admin, {
    fullName: "Manageable Member",
    email: emailFor("manageable"),
    phone: null,
    password,
    roleCodes: ["STAFF"],
  });
  createdUserIds.push(target);

  await updateTeamMember(admin, {
    userId: target,
    fullName: "Manageable Member",
    phone: null,
    roleCodes: ["MANAGER", "STAFF"],
  });

  let member = await getTeamMember(target);
  assert.deepEqual(member?.roles.map((role) => role.code), ["MANAGER", "STAFF"]);

  await setTeamMemberStatus(admin, target, "SUSPENDED");
  assert.equal((await getTeamMember(target))?.status, "SUSPENDED");

  await setTeamMemberStatus(admin, target, "ACTIVE");
  assert.equal((await getTeamMember(target))?.status, "ACTIVE");

  const newPassword = "FreshCounter2026";
  await resetTeamMemberPassword(admin, target, newPassword);
  const afterReset = await prisma.user.findUniqueOrThrow({
    where: { id: target },
    select: { passwordHash: true, mustChangePassword: true },
  });
  assert.equal(afterReset.mustChangePassword, true);
  assert.ok(afterReset.passwordHash);
  assert.equal(await verifySecret(newPassword, afterReset.passwordHash), true);

  await assert.rejects(
    updateTeamMember(admin, {
      userId: admin.user.id,
      fullName: admin.user.fullName,
      phone: null,
      roleCodes: ["STAFF"],
    }),
    (error: unknown) => error instanceof TeamError && /your own roles/.test(error.message),
  );

  await assert.rejects(
    setTeamMemberStatus(admin, admin.user.id, "SUSPENDED"),
    (error: unknown) => error instanceof TeamError && /your own account/.test(error.message),
  );

  await assert.rejects(
    updateTeamMember(admin, {
      userId: target,
      fullName: "Manageable Member",
      phone: null,
      roleCodes: [],
    }),
    (error: unknown) => error instanceof TeamError && /at least one role/.test(error.message),
  );

  // A Superadmin may be demoted only while another active Superadmin remains.
  const ownerA = await sessionFor("OWNER", "demote-a");
  const ownerB = await sessionFor("OWNER", "demote-b");
  await updateTeamMember(ownerA, {
    userId: ownerB.user.id,
    fullName: ownerB.user.fullName,
    phone: null,
    roleCodes: ["ADMIN"],
  });
  member = await getTeamMember(ownerB.user.id);
  assert.deepEqual(member?.roles.map((role) => role.code), ["ADMIN"]);
});

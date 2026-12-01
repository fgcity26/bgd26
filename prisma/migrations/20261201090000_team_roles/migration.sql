-- Team & roles: Superadmin (the existing OWNER role), Admin and Staff.
--
-- The permission catalogue is seeded by `prisma/seed.ts`; this migration only
-- wires the new roles to codes that already exist, so it is safe to run before
-- or after a seed. Every statement is idempotent.

-- OWNER keeps its code (sessions, tests and guards depend on it) and only the
-- display name changes.
UPDATE "roles"
SET
    "name" = 'Superadmin',
    "description" = 'Full control over the business, its people and its settings.',
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "code" = 'OWNER';

-- Admin: everything except deleting a role or a user. Service guards stop an
-- admin from touching the Superadmin even though it holds role.write.
INSERT INTO "roles" ("id", "code", "name", "description", "isSystem", "createdAt", "updatedAt")
VALUES
    ('role_admin_team_20261201', 'ADMIN', 'Admin',
     'Administrative control; cannot delete roles or users.',
     true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('role_staff_team_20261201', 'STAFF', 'Staff',
     'Counter sales, customers and payment capture.',
     true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO UPDATE SET
    "name" = EXCLUDED."name",
    "description" = EXCLUDED."description",
    "updatedAt" = CURRENT_TIMESTAMP;

-- Admin grants: every seeded permission except role.delete and user.delete.
INSERT INTO "role_permissions" ("roleId", "permissionId")
SELECT r."id", p."id"
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r."code" = 'ADMIN'
  AND p."code" NOT IN ('role.delete', 'user.delete')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- Remove anything an earlier seed may have granted beyond the admin ceiling.
DELETE FROM "role_permissions" rp
USING "roles" r, "permissions" p
WHERE rp."roleId" = r."id"
  AND rp."permissionId" = p."id"
  AND r."code" = 'ADMIN'
  AND p."code" IN ('role.delete', 'user.delete');

-- Staff grants: exactly the counter set shared with Cashier.
INSERT INTO "role_permissions" ("roleId", "permissionId")
SELECT r."id", p."id"
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r."code" = 'STAFF'
  AND p."code" IN (
    'order.read', 'order.write', 'product.read', 'inventory.read',
    'customer.read', 'customer.write', 'pos.read', 'pos.write', 'ai.read',
    'payment.read', 'payment.write', 'refund.write', 'shipment.read'
  )
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

DELETE FROM "role_permissions" rp
USING "roles" r, "permissions" p
WHERE rp."roleId" = r."id"
  AND rp."permissionId" = p."id"
  AND r."code" = 'STAFF'
  AND p."code" NOT IN (
    'order.read', 'order.write', 'product.read', 'inventory.read',
    'customer.read', 'customer.write', 'pos.read', 'pos.write', 'ai.read',
    'payment.read', 'payment.write', 'refund.write', 'shipment.read'
  );

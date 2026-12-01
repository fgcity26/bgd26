/**
 * Human labels for role codes.
 *
 * The database keeps `OWNER` as the code because sessions, guards, tests and
 * migrations depend on it; the interface calls that level "Superadmin". New
 * roles are listed here so a profile or error screen never shows a raw code.
 */
const ROLE_LABELS: Record<string, string> = {
  OWNER: "Superadmin",
  ADMIN: "Admin",
  MANAGER: "Manager",
  STAFF: "Staff",
  CASHIER: "Cashier",
  ACCOUNTANT: "Accountant",
  STOCK: "Stock keeper",
  CONTENT: "Content editor",
};

export function roleLabel(code: string): string {
  return ROLE_LABELS[code] ?? code;
}

export function roleLabels(codes: readonly string[]): string {
  return codes.map(roleLabel).join(", ");
}

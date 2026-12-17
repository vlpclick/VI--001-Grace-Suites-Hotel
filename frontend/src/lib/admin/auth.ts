export function parseAdminEmails(): Set<string> {
  const raw = [process.env.ADMIN_EMAILS, process.env.ADMIN_EMAIL]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .join(',');

  return new Set(
    raw
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAdminMetadataRole(appMetadata?: Record<string, unknown> | null): boolean {
  const role = appMetadata?.role;
  if (typeof role !== 'string') return false;
  const normalized = role.trim().toLowerCase();
  return normalized === 'admin' || normalized === 'staff';
}

export function isAllowlistedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return parseAdminEmails().has(email.trim().toLowerCase());
}

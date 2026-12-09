import type { User } from "@clerk/nextjs/server";

export type AdminAccessStatus = "allowed" | "restricted" | "blocked";

export interface AdminAccessEvaluation {
  allowed: boolean;
  status: AdminAccessStatus;
  reason: string;
  roleLabel: string;
}

export interface AdminAccessPolicy {
  mode: "open" | "restricted";
  allowedEmails: string[];
  requireRole: boolean;
}

/**
 * Reads optional admin access restrictions from environment variables.
 * - ADMIN_ALLOWED_EMAILS: comma-separated email addresses allowed into the panel
 * - ADMIN_REQUIRE_ROLE: when "true", requires publicMetadata.role === "admin" | "superadmin" or isAdmin === true
 */
export function getAdminAccessPolicy(): AdminAccessPolicy {
  const rawEmails = process.env.ADMIN_ALLOWED_EMAILS ?? "";
  const allowedEmails = rawEmails
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  const requireRole = process.env.ADMIN_REQUIRE_ROLE === "true";
  const mode =
    allowedEmails.length > 0 || requireRole ? "restricted" : "open";

  return { mode, allowedEmails, requireRole };
}

function getMetadataRole(user: User): string | null {
  const metadata = user.publicMetadata as Record<string, unknown> | undefined;
  if (!metadata) return null;
  if (typeof metadata.role === "string" && metadata.role.trim().length > 0) {
    return metadata.role.trim();
  }
  if (metadata.isAdmin === true) {
    return "admin";
  }
  return null;
}

function hasAdminRole(role: string | null): boolean {
  if (!role) return false;
  const normalized = role.toLowerCase();
  return normalized === "admin" || normalized === "superadmin";
}

function matchesEmailAllowlist(
  user: User,
  allowedEmails: string[],
  instanceAllowlist?: Set<string>
): boolean {
  const userEmails = user.emailAddresses.map((e) =>
    e.emailAddress.trim().toLowerCase()
  );

  if (userEmails.some((email) => allowedEmails.includes(email))) {
    return true;
  }

  if (instanceAllowlist && instanceAllowlist.size > 0) {
    return userEmails.some((email) => {
      if (instanceAllowlist.has(email)) return true;
      const domain = email.split("@")[1];
      return Boolean(domain && instanceAllowlist.has(`*@${domain}`));
    });
  }

  return false;
}

/**
 * Evaluates whether a Clerk user is allowed to sign in to this admin panel.
 */
export function evaluateUserAdminAccess(
  user: User,
  policy: AdminAccessPolicy = getAdminAccessPolicy(),
  instanceAllowlist?: Set<string>
): AdminAccessEvaluation {
  const metadataRole = getMetadataRole(user);
  const roleLabel = metadataRole ?? "member";

  if (user.banned) {
    return {
      allowed: false,
      status: "blocked",
      reason: "Banned in Clerk",
      roleLabel,
    };
  }

  if (user.locked) {
    return {
      allowed: false,
      status: "blocked",
      reason: "Account locked",
      roleLabel,
    };
  }

  if (user.deprovisioned) {
    return {
      allowed: false,
      status: "blocked",
      reason: "Deprovisioned",
      roleLabel,
    };
  }

  if (policy.mode === "open") {
    return {
      allowed: true,
      status: "allowed",
      reason: hasAdminRole(metadataRole)
        ? `Active (${metadataRole})`
        : "Active Clerk user",
      roleLabel,
    };
  }

  const isRoleAuthorized = hasAdminRole(metadataRole);
  const isEmailAuthorized = matchesEmailAllowlist(
    user,
    policy.allowedEmails,
    instanceAllowlist
  );

  if (policy.requireRole && !isRoleAuthorized) {
    return {
      allowed: false,
      status: "restricted",
      reason: "Missing admin role",
      roleLabel,
    };
  }

  if (policy.allowedEmails.length > 0 && !isEmailAuthorized && !isRoleAuthorized) {
    return {
      allowed: false,
      status: "restricted",
      reason: "Not in admin allowlist",
      roleLabel,
    };
  }

  return {
    allowed: true,
    status: "allowed",
    reason: isRoleAuthorized ? `Admin role (${metadataRole})` : "Allowlisted email",
    roleLabel,
  };
}

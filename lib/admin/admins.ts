import { clerkClient, currentUser, type User } from "@clerk/nextjs/server";
import {
  evaluateUserAdminAccess,
  getAdminAccessPolicy,
  type AdminAccessEvaluation,
  type AdminAccessPolicy,
} from "./access";

export interface AdminRecord {
  id: string;
  fullName: string;
  primaryEmail: string | null;
  emailVerified: boolean;
  username: string | null;
  imageUrl: string;
  createdAt: number;
  lastSignInAt: number | null;
  lastActiveAt: number | null;
  twoFactorEnabled: boolean;
  banned: boolean;
  locked: boolean;
  deprovisioned: boolean;
  access: AdminAccessEvaluation;
}

export interface AdminsDirectoryResult {
  admins: AdminRecord[];
  totalCount: number;
  policy: AdminAccessPolicy;
  instanceAllowlistCount: number;
  error: string | null;
}

function formatAdminName(admin: User): string {
  const full = [admin.firstName, admin.lastName].filter(Boolean).join(" ").trim();
  if (full) return full;
  if (admin.username) return admin.username;
  const primary = admin.emailAddresses.find(
    (e) => e.id === admin.primaryEmailAddressId
  );
  if (primary?.emailAddress) return primary.emailAddress.split("@")[0];
  return "Unnamed Admin";
}

function mapClerkUserToAdminRecord(
  admin: User,
  policy: AdminAccessPolicy,
  instanceAllowlist: Set<string>
): AdminRecord {
  const primaryEmailObj =
    admin.emailAddresses.find((e) => e.id === admin.primaryEmailAddressId) ??
    admin.emailAddresses[0] ??
    null;

  return {
    id: admin.id,
    fullName: formatAdminName(admin),
    primaryEmail: primaryEmailObj?.emailAddress ?? null,
    emailVerified: primaryEmailObj?.verification?.status === "verified",
    username: admin.username,
    imageUrl: admin.imageUrl,
    createdAt: admin.createdAt,
    lastSignInAt: admin.lastSignInAt,
    lastActiveAt: admin.lastActiveAt,
    twoFactorEnabled: admin.twoFactorEnabled,
    banned: admin.banned,
    locked: admin.locked,
    deprovisioned: admin.deprovisioned,
    access: evaluateUserAdminAccess(admin, policy, instanceAllowlist),
  };
}

async function fetchInstanceAllowlist(
  client: Awaited<ReturnType<typeof clerkClient>>
): Promise<Set<string>> {
  try {
    const response = await client.allowlistIdentifiers.getAllowlistIdentifierList({
      limit: 100,
    });
    return new Set(
      response.data.map((item) => item.identifier.trim().toLowerCase())
    );
  } catch {
    return new Set();
  }
}

/**
 * Fetches accounts registered in Clerk and evaluates each admin's sign-in
 * eligibility for this admin panel.
 */
export async function getRegisteredAdmins(): Promise<AdminsDirectoryResult> {
  const policy = getAdminAccessPolicy();

  try {
    const client = await clerkClient();
    const [adminsResponse, instanceAllowlist] = await Promise.all([
      client.users.getUserList({ limit: 100, orderBy: "-created_at" }),
      fetchInstanceAllowlist(client),
    ]);

    const admins = adminsResponse.data.map((admin) =>
      mapClerkUserToAdminRecord(admin, policy, instanceAllowlist)
    );

    return {
      admins,
      totalCount: adminsResponse.totalCount,
      policy,
      instanceAllowlistCount: instanceAllowlist.size,
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Unable to load admins from Clerk Backend API.";

    return {
      admins: [],
      totalCount: 0,
      policy,
      instanceAllowlistCount: 0,
      error: message,
    };
  }
}

/**
 * Verifies the currently authenticated Clerk admin against the admin panel policy.
 */
export async function getCurrentAdminSession(): Promise<{
  admin: User | null;
  access: AdminAccessEvaluation | null;
  policy: AdminAccessPolicy;
}> {
  const policy = getAdminAccessPolicy();

  let admin: User | null = null;
  try {
    admin = await currentUser();
  } catch {
    admin = null;
  }

  if (!admin) {
    return { admin: null, access: null, policy };
  }

  let instanceAllowlist: Set<string> | undefined;
  if (policy.mode === "restricted") {
    try {
      const client = await clerkClient();
      instanceAllowlist = await fetchInstanceAllowlist(client);
    } catch {
      instanceAllowlist = undefined;
    }
  }

  return {
    admin,
    access: evaluateUserAdminAccess(admin, policy, instanceAllowlist),
    policy,
  };
}

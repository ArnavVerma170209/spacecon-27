"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { AdminAccessStatus } from "@/lib/admin/access";
import type { AdminRecord } from "@/lib/admin/admins";

interface AdminAdminsTableProps {
  admins: AdminRecord[];
  error: string | null;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(ts: number | null): string {
  if (!ts) return "-";
  return dateFormatter.format(new Date(ts));
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const STATUS_DOT: Record<AdminAccessStatus, string> = {
  allowed: "bg-emerald-500",
  restricted: "bg-amber-500",
  blocked: "bg-rose-500",
};

const STATUS_TEXT: Record<AdminAccessStatus, string> = {
  allowed: "Allowed",
  restricted: "Restricted",
  blocked: "Blocked",
};

export function AdminAdminsTable({ admins, error }: AdminAdminsTableProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter(
      (admin) =>
        admin.fullName.toLowerCase().includes(q) ||
        (admin.primaryEmail?.toLowerCase().includes(q) ?? false) ||
        admin.id.toLowerCase().includes(q)
    );
  }, [admins, query]);

  if (error) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white p-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        Failed to load Clerk admins: {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {admins.length} registered {admins.length === 1 ? "admin" : "admins"}{" "}
          in Clerk
        </p>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter admins..."
            aria-label="Filter admins"
            className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No admins found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="px-4 py-3 font-medium">Admin</th>
                  <th className="px-4 py-3 font-medium">Admin Access</th>
                  <th className="px-4 py-3 font-medium">Last Sign-In</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filtered.map((admin) => (
                  <tr
                    key={admin.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {admin.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={admin.imageUrl}
                            alt={admin.fullName}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            {getInitials(admin.fullName)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                            {admin.fullName}
                          </p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {admin.primaryEmail ?? admin.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${STATUS_DOT[admin.access.status]}`}
                        />
                        <span className="text-zinc-900 dark:text-zinc-100">
                          {STATUS_TEXT[admin.access.status]}
                        </span>
                        {!admin.access.allowed && (
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            ({admin.access.reason})
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs text-zinc-500 whitespace-nowrap dark:text-zinc-400">
                      {formatDate(admin.lastSignInAt)}
                    </td>

                    <td className="px-4 py-3 text-xs text-zinc-500 whitespace-nowrap dark:text-zinc-400">
                      {formatDate(admin.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

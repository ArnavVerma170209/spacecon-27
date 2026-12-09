"use client";

import { SignOutButton } from "@clerk/nextjs";
import { ShieldBan } from "lucide-react";

interface AdminAccessDeniedProps {
  email: string | null;
  reason: string;
}

export function AdminAccessDenied({ email, reason }: AdminAccessDeniedProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
          <ShieldBan className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Access denied
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {email ? (
            <>
              You&apos;re signed in as{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {email}
              </span>
              , but this account doesn&apos;t have access ({reason}).
            </>
          ) : (
            `This account doesn't have access (${reason}).`
          )}
        </p>

        <div className="mt-5">
          <SignOutButton>
            <button
              type="button"
              className="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Sign out and switch account
            </button>
          </SignOutButton>
        </div>
      </div>
    </main>
  );
}

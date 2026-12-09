import { Suspense } from "react";
import Link from "next/link";
import { Show, SignOutButton, SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Create an account
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Use your college mail ID (
          <span className="font-medium text-zinc-800 dark:text-zinc-200">
            @nsut.ac.in
          </span>
          ) only.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-sm animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
        }
      >
        <Show
          when="signed-out"
          fallback={
            <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                You&apos;re already signed in.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href="/admin"
                  className="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Continue to Admin
                </Link>
                <SignOutButton>
                  <button
                    type="button"
                    className="w-full rounded-md border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Sign out and use another mail ID
                  </button>
                </SignOutButton>
              </div>
            </div>
          }
        >
          <SignUp />
        </Show>
      </Suspense>
    </main>
  );
}

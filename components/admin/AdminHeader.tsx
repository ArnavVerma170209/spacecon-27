"use client";

import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";

interface AdminHeaderProps {
  title: string;
  onOpenMobile: () => void;
}

export function AdminHeader({ title, onOpenMobile }: AdminHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 sm:px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="rounded p-1.5 text-zinc-500 hover:text-zinc-900 lg:hidden dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {title}
        </h1>
      </div>

      <UserButton />
    </header>
  );
}

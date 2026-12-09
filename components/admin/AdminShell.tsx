"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { AdminNavItem } from "@/lib/admin/nav";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";

interface AdminShellProps {
  navItems: AdminNavItem[];
  children: ReactNode;
}

export function AdminShell({ navItems, children }: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const activeItem =
    navItems.find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/admin" && pathname.startsWith(`${item.href}/`))
    ) ?? navItems[0];

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <AdminSidebar
        navItems={navItems}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminHeader
          title={activeItem?.label ?? "Admin"}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

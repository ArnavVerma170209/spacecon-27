"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { QrCode, Trophy, Users, X, type LucideIcon } from "lucide-react";
import type { AdminNavIcon, AdminNavItem } from "@/lib/admin/nav";

const NAV_ICONS: Record<AdminNavIcon, LucideIcon> = {
  admins: Users,
  events: Trophy,
  "food-coupons": QrCode,
};

function isNavItemActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href === "/admin") return false;
  return pathname.startsWith(`${href}/`);
}

interface SidebarNavLinkProps {
  item: AdminNavItem;
  isActive: boolean;
  onSelect: () => void;
}

function SidebarNavLink({ item, isActive, onSelect }: SidebarNavLinkProps) {
  const Icon = NAV_ICONS[item.icon];

  return (
    <Link
      href={item.href}
      onClick={onSelect}
      className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
        isActive
          ? "bg-zinc-700 font-medium text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
          : "text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-100 dark:text-zinc-600 dark:hover:bg-zinc-100/70 dark:hover:text-zinc-900"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{item.label}</span>
    </Link>
  );
}

interface AdminSidebarProps {
  navItems: AdminNavItem[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
  title?: string;
  sectionLabel?: string;
  brandHref?: string;
}

export function AdminSidebar({
  navItems,
  mobileOpen,
  onCloseMobile,
  title = "Menu",
  brandHref = "/admin",
}: AdminSidebarProps) {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col border-r border-zinc-800 bg-zinc-950 text-zinc-100 dark:border-zinc-200 dark:bg-white dark:text-zinc-900">
      <div className="flex h-14 items-center justify-between border-b border-zinc-800 px-4 dark:border-zinc-200">
        <Link
          href={brandHref}
          onClick={onCloseMobile}
          className="text-sm font-semibold tracking-tight text-zinc-100 dark:text-zinc-900"
        >
          {title}
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded p-1 text-zinc-400 hover:text-zinc-100 lg:hidden dark:text-zinc-500 dark:hover:text-zinc-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 p-2.5" aria-label="Admin navigation">
        <div className="space-y-0.5">
          {navItems.map((item) => (
            <SidebarNavLink
              key={item.id}
              item={item}
              isActive={isNavItemActive(pathname, item.href)}
              onSelect={onCloseMobile}
            />
          ))}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-56 shrink-0 lg:block">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-56 max-w-[80vw]">{content}</aside>
        </div>
      )}
    </>
  );
}

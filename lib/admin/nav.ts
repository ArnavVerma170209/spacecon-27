export type AdminNavIcon = "admins" | "events" | "food-coupons";

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  icon: AdminNavIcon;
}

/**
 * Modular sidebar navigation configuration.
 * Add new items here as new admin sections are introduced.
 */
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: "admins",
    label: "Admins",
    href: "/admin",
    icon: "admins",
  },
  {
    id: "events",
    label: "Events",
    href: "/admin/events",
    icon: "events",
  },
  {
    id: "food-coupons",
    label: "Food Coupons",
    href: "/admin/food-coupons",
    icon: "food-coupons",
  },
];

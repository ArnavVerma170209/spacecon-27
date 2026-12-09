import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminAdminsTable } from "@/components/admin/AdminAdminsTable";
import { getRegisteredAdmins } from "@/lib/admin/admins";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin | Admins",
  description: "Registered Clerk admins allowed to sign in to the admin panel",
};

async function AdminAdminsContent() {
  const { admins, error } = await getRegisteredAdmins();
  return <AdminAdminsTable admins={admins} error={error} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="h-48 animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
      }
    >
      <AdminAdminsContent />
    </Suspense>
  );
}

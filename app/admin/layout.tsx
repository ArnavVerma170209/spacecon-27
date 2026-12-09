import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_NAV_ITEMS } from "@/lib/admin/nav";
import { getCurrentAdminSession } from "@/lib/admin/admins";

async function AdminAuthGate({ children }: { children: ReactNode }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const { admin, access } = await getCurrentAdminSession();

  if (!admin || !access) {
    return (
      <AdminAccessDenied
        email={null}
        reason="Could not verify your session"
      />
    );
  }

  if (!access.allowed) {
    const primaryEmail =
      admin.emailAddresses.find((e) => e.id === admin.primaryEmailAddressId)
        ?.emailAddress ??
      admin.emailAddresses[0]?.emailAddress ??
      null;

    return <AdminAccessDenied email={primaryEmail} reason={access.reason} />;
  }

  return <AdminShell navItems={ADMIN_NAV_ITEMS}>{children}</AdminShell>;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
          Verifying admin session...
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}

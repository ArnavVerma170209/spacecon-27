import { Suspense } from "react";
import type { Metadata } from "next";
import { FoodCouponsWorkspace } from "@/components/admin/food-coupons/FoodCouponsWorkspace";
import { getFoodCouponsDashboardData } from "@/lib/admin/food-coupons";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin | Food Coupons",
  description: "Send and scan QR food coupons for registered participants",
};

async function FoodCouponsContent() {
  const initialData = await getFoodCouponsDashboardData();
  return <FoodCouponsWorkspace initialData={initialData} />;
}

export default function AdminFoodCouponsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
      }
    >
      <FoodCouponsContent />
    </Suspense>
  );
}

import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import {
  getFoodCouponsDashboardData,
  resetFoodCouponSystem,
} from "@/lib/admin/food-coupons";

export async function DELETE() {
  const { admin, access } = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!access?.allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await resetFoodCouponSystem();
  const dashboard = await getFoodCouponsDashboardData();
  return NextResponse.json(dashboard);
}

import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import {
  getFoodCouponsDashboardData,
  updateFoodCouponStatus,
  type FoodCouponStatus,
} from "@/lib/admin/food-coupons";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, access } = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!access?.allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: FoodCouponStatus };

  if (!body.status || !["issued", "redeemed", "revoked"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  await updateFoodCouponStatus(id, body.status);
  const dashboard = await getFoodCouponsDashboardData();
  return NextResponse.json(dashboard);
}

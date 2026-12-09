import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import { verifyAndRedeemFoodCoupon } from "@/lib/admin/food-coupons";

function getAdminEmail(
  admin: NonNullable<Awaited<ReturnType<typeof getCurrentAdminSession>>["admin"]>
): string {
  return (
    admin.emailAddresses.find((e) => e.id === admin.primaryEmailAddressId)
      ?.emailAddress ??
    admin.emailAddresses[0]?.emailAddress ??
    admin.id
  );
}

export async function POST(request: Request) {
  const { admin, access } = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!access?.allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as { code?: string };
  const result = await verifyAndRedeemFoodCoupon(
    body.code ?? "",
    getAdminEmail(admin)
  );

  return NextResponse.json(result);
}

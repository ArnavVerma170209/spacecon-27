import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import { sendFoodCouponEmail } from "@/lib/admin/email/send-coupon-email";
import { getFixedEventBySlug } from "@/lib/admin/events";
import {
  getCouponWithCampaignById,
  getFoodCouponsDashboardData,
  markCouponResent,
} from "@/lib/admin/food-coupons";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, access } = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!access?.allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    return NextResponse.json(
      { error: "Missing RESEND_API_KEY in .env.local." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const record = await getCouponWithCampaignById(id);
  if (!record) {
    return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
  }

  if (record.coupon.status === "revoked") {
    return NextResponse.json(
      { error: "Cannot resend a revoked coupon." },
      { status: 400 }
    );
  }

  const { coupon, campaign } = record;
  const eventName =
    getFixedEventBySlug(coupon.eventSlug)?.name ?? coupon.eventSlug;

  const delivery = await sendFoodCouponEmail({
    resendApiKey,
    to: coupon.participantEmail,
    subject: campaign?.subject ?? `Your ${coupon.campaignTitle} QR Coupon`,
    participantName: coupon.participantName,
    teamName: coupon.teamName || coupon.participantName,
    eventName,
    campaignTitle: coupon.campaignTitle,
    customMessage:
      campaign?.customMessage ||
      "Present this QR code at the food counter to claim your meal.",
    accentColor: campaign?.accentColor || "#18181b",
    token: coupon.token,
    shortCode: coupon.shortCode,
  });

  await markCouponResent(coupon.id, delivery.ok ? "sent" : "failed");
  const dashboard = await getFoodCouponsDashboardData();

  if (!delivery.ok) {
    return NextResponse.json(
      {
        error: delivery.errorMessage ?? "Failed to resend email",
        ...dashboard,
      },
      { status: 502 }
    );
  }

  return NextResponse.json(dashboard);
}

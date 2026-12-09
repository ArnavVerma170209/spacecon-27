import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import { sendFoodCouponEmail } from "@/lib/admin/email/send-coupon-email";
import {
  createFoodCampaign,
  getCouponsForMealKey,
  getFoodCouponsDashboardData,
  normalizeMealKey,
  upsertFoodCoupon,
} from "@/lib/admin/food-coupons";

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

interface SendRecipientInput {
  eventSlug: string;
  eventName: string;
  regId: string;
  teamName: string;
  name: string;
  email: string;
}

function generateShortCode(): string {
  return `SC-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(request: Request) {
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
      {
        error:
          "Missing RESEND_API_KEY in .env.local. Add it before sending coupon emails.",
      },
      { status: 400 }
    );
  }

  const body = (await request.json()) as {
    title?: string;
    eventSlug?: string;
    subject?: string;
    customMessage?: string;
    accentColor?: string;
    recipients?: SendRecipientInput[];
  };

  const title = body.title?.trim() ?? "";
  const mealKey = normalizeMealKey(title);
  const subject = body.subject?.trim() ?? "";
  const customMessage =
    body.customMessage?.trim() ||
    "Present this QR code at the food counter.";
  const accentColor = body.accentColor?.trim() || "#18181b";
  const eventSlug = body.eventSlug?.trim() || "all";
  const recipients = Array.isArray(body.recipients) ? body.recipients : [];

  if (!title || !mealKey || !subject || recipients.length === 0) {
    return NextResponse.json(
      {
        error:
          "Valid meal title, email subject, and at least one recipient are required.",
      },
      { status: 400 }
    );
  }

  const adminEmail = getAdminEmail(admin);
  const existingByEmail = await getCouponsForMealKey(mealKey);

  const dedupedRecipients = Array.from(
    recipients
      .reduce((map, r) => {
        const email = r.email?.trim().toLowerCase();
        if (email && !map.has(email)) {
          map.set(email, { ...r, email });
        }
        return map;
      }, new Map<string, SendRecipientInput>())
      .values()
  );

  const eligibleRecipients = dedupedRecipients.filter((r) => {
    const existing = existingByEmail.get(r.email);
    if (!existing) return true;
    return existing.emailStatus === "failed" && existing.status !== "revoked";
  });

  const skippedCount = dedupedRecipients.length - eligibleRecipients.length;
  if (eligibleRecipients.length === 0) {
    const dashboard = await getFoodCouponsDashboardData();
    return NextResponse.json({
      sentCount: 0,
      failedCount: 0,
      skippedCount,
      firstErrorMessage: null,
      ...dashboard,
    });
  }

  const campaign = await createFoodCampaign({
    title,
    mealKey,
    eventSlug,
    subject,
    customMessage,
    accentColor,
    sentBy: adminEmail,
  });

  let sentCount = 0;
  let failedCount = 0;
  let firstErrorMessage: string | null = null;

  for (const recipient of eligibleRecipients) {
    const existing = existingByEmail.get(recipient.email);
    const token = existing?.token ?? randomBytes(16).toString("hex");
    const shortCode = existing?.shortCode ?? generateShortCode();

    const delivery = await sendFoodCouponEmail({
      resendApiKey,
      to: recipient.email,
      subject,
      participantName: recipient.name || recipient.teamName || recipient.email,
      teamName: recipient.teamName || recipient.name || "-",
      eventName: recipient.eventName || recipient.eventSlug,
      campaignTitle: title,
      customMessage,
      accentColor,
      token,
      shortCode,
    });

    if (delivery.ok) {
      sentCount += 1;
    } else {
      failedCount += 1;
      firstErrorMessage ??= delivery.errorMessage;
    }

    await upsertFoodCoupon({
      existingId: existing?.id,
      campaignId: campaign.id,
      campaignTitle: title,
      mealKey,
      token,
      shortCode,
      eventSlug: recipient.eventSlug,
      regId: recipient.regId ?? "",
      teamName: recipient.teamName ?? "",
      participantName: recipient.name || recipient.teamName || recipient.email,
      participantEmail: recipient.email,
      emailStatus: delivery.ok ? "sent" : "failed",
      issuedBy: adminEmail,
    });
  }

  const dashboard = await getFoodCouponsDashboardData();
  return NextResponse.json({
    sentCount,
    failedCount,
    skippedCount,
    firstErrorMessage,
    ...dashboard,
  });
}

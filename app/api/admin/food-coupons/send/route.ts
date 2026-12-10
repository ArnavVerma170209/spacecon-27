import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import {
  getMailTransportConfigError,
  sendFoodCouponEmail,
} from "@/lib/admin/email/send-coupon-email";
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
  eventSlugs?: string[];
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

  const configError = getMailTransportConfigError();
  if (configError) {
    return NextResponse.json({ error: configError }, { status: 400 });
  }

  const body = (await request.json()) as {
    title?: string;
    eventSlug?: string;
    subject?: string;
    customMessage?: string;
    accentColor?: string;
    recipients?: SendRecipientInput[];
    skipDashboardRefresh?: boolean;
  };

  const title = body.title?.trim() ?? "";
  const mealKey = normalizeMealKey(title);
  const subject = body.subject?.trim() ?? "";
  const customMessage =
    body.customMessage?.trim() ||
    "Present this QR code at the food counter.";
  const accentColor = "#000000";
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
        if (!email) return map;
        const incomingSlugs =
          Array.isArray(r.eventSlugs) && r.eventSlugs.length > 0
            ? r.eventSlugs
            : [r.eventSlug];
        const prev = map.get(email);
        if (!prev) {
          map.set(email, { ...r, email, eventSlugs: incomingSlugs });
        } else {
          prev.eventSlugs = Array.from(
            new Set([...(prev.eventSlugs ?? []), ...incomingSlugs])
          );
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

  let skippedCount = dedupedRecipients.length - eligibleRecipients.length;
  if (eligibleRecipients.length === 0) {
    if (body.skipDashboardRefresh) {
      return NextResponse.json({
        sentCount: 0,
        failedCount: 0,
        skippedCount,
        firstErrorMessage: null,
      });
    }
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
    const eventSlugs = recipient.eventSlugs ?? [recipient.eventSlug];

    const reserveResult = await upsertFoodCoupon({
      existingId: existing?.id,
      campaignId: campaign.id,
      campaignTitle: title,
      mealKey,
      token,
      shortCode,
      eventSlug: recipient.eventSlug,
      eventSlugs,
      regId: recipient.regId ?? "",
      teamName: recipient.teamName ?? "",
      participantName: recipient.name || recipient.teamName || recipient.email,
      participantEmail: recipient.email,
      emailStatus: "sent",
      issuedBy: adminEmail,
    });

    if (reserveResult === "skipped_duplicate") {
      skippedCount += 1;
      continue;
    }

    const delivery = await sendFoodCouponEmail({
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
      const savedMap = await getCouponsForMealKey(mealKey);
      const savedCoupon = savedMap.get(recipient.email);
      if (savedCoupon) {
        await upsertFoodCoupon({
          existingId: savedCoupon.id,
          campaignId: campaign.id,
          campaignTitle: title,
          mealKey,
          token,
          shortCode,
          eventSlug: recipient.eventSlug,
          eventSlugs,
          regId: recipient.regId ?? "",
          teamName: recipient.teamName ?? "",
          participantName:
            recipient.name || recipient.teamName || recipient.email,
          participantEmail: recipient.email,
          emailStatus: "failed",
          issuedBy: adminEmail,
        });
      }
    }
  }

  if (body.skipDashboardRefresh) {
    return NextResponse.json({
      sentCount,
      failedCount,
      skippedCount,
      firstErrorMessage,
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

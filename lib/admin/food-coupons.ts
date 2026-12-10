import { getFixedEventBySlug } from "./events";
import type { EventMember } from "./events-store";
import { getSupabaseAdmin } from "./supabase";

export type FoodCouponStatus = "issued" | "redeemed" | "revoked";
export type FoodEmailStatus = "sent" | "failed";

export interface FoodCampaignRecord {
  id: string;
  title: string;
  mealKey: string;
  eventSlug: string;
  subject: string;
  customMessage: string;
  accentColor: string;
  sentBy: string;
  createdAt: string;
}

export interface FoodCouponRecord {
  id: string;
  campaignId: string;
  campaignTitle: string;
  mealKey: string;
  token: string;
  shortCode: string;
  eventSlug: string;
  eventSlugs: string[];
  regId: string;
  teamName: string;
  participantName: string;
  participantEmail: string;
  status: FoodCouponStatus;
  emailStatus: FoodEmailStatus;
  issuedBy: string;
  sentAt: string;
  redeemedAt: string | null;
  redeemedBy: string | null;
}

export interface FoodRecipientCandidate {
  key: string;
  eventSlug: string;
  eventName: string;
  regId: string;
  teamName: string;
  name: string;
  email: string;
  phone: string;
}

export type CouponVerifyOutcome =
  | "redeemed"
  | "already_redeemed"
  | "revoked"
  | "invalid";

export interface CouponVerifyResult {
  outcome: CouponVerifyOutcome;
  message: string;
  coupon: FoodCouponRecord | null;
}

interface CampaignRow {
  id: string;
  title: string;
  meal_key: string;
  event_slug: string;
  subject: string;
  custom_message: string;
  accent_color: string;
  sent_by: string;
  created_at: string;
}

interface CouponRow {
  id: string;
  campaign_id: string;
  campaign_title: string;
  meal_key: string;
  token: string;
  short_code: string;
  event_slug: string;
  event_slugs: string[] | null;
  reg_id: string;
  team_name: string;
  participant_name: string;
  participant_email: string;
  status: FoodCouponStatus;
  email_status: FoodEmailStatus;
  issued_by: string;
  sent_at: string;
  redeemed_at: string | null;
  redeemed_by: string | null;
}

export function normalizeMealKey(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapCampaignRow(row: CampaignRow): FoodCampaignRecord {
  return {
    id: row.id,
    title: row.title,
    mealKey: row.meal_key ?? normalizeMealKey(row.title),
    eventSlug: row.event_slug,
    subject: row.subject,
    customMessage: row.custom_message,
    accentColor: row.accent_color,
    sentBy: row.sent_by,
    createdAt: row.created_at,
  };
}

function mapCouponRow(row: CouponRow): FoodCouponRecord {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    campaignTitle: row.campaign_title,
    mealKey: row.meal_key ?? normalizeMealKey(row.campaign_title),
    token: row.token,
    shortCode: row.short_code,
    eventSlug: row.event_slug,
    eventSlugs:
      Array.isArray(row.event_slugs) && row.event_slugs.length > 0
        ? row.event_slugs
        : row.event_slug
          ? [row.event_slug]
          : [],
    regId: row.reg_id,
    teamName: row.team_name,
    participantName: row.participant_name,
    participantEmail: row.participant_email,
    status: row.status,
    emailStatus: row.email_status,
    issuedBy: row.issued_by ?? "",
    sentAt: row.sent_at,
    redeemedAt: row.redeemed_at,
    redeemedBy: row.redeemed_by,
  };
}

export async function getFoodCouponsDashboardData(): Promise<{
  campaigns: FoodCampaignRecord[];
  coupons: FoodCouponRecord[];
  recipients: FoodRecipientCandidate[];
  missingEmailCount: number;
}> {
  const supabase = getSupabaseAdmin();

  const [campaignsRes, couponsRes, regsRes] = await Promise.all([
    supabase
      .from("food_campaigns")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("food_coupons")
      .select("*")
      .order("sent_at", { ascending: false })
      .range(0, 4999),
    supabase
      .from("event_registrations")
      .select("id, event_slug, reg_id, team_name, members")
      .order("team_name", { ascending: true }),
  ]);

  if (campaignsRes.error) {
    throw new Error(
      `Failed to load food campaigns: ${campaignsRes.error.message}`
    );
  }
  if (couponsRes.error) {
    throw new Error(`Failed to load food coupons: ${couponsRes.error.message}`);
  }
  if (regsRes.error) {
    throw new Error(
      `Failed to load event registrations: ${regsRes.error.message}`
    );
  }

  const recipients: FoodRecipientCandidate[] = [];
  let missingEmailCount = 0;

  for (const row of regsRes.data ?? []) {
    const eventSlug = row.event_slug as string;
    const eventName = getFixedEventBySlug(eventSlug)?.name ?? eventSlug;
    const regId = (row.reg_id as string) ?? "";
    const teamName = (row.team_name as string) ?? "";
    const members = Array.isArray(row.members)
      ? (row.members as EventMember[])
      : [];

    members.forEach((member, idx) => {
      const email = member.email?.trim();
      if (!email) {
        missingEmailCount += 1;
        return;
      }
      recipients.push({
        key: `${eventSlug}:${row.id}:${idx}:${email.toLowerCase()}`,
        eventSlug,
        eventName,
        regId,
        teamName,
        name: member.name || teamName || email,
        email,
        phone: member.phone ?? "",
      });
    });
  }

  return {
    campaigns: ((campaignsRes.data ?? []) as CampaignRow[]).map(mapCampaignRow),
    coupons: ((couponsRes.data ?? []) as CouponRow[]).map(mapCouponRow),
    recipients,
    missingEmailCount,
  };
}

export async function getCouponsForMealKey(
  mealKey: string
): Promise<Map<string, FoodCouponRecord>> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("food_coupons")
    .select("*")
    .eq("meal_key", mealKey);

  if (error) {
    throw new Error(
      `Failed to check existing coupons for meal: ${error.message}`
    );
  }

  const map = new Map<string, FoodCouponRecord>();
  for (const row of (data ?? []) as CouponRow[]) {
    map.set(row.participant_email.trim().toLowerCase(), mapCouponRow(row));
  }
  return map;
}

export async function getCouponWithCampaignById(couponId: string): Promise<{
  coupon: FoodCouponRecord;
  campaign: FoodCampaignRecord | null;
} | null> {
  const supabase = getSupabaseAdmin();
  const { data: couponRow, error } = await supabase
    .from("food_coupons")
    .select("*")
    .eq("id", couponId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch coupon: ${error.message}`);
  }
  if (!couponRow) return null;

  const coupon = mapCouponRow(couponRow as CouponRow);
  const { data: campaignRow } = await supabase
    .from("food_campaigns")
    .select("*")
    .eq("id", coupon.campaignId)
    .maybeSingle();

  return {
    coupon,
    campaign: campaignRow ? mapCampaignRow(campaignRow as CampaignRow) : null,
  };
}

export async function createFoodCampaign(input: {
  title: string;
  mealKey: string;
  eventSlug: string;
  subject: string;
  customMessage: string;
  accentColor: string;
  sentBy: string;
}): Promise<FoodCampaignRecord> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("food_campaigns")
    .insert({
      title: input.title,
      meal_key: input.mealKey,
      event_slug: input.eventSlug,
      subject: input.subject,
      custom_message: input.customMessage,
      accent_color: input.accentColor,
      sent_by: input.sentBy,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Failed to create food campaign: ${error?.message ?? "Unknown error"}`
    );
  }

  return mapCampaignRow(data as CampaignRow);
}

export async function upsertFoodCoupon(input: {
  existingId?: string;
  campaignId: string;
  campaignTitle: string;
  mealKey: string;
  token: string;
  shortCode: string;
  eventSlug: string;
  eventSlugs: string[];
  regId: string;
  teamName: string;
  participantName: string;
  participantEmail: string;
  emailStatus: FoodEmailStatus;
  issuedBy: string;
}): Promise<"saved" | "skipped_duplicate"> {
  const supabase = getSupabaseAdmin();
  const normalizedEmail = input.participantEmail.trim().toLowerCase();
  const uniqueSlugs = Array.from(
    new Set([input.eventSlug, ...input.eventSlugs].filter(Boolean))
  );

  if (input.existingId) {
    const { error } = await supabase
      .from("food_coupons")
      .update({
        email_status: input.emailStatus,
        event_slugs: uniqueSlugs,
        sent_at: new Date().toISOString(),
        issued_by: input.issuedBy,
      })
      .eq("id", input.existingId);

    if (error) {
      throw new Error(`Failed to update coupon delivery: ${error.message}`);
    }
    return "saved";
  }

  const { error } = await supabase.from("food_coupons").insert({
    campaign_id: input.campaignId,
    campaign_title: input.campaignTitle,
    meal_key: input.mealKey,
    token: input.token,
    short_code: input.shortCode,
    event_slug: input.eventSlug,
    event_slugs: uniqueSlugs,
    reg_id: input.regId,
    team_name: input.teamName,
    participant_name: input.participantName,
    participant_email: normalizedEmail,
    status: "issued",
    email_status: input.emailStatus,
    issued_by: input.issuedBy,
  });

  if (error) {
    if (error.code === "23505") {
      return "skipped_duplicate";
    }
    throw new Error(`Failed to save issued coupon: ${error.message}`);
  }

  return "saved";
}

export async function markCouponResent(
  couponId: string,
  emailStatus: FoodEmailStatus
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("food_coupons")
    .update({
      email_status: emailStatus,
      sent_at: new Date().toISOString(),
    })
    .eq("id", couponId);

  if (error) {
    throw new Error(`Failed to update resend status: ${error.message}`);
  }
}

export async function verifyAndRedeemFoodCoupon(
  rawCode: string,
  adminEmail: string
): Promise<CouponVerifyResult> {
  const code = rawCode.trim();
  if (!code) {
    return {
      outcome: "invalid",
      message: "Enter or scan a valid QR code.",
      coupon: null,
    };
  }

  const supabase = getSupabaseAdmin();
  const upperCode = code.toUpperCase();

  const { data: found, error: findError } = await supabase
    .from("food_coupons")
    .select("*")
    .or(`token.eq.${code},short_code.eq.${upperCode}`)
    .limit(1)
    .maybeSingle();

  if (findError) {
    throw new Error(`Coupon lookup failed: ${findError.message}`);
  }

  if (!found) {
    return {
      outcome: "invalid",
      message: "Invalid coupon code. Not found in system.",
      coupon: null,
    };
  }

  const existing = mapCouponRow(found as CouponRow);

  if (existing.status === "revoked") {
    return {
      outcome: "revoked",
      message: "This coupon was revoked by an admin.",
      coupon: existing,
    };
  }

  if (existing.status === "redeemed") {
    return {
      outcome: "already_redeemed",
      message: "This coupon has already been redeemed.",
      coupon: existing,
    };
  }

  const { data: updated, error: updateError } = await supabase
    .from("food_coupons")
    .update({
      status: "redeemed",
      redeemed_at: new Date().toISOString(),
      redeemed_by: adminEmail,
    })
    .eq("id", existing.id)
    .eq("status", "issued")
    .select("*")
    .maybeSingle();

  if (updateError) {
    throw new Error(`Failed to redeem coupon: ${updateError.message}`);
  }

  if (!updated) {
    const { data: latest } = await supabase
      .from("food_coupons")
      .select("*")
      .eq("id", existing.id)
      .maybeSingle();

    return {
      outcome: "already_redeemed",
      message: "This coupon was just redeemed.",
      coupon: latest ? mapCouponRow(latest as CouponRow) : existing,
    };
  }

  return {
    outcome: "redeemed",
    message: "Valid coupon. Marked as redeemed.",
    coupon: mapCouponRow(updated as CouponRow),
  };
}

export async function updateFoodCouponStatus(
  couponId: string,
  status: FoodCouponStatus
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const payload =
    status === "issued"
      ? { status, redeemed_at: null, redeemed_by: null }
      : { status };

  const { error } = await supabase
    .from("food_coupons")
    .update(payload)
    .eq("id", couponId);

  if (error) {
    throw new Error(`Failed to update coupon status: ${error.message}`);
  }
}

export async function resetFoodCouponSystem(): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nilUuid = "00000000-0000-0000-0000-000000000000";

  const { error: couponsError } = await supabase
    .from("food_coupons")
    .delete()
    .neq("id", nilUuid);

  if (couponsError) {
    throw new Error(`Failed to clear food coupons: ${couponsError.message}`);
  }

  const { error: campaignsError } = await supabase
    .from("food_campaigns")
    .delete()
    .neq("id", nilUuid);

  if (campaignsError) {
    throw new Error(
      `Failed to clear food campaigns: ${campaignsError.message}`
    );
  }
}

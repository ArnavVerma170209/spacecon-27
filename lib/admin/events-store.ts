import { getSupabaseAdmin } from "./supabase";

export type WinnerStatus = "announced" | "verified" | "disbursed";

export interface IndianBankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName?: string;
  upiId?: string;
}

export interface EventMember {
  name: string;
  email: string;
  phone?: string;
  college?: string;
  role?: string;
  csvFields?: Record<string, string>;
}

export interface EventRegistration {
  id: string;
  regId: string;
  teamName: string;
  members: EventMember[];
  college: string;
}

export interface EventWinner {
  id: string;
  rank: string;
  teamName: string;
  regId: string;
  members: EventMember[];
  college: string;
  score?: string;
  notes?: string;
  bankDetails?: IndianBankDetails;
  status: WinnerStatus;
  recordedBy: string;
  updatedAt: string;
}

export interface EventStoreRecord {
  registrations: EventRegistration[];
  winners: EventWinner[];
  lastImportedAt: string | null;
}

interface RegistrationRow {
  id: string;
  event_slug: string;
  reg_id: string;
  team_name: string;
  members: EventMember[];
  college: string;
  imported_at: string;
}

interface WinnerRow {
  id: string;
  event_slug: string;
  rank: string;
  team_name: string;
  reg_id: string;
  members: EventMember[];
  college: string;
  score: string | null;
  notes: string | null;
  bank_details: IndianBankDetails | null;
  status: WinnerStatus;
  recorded_by: string;
  updated_at: string;
}

function mapRegistrationRow(row: RegistrationRow): EventRegistration {
  return {
    id: row.id,
    regId: row.reg_id,
    teamName: row.team_name,
    members: Array.isArray(row.members) ? row.members : [],
    college: row.college ?? "",
  };
}

function mapWinnerRow(row: WinnerRow): EventWinner {
  return {
    id: row.id,
    rank: row.rank,
    teamName: row.team_name,
    regId: row.reg_id ?? "",
    members: Array.isArray(row.members) ? row.members : [],
    college: row.college ?? "",
    score: row.score ?? undefined,
    notes: row.notes ?? undefined,
    bankDetails: row.bank_details ?? undefined,
    status: row.status,
    recordedBy: row.recorded_by,
    updatedAt: row.updated_at,
  };
}

export async function getEventStoreRecord(
  slug: string
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  const [regsResult, winnersResult] = await Promise.all([
    supabase
      .from("event_registrations")
      .select("id, event_slug, reg_id, team_name, members, college, imported_at")
      .eq("event_slug", slug)
      .order("team_name", { ascending: true }),
    supabase
      .from("event_winners")
      .select(
        "id, event_slug, rank, team_name, reg_id, members, college, score, notes, bank_details, status, recorded_by, updated_at"
      )
      .eq("event_slug", slug)
      .order("updated_at", { ascending: true }),
  ]);

  if (regsResult.error) {
    throw new Error(
      `Failed to load event registrations: ${regsResult.error.message}`
    );
  }
  if (winnersResult.error) {
    throw new Error(
      `Failed to load event winners: ${winnersResult.error.message}`
    );
  }

  const regRows = (regsResult.data ?? []) as RegistrationRow[];
  const winnerRows = (winnersResult.data ?? []) as WinnerRow[];

  const lastImportedAt =
    regRows.reduce<string | null>((latest, row) => {
      if (!latest || row.imported_at > latest) return row.imported_at;
      return latest;
    }, null) ?? null;

  return {
    registrations: regRows.map(mapRegistrationRow),
    winners: winnerRows.map(mapWinnerRow),
    lastImportedAt,
  };
}

export async function getAllEventSummaries(): Promise<
  Record<string, { registrationsCount: number; winnersCount: number }>
> {
  const supabase = getSupabaseAdmin();

  const [regsResult, winnersResult] = await Promise.all([
    supabase.from("event_registrations").select("event_slug"),
    supabase.from("event_winners").select("event_slug"),
  ]);

  if (regsResult.error) {
    throw new Error(
      `Failed to load registration summaries: ${regsResult.error.message}`
    );
  }
  if (winnersResult.error) {
    throw new Error(
      `Failed to load winner summaries: ${winnersResult.error.message}`
    );
  }

  const summaries: Record<
    string,
    { registrationsCount: number; winnersCount: number }
  > = {};

  for (const row of regsResult.data ?? []) {
    const slug = row.event_slug as string;
    summaries[slug] ??= { registrationsCount: 0, winnersCount: 0 };
    summaries[slug].registrationsCount += 1;
  }

  for (const row of winnersResult.data ?? []) {
    const slug = row.event_slug as string;
    summaries[slug] ??= { registrationsCount: 0, winnersCount: 0 };
    summaries[slug].winnersCount += 1;
  }

  return summaries;
}

export async function saveEventRegistrations(
  slug: string,
  registrations: EventRegistration[]
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  const { error: deleteError } = await supabase
    .from("event_registrations")
    .delete()
    .eq("event_slug", slug);

  if (deleteError) {
    throw new Error(
      `Failed to clear previous registrations: ${deleteError.message}`
    );
  }

  if (registrations.length > 0) {
    const importedAt = new Date().toISOString();
    const rows = registrations.map((reg) => ({
      id: reg.id,
      event_slug: slug,
      reg_id: reg.regId,
      team_name: reg.teamName,
      members: reg.members,
      college: reg.college ?? "",
      imported_at: importedAt,
    }));

    const { error: insertError } = await supabase
      .from("event_registrations")
      .insert(rows);

    if (insertError) {
      throw new Error(
        `Failed to save event registrations: ${insertError.message}`
      );
    }
  }

  return getEventStoreRecord(slug);
}

const OVERRIDABLE_RANKS = new Set(["1st", "2nd", "3rd"]);

export async function addEventWinner(
  slug: string,
  input: Omit<EventWinner, "id" | "updatedAt">,
  options?: { overrideSameRank?: boolean }
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  if (options?.overrideSameRank && OVERRIDABLE_RANKS.has(input.rank)) {
    const { error: deleteError } = await supabase
      .from("event_winners")
      .delete()
      .eq("event_slug", slug)
      .eq("rank", input.rank);

    if (deleteError) {
      throw new Error(
        `Failed to override existing winner: ${deleteError.message}`
      );
    }
  }

  const { error } = await supabase.from("event_winners").insert({
    event_slug: slug,
    rank: input.rank,
    team_name: input.teamName,
    reg_id: input.regId ?? "",
    members: input.members ?? [],
    college: input.college ?? "",
    score: input.score ?? null,
    notes: input.notes ?? null,
    bank_details: input.bankDetails ?? null,
    status: input.status,
    recorded_by: input.recordedBy,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(`Failed to add winner: ${error.message}`);
  }

  return getEventStoreRecord(slug);
}

export async function saveConfirmedWinners(
  slug: string,
  winners: Omit<EventWinner, "id" | "updatedAt">[]
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  if (winners.length === 0) {
    return getEventStoreRecord(slug);
  }

  const ranks = Array.from(new Set(winners.map((w) => w.rank)));
  const { error: deleteError } = await supabase
    .from("event_winners")
    .delete()
    .eq("event_slug", slug)
    .in("rank", ranks);

  if (deleteError) {
    throw new Error(
      `Failed to replace existing winners for selected ranks: ${deleteError.message}`
    );
  }

  const now = new Date().toISOString();
  const rows = winners.map((input) => ({
    event_slug: slug,
    rank: input.rank,
    team_name: input.teamName,
    reg_id: input.regId ?? "",
    members: input.members ?? [],
    college: input.college ?? "",
    score: input.score ?? null,
    notes: input.notes ?? null,
    bank_details: input.bankDetails ?? null,
    status: input.status,
    recorded_by: input.recordedBy,
    updated_at: now,
  }));

  const { error: insertError } = await supabase
    .from("event_winners")
    .insert(rows);

  if (insertError) {
    throw new Error(`Failed to save winners: ${insertError.message}`);
  }

  return getEventStoreRecord(slug);
}

export async function updateEventWinnerStatus(
  slug: string,
  winnerId: string,
  status: WinnerStatus,
  recordedBy: string
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from("event_winners")
    .update({
      status,
      recorded_by: recordedBy,
      updated_at: new Date().toISOString(),
    })
    .eq("id", winnerId)
    .eq("event_slug", slug);

  if (error) {
    throw new Error(`Failed to update winner status: ${error.message}`);
  }

  return getEventStoreRecord(slug);
}

export async function deleteEventWinner(
  slug: string,
  winnerId: string
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from("event_winners")
    .delete()
    .eq("id", winnerId)
    .eq("event_slug", slug);

  if (error) {
    throw new Error(`Failed to delete winner: ${error.message}`);
  }

  return getEventStoreRecord(slug);
}

export async function clearEventRegistrations(
  slug: string
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from("event_registrations")
    .delete()
    .eq("event_slug", slug);

  if (error) {
    throw new Error(`Failed to clear registrations: ${error.message}`);
  }

  return getEventStoreRecord(slug);
}

export async function clearEventWinners(
  slug: string
): Promise<EventStoreRecord> {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from("event_winners")
    .delete()
    .eq("event_slug", slug);

  if (error) {
    throw new Error(`Failed to clear winners: ${error.message}`);
  }

  return getEventStoreRecord(slug);
}

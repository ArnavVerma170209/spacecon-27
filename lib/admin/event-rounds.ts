import type { EventMember, EventRegistration } from "./events-store";
import { getSupabaseAdmin } from "./supabase";

export interface EventRoundEntry {
  id: string;
  eventSlug: string;
  regId: string;
  teamName: string;
  members: EventMember[];
  college: string;
  stage: string;
  qualified: boolean;
  tableCode: string;
  scores: Record<string, number>;
  notes: string;
  isWildcard: boolean;
  updatedBy: string;
  updatedAt: string;
}

interface RoundEntryRow {
  id: string;
  event_slug: string;
  reg_id: string;
  team_name: string;
  members: EventMember[];
  college: string;
  stage: string;
  qualified: boolean;
  table_code: string;
  scores: Record<string, number>;
  notes: string;
  is_wildcard: boolean;
  updated_by: string;
  updated_at: string;
}

function mapRoundEntryRow(row: RoundEntryRow): EventRoundEntry {
  return {
    id: row.id,
    eventSlug: row.event_slug,
    regId: row.reg_id ?? "",
    teamName: row.team_name,
    members: Array.isArray(row.members) ? row.members : [],
    college: row.college ?? "",
    stage: row.stage || "Checked In",
    qualified: Boolean(row.qualified),
    tableCode: row.table_code || row.reg_id || "",
    scores:
      row.scores && typeof row.scores === "object" ? row.scores : {},
    notes: row.notes ?? "",
    isWildcard: Boolean(row.is_wildcard),
    updatedBy: row.updated_by ?? "",
    updatedAt: row.updated_at,
  };
}

export async function getEventRoundEntries(
  slug: string
): Promise<EventRoundEntry[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("event_round_entries")
    .select("*")
    .eq("event_slug", slug)
    .order("team_name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load event rounds: ${error.message}`);
  }

  return ((data ?? []) as RoundEntryRow[]).map(mapRoundEntryRow);
}

export async function syncRoundEntriesFromRegistrations(
  slug: string,
  registrations: EventRegistration[],
  adminEmail: string
): Promise<EventRoundEntry[]> {
  if (registrations.length === 0) {
    return getEventRoundEntries(slug);
  }

  const supabase = getSupabaseAdmin();
  const existing = await getEventRoundEntries(slug);
  const existingIds = new Set(existing.map((e) => e.id));

  const missing = registrations.filter((reg) => !existingIds.has(reg.id));
  if (missing.length > 0) {
    const now = new Date().toISOString();
    const rows = missing.map((reg) => ({
      id: reg.id,
      event_slug: slug,
      reg_id: reg.regId,
      team_name: reg.teamName,
      members: reg.members,
      college: reg.college ?? "",
      stage: "Checked In",
      qualified: false,
      table_code: reg.regId,
      scores: {},
      notes: "",
      is_wildcard: false,
      updated_by: adminEmail,
      updated_at: now,
    }));

    const { error } = await supabase.from("event_round_entries").insert(rows);
    if (error) {
      throw new Error(`Failed to sync registrations: ${error.message}`);
    }
  }

  return getEventRoundEntries(slug);
}

export async function addWildcardRoundEntry(
  slug: string,
  input: {
    teamName: string;
    regId?: string;
    email?: string;
    phone?: string;
    college?: string;
    tableCode?: string;
    stage?: string;
  },
  adminEmail: string
): Promise<EventRoundEntry[]> {
  const supabase = getSupabaseAdmin();
  const id = `wildcard-${crypto.randomUUID()}`;
  const hasMember = input.email?.trim() || input.phone?.trim();

  const { error } = await supabase.from("event_round_entries").insert({
    id,
    event_slug: slug,
    reg_id: input.regId?.trim() || "ON-SPOT",
    team_name: input.teamName.trim(),
    members: hasMember
      ? [
          {
            name: input.teamName.trim(),
            email: input.email?.trim() ?? "",
            ...(input.phone?.trim() ? { phone: input.phone.trim() } : {}),
            ...(input.college?.trim()
              ? { college: input.college.trim() }
              : {}),
          },
        ]
      : [],
    college: input.college?.trim() ?? "",
    stage: input.stage?.trim() || "Checked In",
    qualified: false,
    table_code: input.tableCode?.trim() || input.regId?.trim() || "ON-SPOT",
    scores: {},
    notes: "",
    is_wildcard: true,
    updated_by: adminEmail,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(`Failed to add on-spot entry: ${error.message}`);
  }

  return getEventRoundEntries(slug);
}

export async function updateRoundEntry(
  slug: string,
  entryId: string,
  patch: {
    stage?: string;
    qualified?: boolean;
    tableCode?: string;
    scores?: Record<string, number>;
    notes?: string;
  },
  adminEmail: string
): Promise<EventRoundEntry[]> {
  const supabase = getSupabaseAdmin();

  const updatePayload: Record<string, unknown> = {
    updated_by: adminEmail,
    updated_at: new Date().toISOString(),
  };

  if (patch.stage !== undefined) updatePayload.stage = patch.stage;
  if (patch.qualified !== undefined) updatePayload.qualified = patch.qualified;
  if (patch.tableCode !== undefined) updatePayload.table_code = patch.tableCode;
  if (patch.scores !== undefined) updatePayload.scores = patch.scores;
  if (patch.notes !== undefined) updatePayload.notes = patch.notes;

  const { error } = await supabase
    .from("event_round_entries")
    .update(updatePayload)
    .eq("event_slug", slug)
    .eq("id", entryId);

  if (error) {
    throw new Error(`Failed to update round entry: ${error.message}`);
  }

  return getEventRoundEntries(slug);
}

export async function deleteRoundEntry(
  slug: string,
  entryId: string
): Promise<EventRoundEntry[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("event_round_entries")
    .delete()
    .eq("event_slug", slug)
    .eq("id", entryId);

  if (error) {
    throw new Error(`Failed to delete round entry: ${error.message}`);
  }

  return getEventRoundEntries(slug);
}

export async function clearEventRoundEntries(
  slug: string
): Promise<EventRoundEntry[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("event_round_entries")
    .delete()
    .eq("event_slug", slug);

  if (error) {
    throw new Error(`Failed to clear round entries: ${error.message}`);
  }

  return [];
}

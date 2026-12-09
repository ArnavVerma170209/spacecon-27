import { getSupabaseAdmin } from "./supabase";

export interface EventBracketMatch {
  id: string;
  eventSlug: string;
  roundNumber: number;
  roundLabel: string;
  matchNumber: number;
  teamAId: string | null;
  teamAName: string;
  teamBId: string | null;
  teamBName: string;
  winnerId: string | null;
  scoreA: string;
  scoreB: string;
  isThirdPlace: boolean;
  updatedBy: string;
  updatedAt: string;
}

interface BracketMatchRow {
  id: string;
  event_slug: string;
  round_number: number;
  round_label: string;
  match_number: number;
  team_a_id: string | null;
  team_a_name: string;
  team_b_id: string | null;
  team_b_name: string;
  winner_id: string | null;
  score_a: string;
  score_b: string;
  is_third_place: boolean;
  updated_by: string;
  updated_at: string;
}

function mapBracketRow(row: BracketMatchRow): EventBracketMatch {
  return {
    id: row.id,
    eventSlug: row.event_slug,
    roundNumber: row.round_number,
    roundLabel: row.round_label,
    matchNumber: row.match_number,
    teamAId: row.team_a_id,
    teamAName: row.team_a_name,
    teamBId: row.team_b_id,
    teamBName: row.team_b_name,
    winnerId: row.winner_id,
    scoreA: row.score_a ?? "",
    scoreB: row.score_b ?? "",
    isThirdPlace: Boolean(row.is_third_place),
    updatedBy: row.updated_by ?? "",
    updatedAt: row.updated_at,
  };
}

export async function getEventBracketMatches(
  slug: string
): Promise<EventBracketMatch[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("event_bracket_matches")
    .select("*")
    .eq("event_slug", slug)
    .order("round_number", { ascending: true })
    .order("match_number", { ascending: true });

  if (error) {
    throw new Error(`Failed to load bracket matches: ${error.message}`);
  }

  return ((data ?? []) as BracketMatchRow[]).map(mapBracketRow);
}

export async function insertBracketRoundMatches(
  slug: string,
  matches: {
    roundNumber: number;
    roundLabel: string;
    matchNumber: number;
    teamAId: string | null;
    teamAName: string;
    teamBId: string | null;
    teamBName: string;
    winnerId: string | null;
    isThirdPlace?: boolean;
  }[],
  adminEmail: string
): Promise<EventBracketMatch[]> {
  if (matches.length === 0) {
    return getEventBracketMatches(slug);
  }

  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();
  const rows = matches.map((m) => ({
    event_slug: slug,
    round_number: m.roundNumber,
    round_label: m.roundLabel,
    match_number: m.matchNumber,
    team_a_id: m.teamAId,
    team_a_name: m.teamAName,
    team_b_id: m.teamBId,
    team_b_name: m.teamBName,
    winner_id: m.winnerId,
    score_a: "",
    score_b: "",
    is_third_place: Boolean(m.isThirdPlace),
    updated_by: adminEmail,
    updated_at: now,
  }));

  const { error } = await supabase.from("event_bracket_matches").insert(rows);
  if (error) {
    throw new Error(`Failed to create bracket round: ${error.message}`);
  }

  return getEventBracketMatches(slug);
}

export async function updateBracketMatchResult(
  slug: string,
  matchId: string,
  patch: {
    winnerId?: string | null;
    scoreA?: string;
    scoreB?: string;
  },
  adminEmail: string
): Promise<EventBracketMatch[]> {
  const supabase = getSupabaseAdmin();

  const updatePayload: Record<string, unknown> = {
    updated_by: adminEmail,
    updated_at: new Date().toISOString(),
  };

  if (patch.winnerId !== undefined) updatePayload.winner_id = patch.winnerId;
  if (patch.scoreA !== undefined) updatePayload.score_a = patch.scoreA;
  if (patch.scoreB !== undefined) updatePayload.score_b = patch.scoreB;

  const { error } = await supabase
    .from("event_bracket_matches")
    .update(updatePayload)
    .eq("event_slug", slug)
    .eq("id", matchId);

  if (error) {
    throw new Error(`Failed to update match result: ${error.message}`);
  }

  return getEventBracketMatches(slug);
}

export async function clearEventBracket(
  slug: string
): Promise<EventBracketMatch[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("event_bracket_matches")
    .delete()
    .eq("event_slug", slug);

  if (error) {
    throw new Error(`Failed to clear bracket: ${error.message}`);
  }

  return [];
}

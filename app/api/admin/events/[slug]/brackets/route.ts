import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import { getFixedEventBySlug } from "@/lib/admin/events";
import { getEventRoundEntries } from "@/lib/admin/event-rounds";
import {
  clearEventBracket,
  getEventBracketMatches,
  insertBracketRoundMatches,
  updateBracketMatchResult,
} from "@/lib/admin/event-brackets";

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

function getRoundLabel(teamCount: number, roundNumber: number): string {
  if (teamCount <= 2) return "Final";
  if (teamCount <= 4) return "Semi-Finals";
  if (teamCount <= 8) return "Quarter-Finals";
  return `Round ${roundNumber}`;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { admin, access } = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!access?.allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { slug } = await context.params;
  if (!getFixedEventBySlug(slug)) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const adminEmail = getAdminEmail(admin);
  const body = (await request.json()) as {
    action?: "generate_first" | "generate_next";
    seeding?: "random" | "score";
    onlyQualified?: boolean;
    includeThirdPlace?: boolean;
  };

  if (body.action === "generate_first") {
    const entries = await getEventRoundEntries(slug);
    const pool = entries.filter((e) => {
      if (e.stage === "Eliminated") return false;
      if (body.onlyQualified) return e.qualified;
      return true;
    });

    if (pool.length < 2) {
      return NextResponse.json(
        {
          error:
            "Need at least 2 active (or qualified) teams in Live Rounds to form a bracket.",
        },
        { status: 400 }
      );
    }

    await clearEventBracket(slug);

    const ordered =
      body.seeding === "score"
        ? [...pool].sort((a, b) => {
            const sumA = Object.values(a.scores).reduce((s, v) => s + v, 0);
            const sumB = Object.values(b.scores).reduce((s, v) => s + v, 0);
            return sumB - sumA;
          })
        : shuffleArray(pool);

    const roundLabel = getRoundLabel(ordered.length, 1);
    const matchesToInsert = [];

    for (let i = 0; i < ordered.length; i += 2) {
      const teamA = ordered[i];
      const teamB = ordered[i + 1];
      matchesToInsert.push({
        roundNumber: 1,
        roundLabel,
        matchNumber: Math.floor(i / 2) + 1,
        teamAId: teamA.id,
        teamAName: teamA.teamName,
        teamBId: teamB ? teamB.id : null,
        teamBName: teamB ? teamB.teamName : "BYE",
        winnerId: teamB ? null : teamA.id,
        isThirdPlace: false,
      });
    }

    const matches = await insertBracketRoundMatches(
      slug,
      matchesToInsert,
      adminEmail
    );
    return NextResponse.json({ matches });
  }

  if (body.action === "generate_next") {
    const existing = await getEventBracketMatches(slug);
    if (existing.length === 0) {
      return NextResponse.json(
        { error: "Generate Round 1 first." },
        { status: 400 }
      );
    }

    const currentRoundNum = Math.max(...existing.map((m) => m.roundNumber));
    const currentMatches = existing.filter(
      (m) => m.roundNumber === currentRoundNum && !m.isThirdPlace
    );

    if (currentMatches.some((m) => !m.winnerId)) {
      return NextResponse.json(
        { error: "Select a winner for every match in the current round first." },
        { status: 400 }
      );
    }

    if (currentMatches.length <= 1) {
      return NextResponse.json(
        { error: "The Final round is already complete." },
        { status: 400 }
      );
    }

    const advancing = currentMatches.map((m) => ({
      id: m.winnerId!,
      name: m.winnerId === m.teamAId ? m.teamAName : m.teamBName,
    }));

    const nextRoundNum = currentRoundNum + 1;
    const roundLabel = getRoundLabel(advancing.length, nextRoundNum);
    const matchesToInsert = [];

    for (let i = 0; i < advancing.length; i += 2) {
      const teamA = advancing[i];
      const teamB = advancing[i + 1];
      matchesToInsert.push({
        roundNumber: nextRoundNum,
        roundLabel,
        matchNumber: Math.floor(i / 2) + 1,
        teamAId: teamA.id,
        teamAName: teamA.name,
        teamBId: teamB ? teamB.id : null,
        teamBName: teamB ? teamB.name : "BYE",
        winnerId: teamB ? null : teamA.id,
        isThirdPlace: false,
      });
    }

    if (body.includeThirdPlace && currentMatches.length === 2) {
      const losers = currentMatches
        .filter((m) => m.teamBId !== null)
        .map((m) => {
          const loserId = m.winnerId === m.teamAId ? m.teamBId! : m.teamAId!;
          const loserName =
            loserId === m.teamAId ? m.teamAName : m.teamBName;
          return { id: loserId, name: loserName };
        });

      if (losers.length === 2) {
        matchesToInsert.push({
          roundNumber: nextRoundNum,
          roundLabel: "3rd Place Match",
          matchNumber: matchesToInsert.length + 1,
          teamAId: losers[0].id,
          teamAName: losers[0].name,
          teamBId: losers[1].id,
          teamBName: losers[1].name,
          winnerId: null,
          isThirdPlace: true,
        });
      }
    }

    const matches = await insertBracketRoundMatches(
      slug,
      matchesToInsert,
      adminEmail
    );
    return NextResponse.json({ matches });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { admin, access } = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!access?.allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { slug } = await context.params;
  if (!getFixedEventBySlug(slug)) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const body = (await request.json()) as {
    matchId?: string;
    winnerId?: string | null;
    scoreA?: string;
    scoreB?: string;
  };

  if (!body.matchId) {
    return NextResponse.json(
      { error: "matchId is required" },
      { status: 400 }
    );
  }

  const matches = await updateBracketMatchResult(
    slug,
    body.matchId,
    {
      winnerId: body.winnerId,
      scoreA: body.scoreA,
      scoreB: body.scoreB,
    },
    getAdminEmail(admin)
  );
  return NextResponse.json({ matches });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { admin, access } = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!access?.allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { slug } = await context.params;
  if (!getFixedEventBySlug(slug)) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const matches = await clearEventBracket(slug);
  return NextResponse.json({ matches });
}

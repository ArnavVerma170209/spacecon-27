import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import { getFixedEventBySlug } from "@/lib/admin/events";
import { getEventStoreRecord } from "@/lib/admin/events-store";
import {
  addWildcardRoundEntry,
  clearEventRoundEntries,
  deleteRoundEntry,
  syncRoundEntriesFromRegistrations,
  updateRoundEntry,
} from "@/lib/admin/event-rounds";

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
    action?: "sync" | "wildcard";
    teamName?: string;
    regId?: string;
    email?: string;
    phone?: string;
    college?: string;
    tableCode?: string;
    stage?: string;
  };

  if (body.action === "wildcard") {
    if (!body.teamName?.trim()) {
      return NextResponse.json(
        { error: "Team or participant name is required." },
        { status: 400 }
      );
    }

    const entries = await addWildcardRoundEntry(
      slug,
      {
        teamName: body.teamName,
        regId: body.regId,
        email: body.email,
        phone: body.phone,
        college: body.college,
        tableCode: body.tableCode,
        stage: body.stage,
      },
      adminEmail
    );
    return NextResponse.json({ entries });
  }

  const record = await getEventStoreRecord(slug);
  const entries = await syncRoundEntriesFromRegistrations(
    slug,
    record.registrations,
    adminEmail
  );
  return NextResponse.json({ entries });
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
    entryId?: string;
    stage?: string;
    qualified?: boolean;
    tableCode?: string;
    scores?: Record<string, number>;
    notes?: string;
  };

  if (!body.entryId) {
    return NextResponse.json(
      { error: "entryId is required" },
      { status: 400 }
    );
  }

  const entries = await updateRoundEntry(
    slug,
    body.entryId,
    {
      stage: body.stage,
      qualified: body.qualified,
      tableCode: body.tableCode,
      scores: body.scores,
      notes: body.notes,
    },
    getAdminEmail(admin)
  );
  return NextResponse.json({ entries });
}

export async function DELETE(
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
    entryId?: string;
    clearAll?: boolean;
  };

  if (body.clearAll) {
    const entries = await clearEventRoundEntries(slug);
    return NextResponse.json({ entries });
  }

  if (!body.entryId) {
    return NextResponse.json(
      { error: "entryId is required" },
      { status: 400 }
    );
  }

  const entries = await deleteRoundEntry(slug, body.entryId);
  return NextResponse.json({ entries });
}

import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import { getFixedEventBySlug } from "@/lib/admin/events";
import {
  addEventWinner,
  clearEventWinners,
  deleteEventWinner,
  saveConfirmedWinners,
  updateEventWinnerStatus,
  type EventMember,
  type IndianBankDetails,
  type WinnerStatus,
} from "@/lib/admin/events-store";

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

function sanitizeBankDetails(
  bank?: Partial<IndianBankDetails> | null
): IndianBankDetails | undefined {
  if (!bank) return undefined;
  const accountHolderName = bank.accountHolderName?.trim() ?? "";
  const accountNumber = bank.accountNumber?.trim() ?? "";
  const ifscCode = bank.ifscCode?.trim().toUpperCase() ?? "";
  const bankName = bank.bankName?.trim() ?? "";
  const upiId = bank.upiId?.trim() ?? "";

  if (!accountHolderName && !accountNumber && !ifscCode && !bankName && !upiId) {
    return undefined;
  }

  return {
    accountHolderName,
    accountNumber,
    ifscCode,
    ...(bankName ? { bankName } : {}),
    ...(upiId ? { upiId } : {}),
  };
}

interface WinnerInputBody {
  rank?: string;
  teamName?: string;
  regId?: string;
  members?: EventMember[];
  college?: string;
  score?: string;
  notes?: string;
  bankDetails?: Partial<IndianBankDetails> | null;
  status?: WinnerStatus;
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

  const body = (await request.json()) as WinnerInputBody & {
    overrideSameRank?: boolean;
  };

  const firstMember = Array.isArray(body.members) ? body.members[0] : undefined;
  if (
    !body.rank?.trim() ||
    !body.teamName?.trim() ||
    !body.college?.trim() ||
    !firstMember?.email?.trim() ||
    !firstMember?.phone?.trim()
  ) {
    return NextResponse.json(
      {
        error:
          "Rank, team/participant name, email, phone, and college are required",
      },
      { status: 400 }
    );
  }

  const record = await addEventWinner(
    slug,
    {
      rank: body.rank.trim(),
      teamName: body.teamName.trim(),
      regId: body.regId?.trim() ?? "",
      members: Array.isArray(body.members) ? body.members : [],
      college: body.college?.trim() ?? "",
      score: body.score?.trim() || undefined,
      notes: body.notes?.trim() || undefined,
      bankDetails: sanitizeBankDetails(body.bankDetails),
      status: body.status ?? "announced",
      recordedBy: getAdminEmail(admin),
    },
    { overrideSameRank: body.overrideSameRank ?? true }
  );

  return NextResponse.json(record);
}

export async function PUT(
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

  const body = (await request.json()) as { winners?: WinnerInputBody[] };
  if (!Array.isArray(body.winners) || body.winners.length === 0) {
    return NextResponse.json(
      { error: "At least one winner is required" },
      { status: 400 }
    );
  }

  const adminEmail = getAdminEmail(admin);
  const prepared = body.winners
    .filter((w) => w.rank?.trim() && w.teamName?.trim())
    .map((w) => ({
      rank: w.rank!.trim(),
      teamName: w.teamName!.trim(),
      regId: w.regId?.trim() ?? "",
      members: Array.isArray(w.members) ? w.members : [],
      college: w.college?.trim() ?? "",
      score: w.score?.trim() || undefined,
      notes: w.notes?.trim() || undefined,
      bankDetails: sanitizeBankDetails(w.bankDetails),
      status: w.status ?? ("announced" as WinnerStatus),
      recordedBy: adminEmail,
    }));

  if (prepared.length === 0) {
    return NextResponse.json(
      { error: "Valid rank and team/participant name are required" },
      { status: 400 }
    );
  }

  const record = await saveConfirmedWinners(slug, prepared);
  return NextResponse.json(record);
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
    winnerId?: string;
    status?: WinnerStatus;
  };

  if (!body.winnerId || !body.status) {
    return NextResponse.json(
      { error: "winnerId and status are required" },
      { status: 400 }
    );
  }

  const record = await updateEventWinnerStatus(
    slug,
    body.winnerId,
    body.status,
    getAdminEmail(admin)
  );
  return NextResponse.json(record);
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
    winnerId?: string;
    clearAll?: boolean;
  };

  if (body.clearAll) {
    const record = await clearEventWinners(slug);
    return NextResponse.json(record);
  }

  if (!body.winnerId) {
    return NextResponse.json(
      { error: "winnerId is required" },
      { status: 400 }
    );
  }

  const record = await deleteEventWinner(slug, body.winnerId);
  return NextResponse.json(record);
}

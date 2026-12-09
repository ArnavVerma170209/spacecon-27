import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/admin/admins";
import { getFixedEventBySlug } from "@/lib/admin/events";
import {
  clearEventRegistrations,
  saveEventRegistrations,
  type EventRegistration,
} from "@/lib/admin/events-store";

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
  const event = getFixedEventBySlug(slug);
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const body = (await request.json()) as {
    registrations?: EventRegistration[];
  };

  if (!Array.isArray(body.registrations)) {
    return NextResponse.json(
      { error: "Invalid registrations payload" },
      { status: 400 }
    );
  }

  const record = await saveEventRegistrations(slug, body.registrations);
  return NextResponse.json(record);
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

  const record = await clearEventRegistrations(slug);
  return NextResponse.json(record);
}

"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { Mail, Search } from "lucide-react";
import { FIXED_EVENTS } from "@/lib/admin/events";
import { buildFoodCouponEmailHtml } from "@/lib/admin/email/food-coupon-template";
import type {
  FoodCampaignRecord,
  FoodCouponRecord,
  FoodRecipientCandidate,
} from "@/lib/admin/food-coupons";

interface CouponComposerProps {
  recipients: FoodRecipientCandidate[];
  coupons: FoodCouponRecord[];
  missingEmailCount?: number;
  onSent: (payload: {
    campaigns: FoodCampaignRecord[];
    coupons: FoodCouponRecord[];
    recipients: FoodRecipientCandidate[];
    missingEmailCount?: number;
  }) => void;
}

const SEND_CHUNK_SIZE = 8;
const MEAL_PRESETS = [
  "Day 1 Lunch",
  "Day 1 Snacks",
  "Day 2 Lunch",
  "Day 2 Snacks",
];

function toMealKey(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isRecipientLocked(existing?: FoodCouponRecord): boolean {
  if (!existing) return false;
  if (existing.status === "redeemed" || existing.status === "revoked") {
    return true;
  }
  return existing.emailStatus === "sent";
}

export function CouponComposer({
  recipients,
  coupons,
  missingEmailCount = 0,
  onSent,
}: CouponComposerProps) {
  const [eventFilter, setEventFilter] = useState("all");
  const [dedupeByEmail, setDedupeByEmail] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedKeys, setSelectedKeys] = useState<Record<string, boolean>>({});

  const [title, setTitle] = useState("Day 1 Lunch");
  const [subject, setSubject] = useState("Your SpaceCon 2027 Food Coupon");
  const [customMessage, setCustomMessage] = useState(
    "Show the QR code below at the food counter to claim your meal. Each coupon is valid for one-time use."
  );
  const [previewQrUrl, setPreviewQrUrl] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState<{
    processed: number;
    total: number;
    batchIndex: number;
    totalBatches: number;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function buildPreviewQr() {
      try {
        const qrDataUrl = await QRCode.toDataURL("SAMPLE-COUPON-PREVIEW", {
          width: 240,
          margin: 2,
          errorCorrectionLevel: "H",
        });

        const qrImg = new Image();
        qrImg.src = qrDataUrl;
        await new Promise<void>((resolve, reject) => {
          qrImg.onload = () => resolve();
          qrImg.onerror = () => reject(new Error("QR load failed"));
        });

        const canvas = document.createElement("canvas");
        canvas.width = qrImg.width;
        canvas.height = qrImg.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          if (!cancelled) setPreviewQrUrl(qrDataUrl);
          return;
        }
        ctx.drawImage(qrImg, 0, 0);

        const logoImg = new Image();
        logoImg.src = "/SpaceCon_logo_whitebg.png";
        await new Promise<void>((resolve) => {
          logoImg.onload = () => {
            const boxSize = Math.round(canvas.width * 0.24);
            const pad = 4;
            const x = Math.round((canvas.width - boxSize) / 2);
            const y = Math.round((canvas.height - boxSize) / 2);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x - pad, y - pad, boxSize + pad * 2, boxSize + pad * 2);
            ctx.drawImage(logoImg, x, y, boxSize, boxSize);
            resolve();
          };
          logoImg.onerror = () => resolve();
        });

        if (!cancelled) {
          setPreviewQrUrl(canvas.toDataURL("image/png"));
        }
      } catch {
        if (!cancelled) setPreviewQrUrl("");
      }
    }
    void buildPreviewQr();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentMealKey = useMemo(() => toMealKey(title), [title]);

  const existingByEmail = useMemo(() => {
    const map = new Map<string, FoodCouponRecord>();
    if (!currentMealKey) return map;
    for (const c of coupons) {
      if (c.mealKey === currentMealKey) {
        map.set(c.participantEmail.trim().toLowerCase(), c);
      }
    }
    return map;
  }, [coupons, currentMealKey]);

  const visibleRecipients = useMemo(() => {
    const byEvent =
      eventFilter === "all"
        ? recipients
        : recipients.filter((r) => r.eventSlug === eventFilter);

    const deduped = dedupeByEmail
      ? Array.from(
          byEvent
            .reduce((map, item) => {
              const emailKey = item.email.trim().toLowerCase();
              const existing = map.get(emailKey);
              if (!existing) {
                map.set(emailKey, {
                  ...item,
                  eventSlugs: [item.eventSlug],
                  eventNames: [item.eventName],
                });
              } else {
                if (!existing.eventSlugs.includes(item.eventSlug)) {
                  existing.eventSlugs.push(item.eventSlug);
                  existing.eventNames.push(item.eventName);
                }
              }
              return map;
            }, new Map<string, FoodRecipientCandidate & { eventSlugs: string[]; eventNames: string[] }>())
            .values()
        ).map((item) => ({
          ...item,
          eventName: item.eventNames.join(", "),
        }))
      : byEvent.map((item) => ({
          ...item,
          eventSlugs: [item.eventSlug],
        }));

    const q = query.trim().toLowerCase();
    if (!q) return deduped;
    return deduped.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.teamName.toLowerCase().includes(q) ||
        r.regId.toLowerCase().includes(q)
    );
  }, [recipients, eventFilter, dedupeByEmail, query]);

  const eligibleVisibleRecipients = useMemo(
    () =>
      visibleRecipients.filter(
        (r) => !isRecipientLocked(existingByEmail.get(r.email.toLowerCase()))
      ),
    [visibleRecipients, existingByEmail]
  );

  const selectedRecipients = useMemo(
    () => eligibleVisibleRecipients.filter((r) => selectedKeys[r.key]),
    [eligibleVisibleRecipients, selectedKeys]
  );

  function toggleAllEligible(checked: boolean) {
    setSelectedKeys((prev) => {
      const next = { ...prev };
      for (const r of eligibleVisibleRecipients) {
        if (checked) {
          next[r.key] = true;
        } else {
          delete next[r.key];
        }
      }
      return next;
    });
  }

  const previewHtml = useMemo(() => {
    const sample = selectedRecipients[0] ?? visibleRecipients[0];
    return buildFoodCouponEmailHtml({
      participantName: sample?.name ?? "Participant Name",
      teamName: sample?.teamName ?? "Team Alpha",
      eventName: sample?.eventName ?? "SpaceCon Event",
      campaignTitle: title || "Food Coupon",
      customMessage: customMessage || "Present this QR code at the counter.",
      shortCode: "SC-A1B2C3",
      qrImageSrc: previewQrUrl,
      headerLogoSrc: "/SpaceCon_logo_blackbg.png",
    });
  }, [
    selectedRecipients,
    visibleRecipients,
    title,
    customMessage,
    previewQrUrl,
  ]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    setStatusMessage(null);

    if (selectedRecipients.length === 0) {
      setStatusMessage({
        type: "error",
        text: "Select at least one eligible participant below.",
      });
      return;
    }

    setSending(true);
    setSendProgress(null);

    const chunks: FoodRecipientCandidate[][] = [];
    for (let i = 0; i < selectedRecipients.length; i += SEND_CHUNK_SIZE) {
      chunks.push(selectedRecipients.slice(i, i + SEND_CHUNK_SIZE));
    }

    let totalSent = 0;
    let totalFailed = 0;
    let totalSkipped = 0;
    let firstErrorMessage: string | null = null;
    let processed = 0;

    try {
      for (let idx = 0; idx < chunks.length; idx++) {
        const chunk = chunks[idx];
        const isLastChunk = idx === chunks.length - 1;

        setSendProgress({
          processed,
          total: selectedRecipients.length,
          batchIndex: idx + 1,
          totalBatches: chunks.length,
        });

        const res = await fetch("/api/admin/food-coupons/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            eventSlug: eventFilter,
            subject,
            customMessage,
            recipients: chunk,
            skipDashboardRefresh: !isLastChunk,
          }),
        });

        const data = (await res.json()) as {
          error?: string;
          sentCount?: number;
          failedCount?: number;
          skippedCount?: number;
          firstErrorMessage?: string | null;
          campaigns?: FoodCampaignRecord[];
          coupons?: FoodCouponRecord[];
          recipients?: FoodRecipientCandidate[];
          missingEmailCount?: number;
        };

        if (!res.ok) {
          throw new Error(data.error ?? "Failed to send coupon emails");
        }

        totalSent += data.sentCount ?? 0;
        totalFailed += data.failedCount ?? 0;
        totalSkipped += data.skippedCount ?? 0;
        firstErrorMessage ??= data.firstErrorMessage ?? null;
        processed += chunk.length;

        setSendProgress({
          processed,
          total: selectedRecipients.length,
          batchIndex: idx + 1,
          totalBatches: chunks.length,
        });

        if (isLastChunk && data.campaigns && data.coupons && data.recipients) {
          onSent({
            campaigns: data.campaigns,
            coupons: data.coupons,
            recipients: data.recipients,
            missingEmailCount: data.missingEmailCount,
          });
        }
      }

      setSelectedKeys({});
      const parts = [`Sent ${totalSent}`];
      if (totalFailed > 0) parts.push(`failed ${totalFailed}`);
      if (totalSkipped > 0) parts.push(`skipped ${totalSkipped} already sent`);
      if (firstErrorMessage) parts.push(`(${firstErrorMessage})`);

      setStatusMessage({
        type: totalFailed > 0 && totalSent === 0 ? "error" : "success",
        text: parts.join(", ") + ".",
      });
    } catch (err) {
      const prefix = totalSent > 0 ? `Sent ${totalSent} before stopping: ` : "";
      setStatusMessage({
        type: "error",
        text:
          prefix +
          (err instanceof Error ? err.message : "Failed to send emails"),
      });
    } finally {
      setSending(false);
      setSendProgress(null);
    }
  }

  const allEligibleSelected =
    eligibleVisibleRecipients.length > 0 &&
    eligibleVisibleRecipients.every((r) => selectedKeys[r.key]);

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSend}
        className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Email Styling &amp; Message
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Duplicate lock active: each participant can receive only 1 coupon
              per meal across all admins.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="rounded-md border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {showPreview ? "Hide Preview" : "Preview Email"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Meal presets:
          </span>
          {MEAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTitle(preset)}
              className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                toMealKey(title) === toMealKey(preset)
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Coupon / Meal Title * (key: {currentMealKey || "-"})
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Email Subject *
            </span>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Custom Message
          </span>
          <textarea
            rows={3}
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={sending || selectedRecipients.length === 0}
            className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>
              {sending && sendProgress
                ? `Sending batch ${sendProgress.batchIndex}/${sendProgress.totalBatches}...`
                : sending
                  ? "Sending..."
                  : `Send QR Coupons (${selectedRecipients.length})`}
            </span>
          </button>
        </div>

        {sendProgress && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                Batch {sendProgress.batchIndex} of {sendProgress.totalBatches}
              </span>
              <span>
                {sendProgress.processed} / {sendProgress.total}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full bg-zinc-900 transition-all dark:bg-zinc-100"
                style={{
                  width: `${Math.round((sendProgress.processed / sendProgress.total) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {statusMessage && (
          <p
            className={`rounded-md px-3 py-2 text-xs ${
              statusMessage.type === "error"
                ? "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {statusMessage.text}
          </p>
        )}
      </form>

      {showPreview && (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 px-4 py-2.5 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Email Preview
          </div>
          <iframe
            title="Food coupon email preview"
            srcDoc={previewHtml}
            className="h-[460px] w-full bg-zinc-100"
          />
        </div>
      )}

      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              aria-label="Filter recipients by event"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="all">All Events ({recipients.length})</option>
              {FIXED_EVENTS.map((ev) => (
                <option key={ev.slug} value={ev.slug}>
                  {ev.name}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <input
                type="checkbox"
                checked={dedupeByEmail}
                onChange={(e) => setDedupeByEmail(e.target.checked)}
                className="rounded border-zinc-300"
              />
              Deduplicate by email
            </label>
            {missingEmailCount > 0 && (
              <span className="text-xs text-amber-600 dark:text-amber-400">
                {missingEmailCount} registered{" "}
                {missingEmailCount === 1 ? "member has" : "members have"} no
                email
              </span>
            )}
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search participants..."
              aria-label="Search participants"
              className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {visibleRecipients.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No participants with email addresses found. Import Unstop
              registrations under Events first.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allEligibleSelected}
                        disabled={eligibleVisibleRecipients.length === 0}
                        onChange={(e) => toggleAllEligible(e.target.checked)}
                        aria-label="Select all eligible participants"
                      />
                    </th>
                    <th className="px-4 py-3 font-medium">Participant</th>
                    <th className="px-4 py-3 font-medium">Email &amp; Phone</th>
                    <th className="px-4 py-3 font-medium">Team / Reg ID</th>
                    <th className="px-4 py-3 font-medium">Event</th>
                    <th className="px-4 py-3 font-medium">Meal Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {visibleRecipients.map((recipient) => {
                    const existing = existingByEmail.get(
                      recipient.email.trim().toLowerCase()
                    );
                    const locked = isRecipientLocked(existing);
                    const checked = !locked && Boolean(selectedKeys[recipient.key]);

                    return (
                      <tr
                        key={recipient.key}
                        onClick={() => {
                          if (locked) return;
                          setSelectedKeys((prev) => ({
                            ...prev,
                            [recipient.key]: !checked,
                          }));
                        }}
                        className={
                          locked
                            ? "bg-zinc-50/50 opacity-65 dark:bg-zinc-950/30"
                            : "cursor-pointer hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                        }
                      >
                        <td
                          className="px-4 py-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={locked}
                            onChange={(e) =>
                              setSelectedKeys((prev) => ({
                                ...prev,
                                [recipient.key]: e.target.checked,
                              }))
                            }
                            aria-label={`Select ${recipient.name}`}
                          />
                        </td>
                        <td className="px-4 py-2.5 font-medium text-zinc-900 dark:text-zinc-100">
                          {recipient.name}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-zinc-600 dark:text-zinc-300">
                          <p>{recipient.email}</p>
                          {recipient.phone && (
                            <p className="text-zinc-400">{recipient.phone}</p>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {[recipient.teamName, recipient.regId]
                            .filter(Boolean)
                            .join(" | ")}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {recipient.eventName}
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          {!existing ? (
                            <span className="text-zinc-400">Not sent</span>
                          ) : existing.status === "redeemed" ? (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              Redeemed
                            </span>
                          ) : existing.status === "revoked" ? (
                            <span className="text-rose-600 dark:text-rose-400">
                              Revoked
                            </span>
                          ) : existing.emailStatus === "failed" ? (
                            <span className="text-amber-600 dark:text-amber-400">
                              Failed (retryable)
                            </span>
                          ) : (
                            <span className="text-zinc-600 dark:text-zinc-300">
                              Sent
                              {existing.issuedBy
                                ? ` by ${existing.issuedBy}`
                                : ""}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

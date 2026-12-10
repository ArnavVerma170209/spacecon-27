"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, Search, Trash2 } from "lucide-react";
import { FIXED_EVENTS } from "@/lib/admin/events";
import type {
  FoodCampaignRecord,
  FoodCouponRecord,
  FoodCouponStatus,
  FoodRecipientCandidate,
} from "@/lib/admin/food-coupons";

interface CouponsLogTableProps {
  coupons: FoodCouponRecord[];
  campaigns: FoodCampaignRecord[];
  onUpdated: (payload: {
    campaigns: FoodCampaignRecord[];
    coupons: FoodCouponRecord[];
    recipients: FoodRecipientCandidate[];
  }) => void;
}

const PAGE_SIZE = 25;

const STATUS_OPTIONS: { value: FoodCouponStatus; label: string }[] = [
  { value: "issued", label: "Issued" },
  { value: "redeemed", label: "Redeemed" },
  { value: "revoked", label: "Revoked" },
];

const STATUS_BADGE: Record<FoodCouponStatus, string> = {
  issued: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  redeemed:
    "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  revoked:
    "bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
};

export function CouponsLogTable({
  coupons,
  campaigns,
  onUpdated,
}: CouponsLogTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | FoodCouponStatus>(
    "all"
  );
  const [eventFilter, setEventFilter] = useState("all");
  const [mealFilter, setMealFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const campaignById = useMemo(() => {
    const map = new Map<string, FoodCampaignRecord>();
    for (const c of campaigns) {
      map.set(c.id, c);
    }
    return map;
  }, [campaigns]);

  const mealOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of campaigns) {
      if (c.mealKey && !map.has(c.mealKey)) {
        map.set(c.mealKey, c.title);
      }
    }
    for (const c of coupons) {
      if (c.mealKey && !map.has(c.mealKey)) {
        map.set(c.mealKey, c.campaignTitle);
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [campaigns, coupons]);

  const eventNameBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const ev of FIXED_EVENTS) {
      map.set(ev.slug, ev.name);
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coupons.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (
        eventFilter !== "all" &&
        c.eventSlug !== eventFilter &&
        !c.eventSlugs.includes(eventFilter)
      ) {
        return false;
      }
      if (mealFilter !== "all" && c.mealKey !== mealFilter) return false;
      if (!q) return true;

      const campaign = campaignById.get(c.campaignId);
      const customMessage = campaign?.customMessage?.toLowerCase() ?? "";
      const eventNames = c.eventSlugs
        .map((slug) => eventNameBySlug.get(slug) ?? slug)
        .join(", ")
        .toLowerCase();

      return (
        c.participantName.toLowerCase().includes(q) ||
        c.participantEmail.toLowerCase().includes(q) ||
        c.shortCode.toLowerCase().includes(q) ||
        c.campaignTitle.toLowerCase().includes(q) ||
        customMessage.includes(q) ||
        eventNames.includes(q)
      );
    });
  }, [
    coupons,
    query,
    statusFilter,
    eventFilter,
    mealFilter,
    campaignById,
    eventNameBySlug,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  async function handleStatusChange(couponId: string, status: FoodCouponStatus) {
    const res = await fetch(
      `/api/admin/food-coupons/${encodeURIComponent(couponId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );

    if (res.ok) {
      const data = (await res.json()) as {
        campaigns: FoodCampaignRecord[];
        coupons: FoodCouponRecord[];
        recipients: FoodRecipientCandidate[];
      };
      onUpdated(data);
    }
  }

  async function handleResend(coupon: FoodCouponRecord) {
    setResendingId(coupon.id);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/food-coupons/${encodeURIComponent(coupon.id)}/resend`,
        { method: "POST" }
      );
      const data = (await res.json()) as {
        error?: string;
        campaigns?: FoodCampaignRecord[];
        coupons?: FoodCouponRecord[];
        recipients?: FoodRecipientCandidate[];
      };

      if (data.campaigns && data.coupons && data.recipients) {
        onUpdated({
          campaigns: data.campaigns,
          coupons: data.coupons,
          recipients: data.recipients,
        });
      }

      if (!res.ok) {
        setFeedback(data.error ?? "Failed to resend coupon.");
      } else {
        setFeedback(
          `Resent same QR (${coupon.shortCode}) to ${coupon.participantEmail}.`
        );
      }
    } finally {
      setResendingId(null);
    }
  }

  async function handleResetSystem() {
    setResetting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/food-coupons/reset", {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        error?: string;
        campaigns?: FoodCampaignRecord[];
        coupons?: FoodCouponRecord[];
        recipients?: FoodRecipientCandidate[];
      };

      if (data.campaigns && data.coupons && data.recipients) {
        onUpdated({
          campaigns: data.campaigns,
          coupons: data.coupons,
          recipients: data.recipients,
        });
      }

      if (!res.ok) {
        setFeedback(data.error ?? "Failed to reset QR system.");
      } else {
        setConfirmReset(false);
        setPage(1);
        setFeedback("QR coupon system reset. All campaigns and logs cleared.");
      }
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | FoodCouponStatus);
              setPage(1);
            }}
            aria-label="Filter coupons by status"
            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="all">All Status ({coupons.length})</option>
            <option value="issued">
              Issued ({coupons.filter((c) => c.status === "issued").length})
            </option>
            <option value="redeemed">
              Redeemed ({coupons.filter((c) => c.status === "redeemed").length})
            </option>
            <option value="revoked">
              Revoked ({coupons.filter((c) => c.status === "revoked").length})
            </option>
          </select>

          <select
            value={eventFilter}
            onChange={(e) => {
              setEventFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter coupons by event"
            className="max-w-[200px] rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="all">All Events</option>
            {FIXED_EVENTS.map((ev) => (
              <option key={ev.slug} value={ev.slug}>
                {ev.name}
              </option>
            ))}
          </select>

          <select
            value={mealFilter}
            onChange={(e) => {
              setMealFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter coupons by meal or preset"
            className="max-w-[180px] rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="all">All Meals / Presets</option>
            {mealOptions.map((meal) => (
              <option key={meal.key} value={meal.key}>
                {meal.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, code, message..."
              aria-label="Search issued coupons"
              className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset QR system
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetSystem}
                disabled={resetting}
                className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {resetting ? "Resetting..." : "Confirm reset all"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                disabled={resetting}
                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <p className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {feedback}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          No food coupons match your filters.
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {paginated.map((coupon) => {
              const eventName =
                coupon.eventSlugs
                  .map((slug) => eventNameBySlug.get(slug) ?? slug)
                  .join(", ") || coupon.eventSlug;
              const customMsg = campaignById.get(coupon.campaignId)?.customMessage;

              return (
                <div
                  key={coupon.id}
                  className="space-y-2.5 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {coupon.participantName}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {coupon.participantEmail}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS_BADGE[coupon.status]}`}
                    >
                      {coupon.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                    <span>{coupon.campaignTitle}</span>
                    <span className="font-mono text-zinc-500 dark:text-zinc-400">
                      {coupon.shortCode}
                    </span>
                    <span
                      className={
                        coupon.emailStatus === "sent"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }
                    >
                      Email: {coupon.emailStatus}
                    </span>
                  </div>

                  <div className="space-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <p>Event: {eventName}</p>
                    {customMsg && (
                      <p className="line-clamp-2">Message: {customMsg}</p>
                    )}
                    <p>Issued by: {coupon.issuedBy || "-"}</p>
                    {coupon.redeemedAt && (
                      <p className="text-emerald-700 dark:text-emerald-400">
                        Scanned: {new Date(coupon.redeemedAt).toLocaleString()}
                        {coupon.redeemedBy ? ` by ${coupon.redeemedBy}` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-zinc-200 pt-2.5 dark:border-zinc-800">
                    <select
                      value={coupon.status}
                      onChange={(e) =>
                        handleStatusChange(
                          coupon.id,
                          e.target.value as FoodCouponStatus
                        )
                      }
                      aria-label={`Status for ${coupon.participantName}`}
                      className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {coupon.status !== "revoked" && (
                      <button
                        type="button"
                        onClick={() => handleResend(coupon)}
                        disabled={resendingId === coupon.id}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <RotateCw className="h-3 w-3" />
                        <span>
                          {resendingId === coupon.id ? "Sending..." : "Resend"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-hidden rounded-lg border border-zinc-200 bg-white md:block dark:border-zinc-800 dark:bg-zinc-900">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <th className="px-4 py-3 font-medium">Participant</th>
                    <th className="px-4 py-3 font-medium">Event &amp; Meal</th>
                    <th className="px-4 py-3 font-medium">Code</th>
                    <th className="px-4 py-3 font-medium">Delivery</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">
                      Issued / Redeemed
                    </th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {paginated.map((coupon) => {
                    const eventName =
                      coupon.eventSlugs
                        .map((slug) => eventNameBySlug.get(slug) ?? slug)
                        .join(", ") || coupon.eventSlug;
                    const customMsg = campaignById.get(
                      coupon.campaignId
                    )?.customMessage;

                    return (
                      <tr
                        key={coupon.id}
                        className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100">
                            {coupon.participantName}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {coupon.participantEmail}
                          </p>
                        </td>
                        <td className="max-w-xs px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100">
                            {coupon.campaignTitle}
                          </p>
                          <p className="truncate text-zinc-500 dark:text-zinc-400">
                            {eventName}
                          </p>
                          {customMsg && (
                            <p
                              title={customMsg}
                              className="truncate text-[11px] text-zinc-400 dark:text-zinc-500"
                            >
                              {customMsg}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                          {coupon.shortCode}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span
                            className={
                              coupon.emailStatus === "sent"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }
                          >
                            {coupon.emailStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={coupon.status}
                            onChange={(e) =>
                              handleStatusChange(
                                coupon.id,
                                e.target.value as FoodCouponStatus
                              )
                            }
                            aria-label={`Status for ${coupon.participantName}`}
                            className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                          <p>By: {coupon.issuedBy || "-"}</p>
                          {coupon.redeemedAt && (
                            <p>
                              Redeemed:{" "}
                              {new Date(coupon.redeemedAt).toLocaleString()}
                              {coupon.redeemedBy
                                ? ` (${coupon.redeemedBy})`
                                : ""}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {coupon.status !== "revoked" && (
                            <button
                              type="button"
                              onClick={() => handleResend(coupon)}
                              disabled={resendingId === coupon.id}
                              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                              <RotateCw className="h-3 w-3" />
                              <span>
                                {resendingId === coupon.id
                                  ? "Sending..."
                                  : "Resend"}
                              </span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              Showing {(safePage - 1) * PAGE_SIZE + 1}-
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="px-2">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

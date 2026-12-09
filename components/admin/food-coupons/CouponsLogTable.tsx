"use client";

import { useMemo, useState } from "react";
import { RotateCw, Search } from "lucide-react";
import type {
  FoodCampaignRecord,
  FoodCouponRecord,
  FoodCouponStatus,
  FoodRecipientCandidate,
} from "@/lib/admin/food-coupons";

interface CouponsLogTableProps {
  coupons: FoodCouponRecord[];
  onUpdated: (payload: {
    campaigns: FoodCampaignRecord[];
    coupons: FoodCouponRecord[];
    recipients: FoodRecipientCandidate[];
  }) => void;
}

const STATUS_OPTIONS: { value: FoodCouponStatus; label: string }[] = [
  { value: "issued", label: "Issued" },
  { value: "redeemed", label: "Redeemed" },
  { value: "revoked", label: "Revoked" },
];

export function CouponsLogTable({ coupons, onUpdated }: CouponsLogTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | FoodCouponStatus>(
    "all"
  );
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coupons.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.participantName.toLowerCase().includes(q) ||
        c.participantEmail.toLowerCase().includes(q) ||
        c.shortCode.toLowerCase().includes(q) ||
        c.campaignTitle.toLowerCase().includes(q)
      );
    });
  }, [coupons, query, statusFilter]);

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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | FoodCouponStatus)
            }
            aria-label="Filter coupons by status"
            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="all">All ({coupons.length})</option>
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
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, or code..."
            aria-label="Search issued coupons"
            className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {feedback && (
        <p className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {feedback}
        </p>
      )}

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No food coupons issued yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="px-4 py-3 font-medium">Participant</th>
                  <th className="px-4 py-3 font-medium">Meal</th>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Delivery</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Issued / Redeemed</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filtered.map((coupon) => (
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
                    <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300">
                      {coupon.campaignTitle}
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
                          {coupon.redeemedBy ? ` (${coupon.redeemedBy})` : ""}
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import type {
  FoodCampaignRecord,
  FoodCouponRecord,
  FoodRecipientCandidate,
} from "@/lib/admin/food-coupons";
import { CouponComposer } from "./CouponComposer";
import { CouponScanner } from "./CouponScanner";
import { CouponsLogTable } from "./CouponsLogTable";

type TabId = "send" | "scan" | "log";

interface FoodCouponsWorkspaceProps {
  initialData: {
    campaigns: FoodCampaignRecord[];
    coupons: FoodCouponRecord[];
    recipients: FoodRecipientCandidate[];
    missingEmailCount?: number;
  };
}

export function FoodCouponsWorkspace({
  initialData,
}: FoodCouponsWorkspaceProps) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState<TabId>("send");

  const tabs: { id: TabId; label: string }[] = [
    { id: "send", label: "Send Coupons" },
    { id: "scan", label: "Scan & Verify" },
    { id: "log", label: `Issued Log (${data.coupons.length})` },
  ];

  async function refreshDashboard() {
    const res = await fetch("/api/admin/food-coupons/dashboard");
    if (res.ok) {
      setData((await res.json()) as FoodCouponsWorkspaceProps["initialData"]);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "border-zinc-900 font-medium text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                  : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "send" && (
        <CouponComposer
          recipients={data.recipients}
          coupons={data.coupons}
          missingEmailCount={data.missingEmailCount}
          onSent={(updated) => setData(updated)}
        />
      )}

      {activeTab === "scan" && (
        <CouponScanner
          coupons={data.coupons}
          onRedeemed={refreshDashboard}
        />
      )}

      {activeTab === "log" && (
        <CouponsLogTable
          coupons={data.coupons}
          campaigns={data.campaigns}
          onUpdated={setData}
        />
      )}
    </div>
  );
}

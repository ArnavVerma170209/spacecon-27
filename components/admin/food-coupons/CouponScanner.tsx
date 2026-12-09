"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import type {
  CouponVerifyResult,
  FoodCouponRecord,
} from "@/lib/admin/food-coupons";

interface CouponScannerProps {
  coupons: FoodCouponRecord[];
  onRedeemed: () => Promise<void> | void;
}

export function CouponScanner({ coupons, onRedeemed }: CouponScannerProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraPaused, setCameraPaused] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [result, setResult] = useState<CouponVerifyResult | null>(null);

  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const verifyingRef = useRef(false);
  const lastScannedRef = useRef<{ code: string; at: number } | null>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scannerElementId = "food-coupon-qr-reader";

  const recentScans = useMemo(() => {
    return coupons
      .filter((c) => c.status === "redeemed" && c.redeemedAt)
      .sort((a, b) => (b.redeemedAt ?? "").localeCompare(a.redeemedAt ?? ""))
      .slice(0, 20);
  }, [coupons]);

  const redeemedCount = useMemo(
    () => coupons.filter((c) => c.status === "redeemed").length,
    [coupons]
  );

  const resumeCamera = useCallback(() => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    if (scannerRef.current) {
      try {
        scannerRef.current.resume();
        setCameraPaused(false);
      } catch {
        // Ignore resume errors if camera was stopped
      }
    }
  }, []);

  const verifyCode = useCallback(
    async (code: string, pauseCameraOnRead: boolean) => {
      const trimmed = code.trim();
      if (!trimmed || verifyingRef.current) return;

      const now = Date.now();
      const prev = lastScannedRef.current;
      if (
        pauseCameraOnRead &&
        prev &&
        prev.code === trimmed &&
        now - prev.at < 6000
      ) {
        return;
      }
      lastScannedRef.current = { code: trimmed, at: now };

      verifyingRef.current = true;
      setVerifying(true);

      if (pauseCameraOnRead && scannerRef.current) {
        try {
          scannerRef.current.pause(true);
          setCameraPaused(true);
        } catch {
          // Ignore pause errors
        }
      }

      try {
        const res = await fetch("/api/admin/food-coupons/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: trimmed }),
        });

        const data = (await res.json()) as CouponVerifyResult;
        setResult(data);
        await onRedeemed();
      } catch {
        setResult({
          outcome: "invalid",
          message: "Network error while verifying coupon.",
          coupon: null,
        });
      } finally {
        verifyingRef.current = false;
        setVerifying(false);
        if (pauseCameraOnRead) {
          resumeTimerRef.current = setTimeout(() => {
            resumeCamera();
          }, 1500);
        }
      }
    },
    [onRedeemed, resumeCamera]
  );

  const stopCamera = useCallback(async () => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    const instance = scannerRef.current;
    scannerRef.current = null;
    setCameraActive(false);
    setCameraPaused(false);
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        instance.clear();
      } catch {
        // Ignore cleanup errors when unmounting
      }
    }
  }, []);

  async function startCamera() {
    setCameraError(null);
    setResult(null);
    setCameraPaused(false);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(scannerElementId);
      scannerRef.current = scanner;
      setCameraActive(true);

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          void verifyCode(decodedText, true);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
    } catch (err) {
      setCameraActive(false);
      setCameraPaused(false);
      scannerRef.current = null;
      setCameraError(
        err instanceof Error
          ? err.message
          : "Unable to access camera. Check browser permissions or use HTTPS."
      );
    }
  }

  function handleScanNext() {
    setResult(null);
    if (scannerRef.current && cameraPaused) {
      resumeCamera();
    }
  }

  async function handleRefreshFeed() {
    setRefreshing(true);
    try {
      await onRedeemed();
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera]);

  async function handleManualSubmit(e: FormEvent) {
    e.preventDefault();
    await verifyCode(manualCode, cameraActive);
    setManualCode("");
  }

  return (
    <div className="space-y-5">
      {result && (
        <div
          className={`rounded-lg border p-4 ${
            result.outcome === "redeemed"
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100"
              : result.outcome === "already_redeemed"
                ? "border-amber-500/40 bg-amber-500/15 text-amber-950 dark:text-amber-100"
                : "border-rose-500/40 bg-rose-500/15 text-rose-950 dark:text-rose-100"
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              {result.outcome === "redeemed" ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : result.outcome === "already_redeemed" ? (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
              )}

              <div className="min-w-0 flex-1 space-y-1 break-words text-xs">
                <p className="text-base font-semibold">{result.message}</p>
                {result.coupon && (
                  <>
                    <p className="break-all text-sm font-medium">
                      {result.coupon.participantName} (
                      {result.coupon.participantEmail})
                    </p>
                    <p>
                      <strong>Meal:</strong> {result.coupon.campaignTitle} |{" "}
                      <strong>Code:</strong> {result.coupon.shortCode}
                      {result.coupon.teamName
                        ? ` | Team: ${result.coupon.teamName}`
                        : ""}
                    </p>
                    {result.coupon.redeemedAt && (
                      <p>
                        <strong>Redeemed:</strong>{" "}
                        {new Date(result.coupon.redeemedAt).toLocaleString()}
                        {result.coupon.redeemedBy
                          ? ` by ${result.coupon.redeemedBy}`
                          : ""}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleScanNext}
              className="shrink-0 rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {cameraPaused ? "Scan Next" : "Clear"}
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-3 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Camera QR Scanner
              </h2>
            </div>
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
              >
                <Camera className="h-3.5 w-3.5" />
                Start Camera
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void stopCamera()}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <CameraOff className="h-3.5 w-3.5" />
                Stop Camera
              </button>
            )}
          </div>

          <div
            id={scannerElementId}
            className="min-h-[240px] w-full overflow-hidden rounded-md border border-zinc-200 bg-zinc-50 [&_video]:!h-auto [&_video]:!max-w-full dark:border-zinc-800 dark:bg-zinc-950"
          />

          {cameraError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {cameraError}
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-4 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Manual Code Verification
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Enter the backup code (e.g. SC-A1B2C3) or full QR token if the
            camera cannot read the screen.
          </p>

          <form
            onSubmit={handleManualSubmit}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="SC-XXXXXX or QR token"
              className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-sm text-zinc-900 placeholder:font-sans placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="submit"
              disabled={verifying || !manualCode.trim()}
              className="rounded-md bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {verifying ? "Checking..." : "Verify"}
            </button>
          </form>

          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Recent Scans Across All Queues ({redeemedCount} /{" "}
                {coupons.length} redeemed)
              </p>
              <button
                type="button"
                onClick={handleRefreshFeed}
                disabled={refreshing}
                className="inline-flex items-center gap-1 rounded border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <RefreshCw
                  className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            {recentScans.length === 0 ? (
              <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                No coupons scanned yet.
              </p>
            ) : (
              <ul className="mt-3 max-h-64 divide-y divide-zinc-200 overflow-y-auto rounded-md border border-zinc-200 text-xs dark:divide-zinc-800 dark:border-zinc-800">
                {recentScans.map((scan) => (
                  <li
                    key={scan.id}
                    className="flex items-center justify-between gap-3 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                        {scan.participantName} ({scan.shortCode})
                      </p>
                      <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {scan.campaignTitle} | Scanned by{" "}
                        {scan.redeemedBy || "admin"}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-zinc-400">
                      {scan.redeemedAt
                        ? new Date(scan.redeemedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

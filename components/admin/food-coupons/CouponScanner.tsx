"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Camera, CameraOff, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { CouponVerifyResult } from "@/lib/admin/food-coupons";

interface CouponScannerProps {
  onRedeemed: () => void;
}

export function CouponScanner({ onRedeemed }: CouponScannerProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<CouponVerifyResult | null>(null);

  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const lastScannedRef = useRef<{ code: string; at: number } | null>(null);
  const scannerElementId = "food-coupon-qr-reader";

  const verifyCode = useCallback(
    async (code: string) => {
      const trimmed = code.trim();
      if (!trimmed || verifying) return;

      setVerifying(true);
      try {
        const res = await fetch("/api/admin/food-coupons/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: trimmed }),
        });

        const data = (await res.json()) as CouponVerifyResult;
        setResult(data);
        if (data.outcome === "redeemed") {
          onRedeemed();
        }
      } catch {
        setResult({
          outcome: "invalid",
          message: "Network error while verifying coupon.",
          coupon: null,
        });
      } finally {
        setVerifying(false);
      }
    },
    [verifying, onRedeemed]
  );

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    setCameraActive(false);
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
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(scannerElementId);
      scannerRef.current = scanner;
      setCameraActive(true);

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          const now = Date.now();
          const prev = lastScannedRef.current;
          if (prev && prev.code === decodedText && now - prev.at < 3000) {
            return;
          }
          lastScannedRef.current = { code: decodedText, at: now };
          void verifyCode(decodedText);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
    } catch (err) {
      setCameraActive(false);
      scannerRef.current = null;
      setCameraError(
        err instanceof Error
          ? err.message
          : "Unable to access camera. Check browser permissions or use HTTPS."
      );
    }
  }

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera]);

  async function handleManualSubmit(e: FormEvent) {
    e.preventDefault();
    await verifyCode(manualCode);
    setManualCode("");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Camera QR Scanner
            </h2>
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
            className="min-h-[260px] overflow-hidden rounded-md border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
          />

          {cameraError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {cameraError}
            </p>
          )}
        </div>

        <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Manual Code Verification
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Enter the backup code (e.g. SC-A1B2C3) or full QR token if the
            camera cannot read the screen.
          </p>

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="SC-XXXXXX or QR token"
              className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-sm text-zinc-900 placeholder:font-sans placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="submit"
              disabled={verifying || !manualCode.trim()}
              className="rounded-md bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {verifying ? "Checking..." : "Verify"}
            </button>
          </form>

          {result && (
            <div
              className={`rounded-lg border p-4 ${
                result.outcome === "redeemed"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                  : result.outcome === "already_redeemed"
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-900 dark:text-rose-200"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {result.outcome === "redeemed" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : result.outcome === "already_redeemed" ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                )}

                <div className="space-y-1 text-xs">
                  <p className="text-sm font-semibold">{result.message}</p>
                  {result.coupon && (
                    <>
                      <p>
                        <strong>Participant:</strong>{" "}
                        {result.coupon.participantName} (
                        {result.coupon.participantEmail})
                      </p>
                      <p>
                        <strong>Meal:</strong> {result.coupon.campaignTitle} |{" "}
                        <strong>Code:</strong> {result.coupon.shortCode}
                      </p>
                      {result.coupon.teamName && (
                        <p>
                          <strong>Team:</strong> {result.coupon.teamName}
                        </p>
                      )}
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

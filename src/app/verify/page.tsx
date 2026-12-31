"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { QrCode, Camera, Search, AlertTriangle, ShieldCheck } from "lucide-react";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  function extractPublicId(raw: string): string {
    const trimmed = raw.trim();
    const match = trimmed.match(/\/passport\/([A-Za-z0-9-_]+)/i);
    if (match?.[1]) return match[1].toUpperCase();
    return trimmed.toUpperCase();
  }

  function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const id = extractPublicId(code);
    if (!id) return;
    router.push(`/passport/${encodeURIComponent(id)}`);
  }

  async function startCameraScanner() {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Use native BarcodeDetector if available in Chromium/Android browsers
      type BarcodeDetectorLike = new (opts: { formats: string[] }) => {
        detect: (el: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
      };
      const BarcodeDetectorCtor = (window as unknown as { BarcodeDetector?: BarcodeDetectorLike }).BarcodeDetector;
      if (BarcodeDetectorCtor && videoRef.current) {
        const detector = new BarcodeDetectorCtor({ formats: ["qr_code"] });
        const scanLoop = async () => {
          if (!videoRef.current || !streamRef.current) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            const raw = barcodes[0]?.rawValue;
            if (raw) {
              stopCamera();
              const id = extractPublicId(raw);
              router.push(`/passport/${encodeURIComponent(id)}`);
              return;
            }
          } catch {
            // Continue polling
          }
          requestAnimationFrame(scanLoop);
        };
        requestAnimationFrame(scanLoop);
      } else {
        setCameraError(
          "Camera preview started. Your browser does not support native BarcodeDetector — enter the printed Craft Passport ID below."
        );
      }
    } catch {
      setCameraError(
        "Camera permission unavailable on this device. Use manual Craft Passport ID entry below."
      );
      setCameraActive(false);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div className="space-y-2 text-center">
        <p className="text-xs tracking-[0.14em] text-brass font-medium">
          CRAFT PASSPORT VERIFICATION
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2b251f]">
          Verify a handmade piece
        </h1>
        <p className="text-sm text-subdued max-w-xl mx-auto">
          Scan the VIRSA QR hangtag with your camera or enter the public Craft Passport identifier printed on the label.
        </p>
      </div>

      {/* Manual Entry Card */}
      <div className="bg-white rounded-md border border-hairline p-6 sm:p-8 space-y-6">
        <form onSubmit={handleLookup} className="space-y-3">
          <label
            htmlFor="passport-id-input"
            className="block text-xs font-semibold text-forest"
          >
            Enter Craft Passport Identifier
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-subdued absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="passport-id-input"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. LKO-CHK-2026-0042"
                className="w-full pl-10 pr-3 py-3 rounded-sm border border-hairline bg-ivory font-mono text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-sm bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium shrink-0"
            >
              Verify Passport
            </button>
          </div>
        </form>

        {/* Camera Scanner Toggle */}
        <div className="pt-4 border-t border-hairline space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-charcoal flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-forest" />
              Camera QR Scanner
            </span>
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCameraScanner}
                className="px-3.5 py-1.5 rounded-sm border border-forest/30 bg-ivory hover:bg-linen text-forest text-xs font-medium"
              >
                Open Camera Scanner
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="px-3.5 py-1.5 rounded-sm border border-terracotta/40 text-terracotta text-xs font-medium"
              >
                Stop Camera
              </button>
            )}
          </div>

          {cameraActive && (
            <div className="overflow-hidden rounded-sm border border-hairline bg-black aspect-video max-h-64">
              <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
            </div>
          )}

          {cameraError && (
            <p className="text-xs text-subdued bg-linen/70 p-3 rounded-sm border border-hairline">
              {cameraError}
            </p>
          )}
        </div>
      </div>

      {/* Quick Test Identifiers for Judges */}
      <div className="bg-linen/70 rounded-md border border-hairline p-6 space-y-4">
        <p className="text-xs font-semibold text-forest flex items-center gap-1.5">
          <QrCode className="w-4 h-4 text-brass" />
          Demonstration Identifiers (Test Trust States)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <Link
            href="/passport/LKO-CHK-2026-0042"
            className="p-3.5 rounded-[20px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs hover:border-forest/40 space-y-1"
          >
            <p className="font-mono font-semibold text-forest flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> LKO-CHK-2026-0042
            </p>
            <p className="text-subdued">Lucknow Chikankari kurta · Check review and integrity</p>
          </Link>
          <Link
            href="/passport/LKO-CHK-2026-0099"
            className="p-3.5 rounded-sm bg-white border border-terracotta/30 hover:border-terracotta space-y-1"
          >
            <p className="font-mono font-semibold text-terracotta flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> LKO-CHK-2026-0099
            </p>
            <p className="text-subdued">Revoked passport (duplicate tag withdrawn)</p>
          </Link>
          <Link
            href="/passport/FAKE-9999-UNKNOWN"
            className="p-3.5 rounded-[20px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs hover:border-forest/40 space-y-1"
          >
            <p className="font-mono font-semibold text-charcoal">FAKE-9999-UNKNOWN</p>
            <p className="text-subdued">Unknown identifier safe-error handling</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

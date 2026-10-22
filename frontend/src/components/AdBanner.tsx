import React, { useEffect, useRef } from "react";

interface AdBannerProps {
  slot?: string;
  format?: "auto" | "rectangle" | "horizontal";
  responsive?: boolean;
  className?: string;
}

export default function AdBanner({
  slot = "0000000000",
  format = "auto",
  responsive = true,
  className = "",
}: AdBannerProps) {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && (window as any).adsbygoogle) {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      }
    } catch {
      // AdSense script not loaded yet or blocked by ad-blocker
    }
  }, []);

  return (
    <div
      ref={adRef}
      className={`relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-center my-6 ${className}`}
    >
      <div className="text-[10px] uppercase tracking-wider text-haze/60 mb-2">Advertisement</div>

      {/* Real Google AdSense Tag if active */}
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client="ca-pub-0000000000000000"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />

      {/* Non-intrusive elegant placeholder when ads are awaiting approval or running locally */}
      <div className="py-3 px-4 rounded-xl border border-dashed border-white/10 text-xs text-haze/80 flex items-center justify-center gap-2">
        <span className="text-ember font-medium">⚡ The Quick Toolz Sponsor Slot</span>
        <span className="hidden sm:inline text-haze/50">•</span>
        <span className="hidden sm:inline text-haze/60">High-speed, 100% private in-browser utilities</span>
      </div>
    </div>
  );
}

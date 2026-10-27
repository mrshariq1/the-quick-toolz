import React, { useEffect, useRef } from "react";

interface AdsterraNativeBannerProps {
  className?: string;
}

export default function AdsterraNativeBanner({ className = "" }: AdsterraNativeBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    try {
      // Create script element specifically for this Adsterra native container
      const script = document.createElement("script");
      script.type = "text/javascript";
      script.src = "https://bauval.org/21/f01e26fcf854ebd2d7f0708e4d312122";
      script.async = true;
      script.setAttribute("data-cfasync", "false");

      // Append script inside or right next to container
      container.appendChild(script);
    } catch (err) {
      console.error("Adsterra native banner injection error:", err);
    }
  }, []);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-center my-6 flex flex-col items-center justify-center ${className}`}
    >
      <div className="text-[10px] uppercase tracking-wider text-haze/60 mb-2">Sponsored Recommendations</div>

      {/* Required Adsterra native container */}
      <div
        id="container-f01e26fcf854ebd2d7f0708e4d312122"
        ref={containerRef}
        className="w-full min-h-[90px] flex items-center justify-center overflow-hidden"
      >
        <div className="py-2.5 px-4 rounded-xl border border-dashed border-white/10 text-xs text-haze/70 flex items-center justify-center gap-2">
          <span className="text-ember font-medium">⚡ Sponsored Recommendations</span>
        </div>
      </div>
    </div>
  );
}

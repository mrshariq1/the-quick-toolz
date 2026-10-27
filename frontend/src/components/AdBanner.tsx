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
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear previous banner if already rendered
    container.innerHTML = "";

    try {
      // Set Adsterra atOptions globally
      (window as any).atOptions = {
        'key' : '840d8d44d4d523a50f3d8c85e99bb591',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };

      // Create and append Adsterra script
      const script = document.createElement("script");
      script.type = "text/javascript";
      script.src = "https://bauval.org/22/840d8d44d4d523a50f3d8c85e99bb591";
      script.async = true;

      container.appendChild(script);
    } catch (err) {
      console.error("Adsterra banner script error:", err);
    }
  }, []);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-center my-6 flex flex-col items-center justify-center ${className}`}
    >
      <div className="text-[10px] uppercase tracking-wider text-haze/60 mb-2">Advertisement</div>

      {/* Adsterra Banner Container */}
      <div ref={containerRef} className="min-h-[250px] min-w-[300px] flex items-center justify-center overflow-hidden">
        {/* Fallback placeholder while ad loads */}
        <div className="py-3 px-4 rounded-xl border border-dashed border-white/10 text-xs text-haze/80 flex items-center justify-center gap-2">
          <span className="text-ember font-medium">⚡ The Quick Toolz Sponsor Slot</span>
        </div>
      </div>
    </div>
  );
}

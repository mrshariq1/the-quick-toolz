import React, { useEffect, useRef } from "react";

interface AdsterraBannerProps {
  className?: string;
}

export default function AdsterraBanner({ className = "" }: AdsterraBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    try {
      // Set global atOptions safely without conflicting with Monetag or other scripts
      (window as any).atOptions = {
        'key' : '840d8d44d4d523a50f3d8c85e99bb591',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };

      const script = document.createElement("script");
      script.type = "text/javascript";
      script.src = "https://bauval.org/22/840d8d44d4d523a50f3d8c85e99bb591";
      script.async = true;

      container.appendChild(script);
    } catch (err) {
      console.error("AdsterraBanner script injection error:", err);
    }
  }, []);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-center my-6 flex flex-col items-center justify-center ${className}`}
    >
      <div className="text-[10px] uppercase tracking-wider text-haze/60 mb-2">Advertisement</div>
      <div ref={containerRef} className="min-h-[250px] min-w-[300px] flex items-center justify-center overflow-hidden">
        <div className="py-3 px-4 rounded-xl border border-dashed border-white/10 text-xs text-haze/80 flex items-center justify-center gap-2">
          <span className="text-ember font-medium">⚡ Sponsored Ad Slot</span>
        </div>
      </div>
    </div>
  );
}

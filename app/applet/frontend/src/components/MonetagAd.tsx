import React, { useEffect } from "react";

export default function MonetagAd() {
  useEffect(() => {
    // Check if script is already injected to prevent duplicates
    if (document.getElementById("monetag-script")) return;

    try {
      const script = document.createElement("script");
      script.id = "monetag-script";
      script.dataset.zone = "12118251";
      script.src = "https://al5sm.com/tag.min.js";
      script.async = true;
      
      const target = [document.documentElement, document.body].filter(Boolean).pop();
      if (target) {
        target.appendChild(script);
      }
    } catch (err) {
      console.error("Monetag ad script injection error:", err);
    }
  }, []);

  return null;
}

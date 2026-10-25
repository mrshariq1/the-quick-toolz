import React, { useEffect } from "react";

export default function MonetagMultitag() {
  useEffect(() => {
    if (document.getElementById("monetag-multitag-script")) return;

    try {
      const script = document.createElement("script");
      script.id = "monetag-multitag-script";
      script.src = "https://quge5.com/88/tag.min.js";
      script.setAttribute("data-zone", "302070");
      script.async = true;
      script.setAttribute("data-cfasync", "false");
      
      document.head.appendChild(script);
    } catch (err) {
      console.error("Monetag Multitag script injection error:", err);
    }
  }, []);

  return null;
}

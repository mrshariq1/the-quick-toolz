import React from "react";

interface AdsterraDirectLinkProps {
  className?: string;
  children?: React.ReactNode;
  label?: string;
}

export default function AdsterraDirectLink({
  className = "",
  children,
  label = "🚀 Unlock Premium Feature / Bonus",
}: AdsterraDirectLinkProps) {
  const directLinkUrl = "https://araplhn.org/4/9106ac8fa9eaf832b1fa2df5a88bb5d4";

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // Open Adsterra direct link in a new tab safely
    window.open(directLinkUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <a
      href={directLinkUrl}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn2 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium transition cursor-pointer ${className}`}
    >
      <span>{children || label}</span>
    </a>
  );
}

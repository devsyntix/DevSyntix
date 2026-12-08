import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showWordmark?: boolean;
  preload?: boolean;
}

export default function BrandLogo({
  className = "",
  size = "md",
  showWordmark = true,
  preload = false,
}: BrandLogoProps) {
  const iconDimensions = {
    sm: { width: 26, height: 26, wordmarkHeight: 14 },
    md: { width: 30, height: 30, wordmarkHeight: 17 },
    lg: { width: 38, height: 38, wordmarkHeight: 22 },
    xl: { width: 46, height: 46, wordmarkHeight: 28 },
  }[size];

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image
        src="/brand/logo.png"
        alt="DevSyntix — Custom Software Development and SaaS Solutions"
        width={iconDimensions.width * 2}
        height={iconDimensions.height * 2}
        style={{ width: `${iconDimensions.width}px`, height: `${iconDimensions.height}px` }}
        className="object-contain transition-transform duration-300 group-hover:scale-105"
        preload={preload}
      />

      {/* Official DEVSYNTIX 3D Wordmark with Electric Blue Accent */}
      {showWordmark && (
        <div className="flex items-center">
          <Image
            src="/brand/wordmark-white.png"
            alt="DevSyntix — Software Development & SaaS Solutions"
            width={790}
            height={101}
            style={{ height: `${iconDimensions.wordmarkHeight}px`, width: "auto" }}
            className="object-contain transition-transform duration-200 group-hover:brightness-110"
            preload={preload}
          />
        </div>
      )}
    </div>
  );
}

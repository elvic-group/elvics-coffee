"use client";

import { cn } from "@/lib/utils";

interface ShimmerButtonProps {
  children: React.ReactNode;
  className?: string;
  shimmerColor?: string;
  shimmerSize?: string;
  borderRadius?: string;
  shimmerDuration?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function ShimmerButton({
  children,
  className,
  shimmerColor = "rgba(255,255,255,0.1)",
  shimmerSize = "200%",
  borderRadius = "1rem",
  shimmerDuration = "2s",
  onClick,
  type = "button",
  disabled = false,
}: ShimmerButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ borderRadius }}
      className={cn(
        "group relative inline-flex items-center justify-center overflow-hidden bg-gradient-to-r from-amber-600 to-caramel-600 px-8 py-4 font-bold text-white shadow-lg shadow-amber-500/20 transition-all duration-300 hover:shadow-amber-500/30 active:scale-[0.98] disabled:opacity-50",
        className,
      )}
    >
      <span
        className="absolute inset-0"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${shimmerColor} 50%, transparent 100%)`,
          backgroundSize: shimmerSize,
          animation: `shimmer ${shimmerDuration} infinite`,
        }}
      />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </button>
  );
}

interface ShimmerTextProps {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  shimmerColor?: string;
}

export function ShimmerText({
  children,
  className,
  as: Tag = "span",
  shimmerColor = "rgba(255,255,255,0.08)",
}: ShimmerTextProps) {
  return (
    <Tag
      className={cn(
        "relative inline-block overflow-hidden",
        className,
      )}
    >
      <span className="relative z-10">{children}</span>
      <span
        className="absolute inset-0 -z-10"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${shimmerColor} 50%, transparent 100%)`,
          backgroundSize: "200%",
          animation: "shimmer 3s infinite",
        }}
      />
    </Tag>
  );
}
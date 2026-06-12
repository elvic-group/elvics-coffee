"use client";

import { cn } from "@/lib/utils";

interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  delay?: number;
  colorFrom?: string;
  colorTo?: string;
  borderWidth?: number;
}

export function BorderBeam({
  className,
  size = 200,
  duration = 8,
  delay = 0,
  colorFrom = "#C9843E",
  colorTo = "#6F4E37",
  borderWidth = 2,
}: BorderBeamProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] [border:inherit]",
        className,
      )}
      style={
        {
          "--size": `${size}px`,
          "--duration": `${duration}s`,
          "--delay": `${delay}s`,
          "--color-from": colorFrom,
          "--color-to": colorTo,
          "--border-width": `${borderWidth}px`,
          maskImage:
            "linear-gradient(transparent, transparent), linear-gradient(white, white)",
          maskClip: "padding-box, border-box",
          maskComposite: "intersect",
          WebkitMaskComposite: "xor",
        } as React.CSSProperties
      }
    >
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          background: `conic-gradient(from 0deg at 50% 50%, transparent, var(--color-from), var(--color-to), transparent)`,
          animation: `border-beam var(--duration) linear infinite`,
          animationDelay: `var(--delay)`,
        }}
      />
    </div>
  );
}

interface BorderTrailProps {
  children: React.ReactNode;
  className?: string;
  color?: string;
}

export function BorderTrail({
  children,
  className,
  color = "from-amber-500 via-caramel-500 to-amber-500",
}: BorderTrailProps) {
  return (
    <div className={cn("relative group", className)}>
      {/* Animated border gradient */}
      <div
        className="absolute -inset-[1px] rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          backgroundSize: "200% 100%",
          animation: "gradientShift 3s ease infinite",
        }}
      />
      <div className="relative rounded-2xl bg-white p-px">{children}</div>
    </div>
  );
}
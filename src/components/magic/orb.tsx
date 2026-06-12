"use client";

import { cn } from "@/lib/utils";

interface OrbProps {
  className?: string;
  size?: number;
  color?: string;
  blur?: number;
  opacity?: number;
  animate?: boolean;
}

export function Orb({
  className,
  size = 400,
  color = "bg-amber-500",
  blur = 100,
  opacity = 0.06,
  animate = true,
}: OrbProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute rounded-full",
        color,
        animate && "animate-pulse-gentle",
        className,
      )}
      style={{
        width: size,
        height: size,
        filter: `blur(${blur}px)`,
        opacity,
      }}
    />
  );
}

interface AuroraProps {
  className?: string;
  children?: React.ReactNode;
  colors?: string[];
}

export function Aurora({ className, children, colors }: AuroraProps) {
  const defaultColors = [
    "from-amber-500/20 via-caramel-500/10 to-transparent",
    "from-caramel-500/20 via-amber-400/10 to-transparent",
    "from-espresso-500/20 via-amber-500/10 to-transparent",
  ];

  const gradientColors = colors ?? defaultColors;

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-espresso-950",
        className,
      )}
    >
      {/* Aurora orbs layer */}
      <div className="absolute inset-0 z-0">
        {gradientColors.map((color, i) => (
          <div
            key={i}
            className={cn(
              "absolute h-[500px] w-[500px] rounded-full bg-gradient-to-br blur-[100px]",
              color,
            )}
            style={{
              left: `${20 + i * 30}%`,
              top: `${-20 + i * 25}%`,
              animation: `aurora${i + 1} ${8 + i * 3}s ease-in-out infinite alternate`,
            }}
          />
        ))}
      </div>
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
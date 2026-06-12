"use client";

import { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

interface MagicCardProps {
  children: React.ReactNode;
  className?: string;
  glowClassName?: string;
  gradient?: string;
  spotlight?: boolean;
}

export function MagicCard({
  children,
  className,
  glowClassName,
  gradient = "from-amber-500/20 via-caramel-500/10 to-transparent",
  spotlight = true,
}: MagicCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove(e: React.MouseEvent) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  const maskImage = useMotionTemplate`radial-gradient(280px at ${mouseX}px ${mouseY}px, white, transparent)`;
  const style = { maskImage, WebkitMaskImage: maskImage };

  return (
    <motion.div
      ref={ref}
      onMouseMove={spotlight ? handleMouseMove : undefined}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative overflow-hidden rounded-3xl border border-amber-100/50 bg-white shadow-premium transition-shadow duration-300 hover:shadow-xl",
        className,
      )}
    >
      {spotlight && (
        <motion.div
          className={cn(
            "pointer-events-none absolute inset-0 z-10 rounded-3xl bg-gradient-to-br opacity-0 transition-opacity duration-500 group-hover:opacity-100",
            gradient,
          )}
          style={style}
        />
      )}
      {glowClassName && (
        <div
          className={cn(
            "pointer-events-none absolute -inset-px z-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100",
            glowClassName,
          )}
        />
      )}
      <div className="relative z-20">{children}</div>
    </motion.div>
  );
}

interface MagicCardGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: 2 | 3 | 4;
}

export function MagicCardGrid({
  children,
  className,
  cols = 3,
}: MagicCardGridProps) {
  const gridCols = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <div className={cn("grid gap-6", gridCols[cols], className)}>
      {children}
    </div>
  );
}
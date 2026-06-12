"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedGradientTextProps {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  gradient?: string;
  speed?: number;
}

export function AnimatedGradientText({
  children,
  className,
  as: Tag = "span",
  gradient = "from-amber-300 via-amber-400 to-caramel-400",
  speed = 3,
}: AnimatedGradientTextProps) {
  return (
    <Tag
      className={cn(
        "bg-gradient-to-r bg-clip-text text-transparent",
        gradient,
        className,
      )}
      style={{
        backgroundSize: "200% 100%",
        animation: `gradientShift ${speed}s ease infinite`,
      }}
    >
      {children}
    </Tag>
  );
}

interface AnimatedTextProps {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  delay?: number;
  once?: boolean;
}

export function AnimatedText({
  children,
  className,
  as: Tag = "p",
  delay = 0,
  once = true,
}: AnimatedTextProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <Tag className={className}>{children}</Tag>
    </motion.div>
  );
}
"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface ParticlesProps {
  className?: string;
  quantity?: number;
  color?: string;
  size?: number;
  speed?: number;
  blur?: number;
}

export function Particles({
  className,
  quantity = 30,
  color = "#C9843E",
  size = 2,
  speed = 1,
  blur = 0,
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
    }[] = [];

    function resize() {
      canvas!.width = window.innerWidth;
      canvas!.height = window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < quantity; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        size: Math.random() * size + 0.5,
      });
    }

    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        if (blur > 0) {
          ctx.filter = `blur(${blur}px)`;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      }

      requestAnimationFrame(animate);
    }

    animate();

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, [quantity, color, size, speed, blur]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("pointer-events-none absolute inset-0", className)}
    />
  );
}

interface MeteorsProps {
  className?: string;
  quantity?: number;
  color?: string;
  minSize?: number;
  maxSize?: number;
  minDelay?: number;
  maxDelay?: number;
  speed?: "slow" | "medium" | "fast";
}

export function Meteors({
  className,
  quantity = 8,
  color = "#C9843E",
  minSize = 40,
  maxSize = 200,
  minDelay = 0,
  maxDelay = 5,
  speed = "medium",
}: MeteorsProps) {
  const speeds = { slow: 10, medium: 6, fast: 4 };

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {Array.from({ length: quantity }).map((_, i) => {
        const delay = minDelay + Math.random() * (maxDelay - minDelay);
        const size = minSize + Math.random() * (maxSize - minSize);
        const top = Math.random() * 100;
        const left = Math.random() * 100;
        const duration = speeds[speed] + Math.random() * speeds[speed];

        return (
          <span
            key={i}
            className="absolute"
            style={{
              top: `${top}%`,
              left: `${left}%`,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
            }}
          >
            <svg
              width={size}
              height="2"
              viewBox="0 0 200 2"
              fill="none"
              className="animate-meteor"
            >
              <path
                d="M0 1H200"
                stroke={`url(#meteor-gradient-${i})`}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id={`meteor-gradient-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={color} stopOpacity={0} />
                  <stop offset="50%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
            </svg>
          </span>
        );
      })}
    </div>
  );
}
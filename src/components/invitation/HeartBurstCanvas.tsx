"use client";

import { useEffect, useRef } from "react";

interface HeartBurstCanvasProps {
  triggerCount: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  rotation: number;
  vr: number;
}

const HEART_COLORS = ["#E15B78", "#922B3E", "#EFB8C8", "#F4728A", "#C83443"];

/**
 * Lớp phủ Canvas toàn màn hình bắn hàng loạt trái tim màu hồng/đỏ khi khách bấm nút "Bắn tim".
 */
export function HeartBurstCanvas({ triggerCount }: HeartBurstCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (triggerCount === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Sinh thêm 26 trái tim mỗi lần bấm
    const originX = canvas.width / 2;
    const originY = canvas.height - 70;
    for (let i = 0; i < 26; i++) {
      const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 5 + Math.random() * 8;
      particlesRef.current.push({
        x: originX + (Math.random() - 0.5) * 140,
        y: originY,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - Math.random() * 3,
        size: 10 + Math.random() * 14,
        alpha: 1,
        color:
          HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)] ||
          "#E15B78",
        rotation: (Math.random() - 0.5) * 0.5,
        vr: (Math.random() - 0.5) * 0.06,
      });
    }

    if (rafRef.current !== null) return;

    const drawHeart = (
      ctx: CanvasRenderingContext2D,
      size: number,
      color: string
    ) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
      ctx.bezierCurveTo(
        -size / 2,
        (size + topCurveHeight) / 2,
        0,
        (size + topCurveHeight) / 1.2,
        0,
        size
      );
      ctx.bezierCurveTo(
        0,
        (size + topCurveHeight) / 1.2,
        size / 2,
        (size + topCurveHeight) / 2,
        size / 2,
        topCurveHeight
      );
      ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
      ctx.closePath();
      ctx.fill();
    };

    const tick = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.03);
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14; // Trọng lực nhẹ rơi tự nhiên
        p.rotation += p.vr;
        p.alpha -= 0.011;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        drawHeart(ctx, p.size, p.color);
        ctx.restore();
      }

      if (particlesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [triggerCount]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[75]"
    />
  );
}

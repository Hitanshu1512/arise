"use client";

import { useEffect, useRef } from "react";

// Motes of light rising slowly through the hero, mostly violet with a few
// gold ones. Pauses when the tab is hidden or the hero scrolls away; draws a
// single still frame under reduced motion.
export function HeroParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    type Mote = { x: number; y: number; r: number; v: number; drift: number; phase: number; gold: boolean };
    let motes: Mote[] = [];
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, (w * h) / 14000));
      motes = Array.from({ length: count }, () => ({
        x: rand() * w,
        y: rand() * h,
        r: 0.6 + rand() * 1.8,
        v: 0.15 + rand() * 0.45,
        drift: (rand() - 0.5) * 0.25,
        phase: rand() * Math.PI * 2,
        gold: rand() < 0.18,
      }));
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, w, h);
      for (const m of motes) {
        const twinkle = 0.45 + 0.55 * Math.sin(t / 900 + m.phase) ** 2;
        const g = ctx!.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
        const c = m.gold ? "232,176,75" : "160,140,255";
        g.addColorStop(0, `rgba(${c},${0.9 * twinkle})`);
        g.addColorStop(1, `rgba(${c},0)`);
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    let raf = 0;
    let running = false;
    let last = performance.now();
    function frame(t: number) {
      const dt = Math.min(50, t - last) / 16.7;
      last = t;
      for (const m of motes) {
        m.y -= m.v * dt;
        m.x += m.drift * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = rand() * w;
        }
      }
      draw(t);
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();
    draw(0);
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (e?.isIntersecting && !document.hidden ? start() : stop()));
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

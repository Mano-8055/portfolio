/* ─── Dotted Wave — 2D canvas background accent behind hero ──────────
   Lightweight requestAnimationFrame dotted sin-wave field, ported from
   the reference mechanics. Absolute-positioned to fill the hero section,
   draws only composited canvas pixels (no layout), respects
   prefers-reduced-motion: reduce (static frame, no animation loop), and
   cleans up its frame loop on unmount. ─────────────── */
import { useEffect, useRef } from "react";

const prefersReduced =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function DottedWave() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  let animating = false;

  const start = () => {
    if (animating) return;
    const cv = canvasRef.current;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let w = 0,
      h = 0,
      t0 = performance.now();

    const size = () => {
      const r = cv.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      const nw = Math.max(1, Math.round(r.width * d));
      const nh = Math.max(1, Math.round(r.height * d));
      if (nw !== w || nh !== h) {
        w = cv.width = nw;
        h = cv.height = nh;
      }
    };

    const draw = (t) => {
      const time = (t - t0) / 1000;
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, w, h);
      const N = 120,
        M = 60;
      const f = w * 0.9;
      for (let j = 0; j < M; j++) {
        for (let i = 0; i < N; i++) {
          const u = (i / (N - 1) - 0.5) * 2.2;
          const v = (j / (M - 1)) * 2.4 + 0.4;
          const y =
            Math.sin(u * 2.6 + time * 0.9) * 0.16 * Math.exp(-Math.abs(u) * 0.6) +
            Math.sin(v * 3.1 - time * 0.7) * 0.07 +
            Math.sin((u + v) * 1.7 + time * 0.5) * 0.05 -
            0.22;
          const z = v + 0.35;
          const sx = w / 2 + (u * f) / z;
          const sy = h * 0.66 - ((y + 0.15) * f) / z;
          const a = Math.min(1, 1.6 / z) * (0.35 + 0.65 * (0.5 + y * 2));
          ctx.fillStyle = `rgba(255,255,255,${Math.max(0.5, a * 2)})`;
          const s = Math.max(6, (2.2 * w) / 500);
          ctx.fillRect(sx, sy, s, s);
        }
      }
    };

    const frame = (now) => {
      if (!animating) return;
      size();
      draw(now);
      rafRef.current = requestAnimationFrame(frame);
    };

    animating = true;
    size();
    draw(t0);
    if (!prefersReduced) {
      rafRef.current = requestAnimationFrame(frame);
    }
  };

  const stop = () => {
    animating = false;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    size();
    start();

    window.addEventListener("resize", start);

    return () => {
      stop();
      window.removeEventListener("resize", start);
    };
  }, []);

  return (
    <div
      className="art-wave"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        background: "#050505",
        overflow: "hidden",
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        style={{ display: "block", position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
    </div>
  );
}

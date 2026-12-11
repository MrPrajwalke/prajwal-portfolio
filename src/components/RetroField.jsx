import { useEffect, useRef } from "react";

/* Retro arcade background — one canvas, three modes.
   html[data-retro="1"]  CRT cabinet: neon grid that lights up under the cursor
   html[data-retro="2"]  Handheld LCD: dot matrix that a snake trail paints
   html[data-retro="3"]  Pixel paper: 8-bit sky, clouds and ground that react
*/

const INVADER = [
  "00111100",
  "01111110",
  "11011011",
  "11111111",
  "00100100",
  "01011010",
  "10100101",
  "01000010",
];

const BLOCK = [
  "1110",
  "1110",
  "1110",
  "0000",
];

function drawSprite(ctx, rows, px, x, y, color) {
  ctx.fillStyle = color;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] === "1") {
        ctx.fillRect(x + c * px, y + r * px, px, px);
      }
    }
  }
}

export default function RetroField() {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    const mode = document.documentElement.dataset.retro || "1";
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let t = 0;
    let px = -999;
    let py = -999;
    const trail = [];
    const bursts = [];
    const drifters = [];

    const build = () => {
      w = c.width = Math.floor(innerWidth);
      h = c.height = Math.floor(innerHeight);
      drifters.length = 0;
      const count = mode === "2" ? 5 : 6;
      for (let i = 0; i < count; i++) {
        drifters.push({
          x: Math.random() * w,
          y: 80 + Math.random() * (h - 260),
          vx: (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 14),
          vy: (Math.random() - 0.5) * 6,
          size: 3 + Math.floor(Math.random() * 2),
        });
      }
    };

    build();
    addEventListener("resize", build);

    const onMove = (e) => {
      px = e.clientX;
      py = e.clientY;
      trail.push({ x: px, y: py, a: 1 });
      if (trail.length > 70) trail.shift();
    };
    const onDown = (e) => {
      bursts.push({ x: e.clientX, y: e.clientY, r: 0, a: 1 });
      px = e.clientX;
      py = e.clientY;
    };
    const onLeave = () => {
      px = -999;
      py = -999;
    };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerleave", onLeave);

    const loop = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);

      if (mode === "1") drawCrt();
      else if (mode === "2") drawHandheld();
      else drawPixelPaper();

      raf = requestAnimationFrame(loop);
    };

    /* ---------------- 1. CRT cabinet ---------------- */
    const drawCrt = () => {
      const cell = 32;
      // dim dot grid
      ctx.fillStyle = "rgba(34,211,238,0.10)";
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) ctx.fillRect(x, y, 2, 2);
      }
      // cursor light: cells that glow, brighter near the pointer
      const R = 190;
      if (px > -500) {
        const i0 = Math.max(0, Math.floor((px - R) / cell));
        const i1 = Math.min(Math.ceil(w / cell), Math.ceil((px + R) / cell));
        const j0 = Math.max(0, Math.floor((py - R) / cell));
        const j1 = Math.min(Math.ceil(h / cell), Math.ceil((py + R) / cell));
        for (let j = j0; j <= j1; j++) {
          for (let i = i0; i <= i1; i++) {
            const cx = i * cell + cell / 2;
            const cy = j * cell + cell / 2;
            const d = Math.hypot(cx - px, cy - py);
            if (d > R) continue;
            const k = 1 - d / R;
            if (d < 70) {
              ctx.fillStyle = `rgba(34,211,238,${(k * 0.45).toFixed(3)})`;
              ctx.fillRect(i * cell + 2, j * cell + 2, cell - 4, cell - 4);
            }
            ctx.fillStyle = `rgba(34,211,238,${(k * k * 0.9).toFixed(3)})`;
            ctx.fillRect(i * cell, j * cell, cell, 2);
            ctx.fillRect(i * cell, j * cell, 2, cell);
            ctx.fillStyle = `rgba(255,46,136,${(k * k * k * 0.9).toFixed(3)})`;
            ctx.fillRect(i * cell, j * cell + cell - 2, cell, 2);
          }
        }
        // pixel crosshair
        ctx.fillStyle = "rgba(255,210,63,0.9)";
        ctx.fillRect(Math.round(px / cell) * cell + 12, Math.round(py / cell) * cell + 12, 8, 8);
      }
      // drifting invaders
      for (const d of drifters) {
        if (!calm) {
          d.x += d.vx / 60;
          d.y += Math.sin((t + d.x) / 90) * 0.25;
          if (d.x < -60) d.x = w + 40;
          if (d.x > w + 60) d.x = -40;
        }
        const near = px > -500 && Math.hypot(d.x - px, d.y - py) < 150;
        drawSprite(
          ctx,
          INVADER,
          d.size,
          d.x,
          d.y,
          near ? "rgba(255,210,63,0.75)" : "rgba(255,46,136,0.35)"
        );
      }
      // click bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.r += 9;
        b.a -= 0.03;
        if (b.a <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(34,211,238,${b.a.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
    };

    /* ---------------- 2. Handheld LCD ---------------- */
    const drawHandheld = () => {
      const cell = 10;
      ctx.fillStyle = "rgba(27,43,18,0.16)";
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          ctx.fillRect(x, y, 2.5, 2.5);
        }
      }
      // snake trail
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const a = (i / trail.length) * 0.75;
        ctx.fillStyle = `rgba(15,56,15,${a.toFixed(3)})`;
        ctx.fillRect(p.x - 5, p.y - 5, 10, 10);
      }
      if (!calm && trail.length > 60) trail.shift();
      // halo of lit dots
      const R = 110;
      if (px > -500) {
        const i0 = Math.max(0, Math.floor((px - R) / cell));
        const i1 = Math.min(Math.ceil(w / cell), Math.ceil((px + R) / cell));
        const j0 = Math.max(0, Math.floor((py - R) / cell));
        const j1 = Math.min(Math.ceil(h / cell), Math.ceil((py + R) / cell));
        for (let j = j0; j <= j1; j++) {
          for (let i = i0; i <= i1; i++) {
            const cx = i * cell;
            const cy = j * cell;
            const d = Math.hypot(cx - px, cy - py);
            if (d > R) continue;
            const k = 1 - d / R;
            ctx.fillStyle = `rgba(47,93,26,${(k * k * 0.55).toFixed(3)})`;
            ctx.fillRect(cx, cy, 6, 6);
          }
        }
      }
      // falling tetromino blocks
      for (const d of drifters) {
        if (!calm) {
          d.y += 14 / 60;
          d.x += Math.sin((t + d.y) / 120) * 0.2;
          if (d.y > h + 40) {
            d.y = -40;
            d.x = Math.random() * w;
          }
        }
        const near = px > -500 && Math.hypot(d.x - px, d.y - py) < 130;
        drawSprite(
          ctx,
          BLOCK,
          6,
          d.x,
          d.y,
          near ? "rgba(15,56,15,0.6)" : "rgba(47,93,26,0.28)"
        );
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.r += 7;
        b.a -= 0.035;
        if (b.a <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(15,56,15,${b.a.toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
    };

    /* ---------------- 3. Pixel paper ---------------- */
    const clouds = [];
    for (let i = 0; i < 7; i++) {
      clouds.push({
        x: Math.random() * 1600,
        y: 60 + Math.random() * 380,
        s: 2 + Math.floor(Math.random() * 3),
        v: 6 + Math.random() * 10,
      });
    }

    const drawPixelPaper = () => {
      // pixel clouds
      for (const cl of clouds) {
        if (!calm) {
          cl.x -= (cl.v * (px > -500 && Math.abs(cl.y - py) < 220 ? 3.2 : 1)) / 60;
          if (cl.x < -200) {
            cl.x = w + 120;
            cl.y = 60 + Math.random() * 400;
          }
        }
        const near = px > -500 && Math.hypot(cl.x - px, cl.y - py) < 190;
        ctx.fillStyle = near ? "rgba(31,111,235,0.28)" : "rgba(31,111,235,0.14)";
        const s = cl.s;
        ctx.fillRect(cl.x, cl.y, 12 * s, 4 * s);
        ctx.fillRect(cl.x + 4 * s, cl.y - 4 * s, 8 * s, 4 * s);
        ctx.fillRect(cl.x + 2 * s, cl.y + 4 * s, 10 * s, 3 * s);
      }
      // pixel ground that bobs near the pointer
      const g = 16;
      const baseY = h - 46;
      for (let x = 0; x < w + g; x += g) {
        const d = px > -500 ? Math.abs(x - px) : 9999;
        const lift = d < 260 ? Math.cos((x / 46) + t / 14) * (1 - d / 260) * 12 : 0;
        const y = baseY + lift;
        ctx.fillStyle = "rgba(193,18,31,0.16)";
        ctx.fillRect(x, y, g - 2, g);
        ctx.fillStyle = "rgba(29,27,23,0.22)";
        ctx.fillRect(x, y, g - 2, 4);
        ctx.fillStyle = "rgba(242,183,5,0.22)";
        ctx.fillRect(x + 3, y + 7, 4, 4);
      }
      // faint sky grid
      ctx.fillStyle = "rgba(29,27,23,0.06)";
      for (let y = 40; y < h; y += 40) {
        for (let x = 0; x < w; x += 40) ctx.fillRect(x, y, 1.5, 1.5);
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.r += 8;
        b.a -= 0.035;
        if (b.a <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(193,18,31,${b.a.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", build);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="retro-field" aria-hidden="true" />;
}

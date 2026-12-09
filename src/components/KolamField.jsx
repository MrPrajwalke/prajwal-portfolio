import { useEffect, useRef } from "react";

// (Name kept so App.jsx doesn't change.) An Indian jali lattice printed on a
// sheet of cloth. The cloth drifts in a gentle wind; moving the cursor brushes
// it and clicking makes it billow, and the jali bends with it. Around the
// cursor a soft beige-and-red glow follows, and the jali under it lights up
// beige, then red, then blue.
// Every point is a small spring: it is pulled back to its rest place and
// dragged along by its neighbours, which is what makes the ripples look like cloth.
export default function KolamField() {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");

    const S = 52; // size of one jali cell
    const K = 0.012; // pull back to rest
    const C = 0.18; // pull from neighbours (cloth stiffness)
    const DAMP = 0.965;
    const REACH = 170; // how far the cursor touches the cloth
    const GLOW = 300; // radius of the beige/red glow

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w, h, cols, rows, raf;
    let ox, oy, vx, vy; // per-point offset and velocity
    let lx = null, // cursor
      ly = null;
    let sx = -999, // smoothed cursor (the glow follows with a little lag)
      sy = -999;
    let t = 0;

    const build = () => {
      w = c.width = innerWidth;
      h = c.height = innerHeight;
      cols = Math.ceil(w / S) + 3; // overshoot so the edges never show
      rows = Math.ceil(h / S) + 3;
      const n = cols * rows;
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
    };

    // rest position of point (i, j)
    const rx = (i) => (i - 1) * S;
    const ry = (j) => (j - 1) * S;

    // visit points near (x, y); fn decides what each one does
    const touch = (x, y, fn) => {
      const i0 = Math.max(0, Math.floor((x - REACH) / S) + 1);
      const i1 = Math.min(cols - 1, Math.ceil((x + REACH) / S) + 1);
      const j0 = Math.max(0, Math.floor((y - REACH) / S) + 1);
      const j1 = Math.min(rows - 1, Math.ceil((y + REACH) / S) + 1);

      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const dx = rx(i) - x;
          const dy = ry(j) - y;
          const d = Math.hypot(dx, dy);
          if (d > REACH) continue;
          const f = (1 - d / REACH) ** 2;
          fn(j * cols + i, f, dx, dy, d);
        }
      }
    };

    const move = (e) => {
      if (lx !== null) {
        // brush: drag nearby cloth along the way the cursor travelled
        const mx = Math.max(-40, Math.min(40, e.clientX - lx));
        const my = Math.max(-40, Math.min(40, e.clientY - ly));
        touch(e.clientX, e.clientY, (p, f) => {
          vx[p] += mx * f * 0.1;
          vy[p] += my * f * 0.1;
        });
      }
      lx = e.clientX;
      ly = e.clientY;
    };

    const down = (e) => {
      // billow outward from the click
      touch(e.clientX, e.clientY, (p, f, dx, dy, d) => {
        const k = d || 1;
        vx[p] += (dx / k) * f * 7;
        vy[p] += (dy / k) * f * 7;
      });
    };

    // corners of the cell being drawn: x00 y00 x10 y10 x01 y01 x11 y11
    const q = new Float32Array(8);
    // a point inside the cell, blended from its 4 (bent) corners
    const bx = (u, v) =>
      (1 - u) * (1 - v) * q[0] + u * (1 - v) * q[2] + (1 - u) * v * q[4] + u * v * q[6];
    const by = (u, v) =>
      (1 - u) * (1 - v) * q[1] + u * (1 - v) * q[3] + (1 - u) * v * q[5] + u * v * q[7];

    // the jali motif of one cell: a diamond joining the edge midpoints + a ring
    const motif = (path) => {
      path.moveTo(bx(0.5, 0), by(0.5, 0));
      path.lineTo(bx(1, 0.5), by(1, 0.5));
      path.lineTo(bx(0.5, 1), by(0.5, 1));
      path.lineTo(bx(0, 0.5), by(0, 0.5));
      path.closePath();

      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const u = 0.5 + 0.2 * Math.cos(a);
        const v = 0.5 + 0.2 * Math.sin(a);
        if (k === 0) path.moveTo(bx(u, v), by(u, v));
        else path.lineTo(bx(u, v), by(u, v));
      }
      path.closePath();
    };

    const draw = () => {
      t += 0.016;

      if (lx !== null) {
        if (sx < -900) {
          sx = lx;
          sy = ly;
        }
        sx += (lx - sx) * 0.12;
        sy += (ly - sy) * 0.12;
      }

      // ---- physics ----
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const p = j * cols + i;

          // average offset of the 4 neighbours (edges use themselves)
          const l = i > 0 ? p - 1 : p;
          const r = i < cols - 1 ? p + 1 : p;
          const u = j > 0 ? p - cols : p;
          const d = j < rows - 1 ? p + cols : p;
          const ax = (ox[l] + ox[r] + ox[u] + ox[d]) / 4 - ox[p];
          const ay = (oy[l] + oy[r] + oy[u] + oy[d]) / 4 - oy[p];

          // wind: slow diagonal waves that roll across the cloth
          const wx = calm ? 0 : Math.sin(t * 0.9 + i * 0.22 + j * 0.12) * 0.07;
          const wy = calm
            ? 0
            : Math.cos(t * 0.7 - i * 0.15 + j * 0.25) * 0.07 +
              Math.sin(t * 0.4 + i * 0.09) * 0.03;

          vx[p] = (vx[p] + C * ax - K * ox[p] + wx) * DAMP;
          vy[p] = (vy[p] + C * ay - K * oy[p] + wy) * DAMP;
        }
      }
      for (let p = 0; p < ox.length; p++) {
        ox[p] += vx[p];
        oy[p] += vy[p];
      }

      // ---- drawing ----
      ctx.clearRect(0, 0, w, h);

      // beige + red glow that follows the cursor
      if (sx > -900) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, GLOW);
        g.addColorStop(0, "rgba(253,240,213,0.10)");
        g.addColorStop(0.4, "rgba(193,18,31,0.09)");
        g.addColorStop(1, "rgba(193,18,31,0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx - GLOW, sy - GLOW, GLOW * 2, GLOW * 2);
      }

      const X = (i, j) => rx(i) + ox[j * cols + i];
      const Y = (i, j) => ry(j) + oy[j * cols + i];

      const grid = new Path2D();
      const base = new Path2D();
      const beige = new Path2D();
      const red = new Path2D();
      const blue = new Path2D();

      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          q[0] = X(i, j);
          q[1] = Y(i, j);
          q[2] = X(i + 1, j);
          q[3] = Y(i + 1, j);
          q[4] = X(i, j + 1);
          q[5] = Y(i, j + 1);
          q[6] = X(i + 1, j + 1);
          q[7] = Y(i + 1, j + 1);

          // light and shade: stretched weave catches blue light, bunched folds go red
          const stretch = (q[2] - q[0] + (q[5] - q[1])) / S - 2;
          const a = Math.min(0.045, Math.abs(stretch) * 0.12);
          if (a >= 0.004) {
            ctx.fillStyle =
              stretch > 0 ? `rgba(102,155,188,${a})` : `rgba(193,18,31,${a})`;
            ctx.beginPath();
            ctx.moveTo(q[0], q[1]);
            ctx.lineTo(q[2], q[3]);
            ctx.lineTo(q[6], q[7]);
            ctx.lineTo(q[4], q[5]);
            ctx.closePath();
            ctx.fill();
          }

          // cell frame (top and left edges; the neighbours draw the rest)
          grid.moveTo(q[4], q[5]);
          grid.lineTo(q[0], q[1]);
          grid.lineTo(q[2], q[3]);

          // jali: silver everywhere, lit up near the cursor
          motif(base);
          if (sx > -900) {
            const d = Math.hypot(bx(0.5, 0.5) - sx, by(0.5, 0.5) - sy);
            if (d < 110) motif(beige);
            else if (d < 200) motif(red);
            else if (d < 290) motif(blue);
          }
        }
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(199,197,197,0.05)";
      ctx.stroke(grid);
      ctx.strokeStyle = "rgba(199,197,197,0.09)";
      ctx.stroke(base);
      ctx.strokeStyle = "rgba(102,155,188,0.22)";
      ctx.stroke(blue);
      ctx.strokeStyle = "rgba(193,18,31,0.38)";
      ctx.stroke(red);
      ctx.strokeStyle = "rgba(253,240,213,0.45)";
      ctx.stroke(beige);

      raf = requestAnimationFrame(draw);
    };

    build();
    draw();

    addEventListener("resize", build);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", build);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="kolam-field"
      aria-hidden="true"
    />
  );
}

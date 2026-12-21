import { useEffect, useRef, useState } from "react";
import "./PixelQuest.css";

/* =========================================================
   PIXEL QUEST
   A small side-scrolling arcade game behind one corner button.
   Run right, jump the bricks, punch the ? blocks: every block
   teaches a technical term.
========================================================= */

const W = 480;
const H = 270;
const GROUND_Y = 232;
const WORLD_W = 2000;
const FLAG_X = 1898;
const STEP = 1000 / 60;

const GRAVITY = 0.6;
const JUMP_V = -7.6;
const RUN_MAX = 2.6;
const RUN_ACC = 0.7;

const TERMS = [
  {
    key: "api",
    title: "API",
    body:
      "Application Programming Interface. A set of rules that lets one program ask another for data: your page calls the API, the server answers.",
  },
  {
    key: "jvm",
    title: "JVM",
    body:
      "Java Virtual Machine. The engine that runs compiled Java bytecode, which is why the same .class file runs on any machine.",
  },
  {
    key: "oop",
    title: "OOP",
    body:
      "Object-Oriented Programming. Bundling data together with the methods that work on it into objects, built from classes.",
  },
  {
    key: "react",
    title: "REACT",
    body:
      "A JavaScript library for building interfaces out of components that re-render themselves when their state changes.",
  },
  {
    key: "sql",
    title: "SQL",
    body:
      "Structured Query Language. The language you use to select, insert and update rows in a database such as MySQL.",
  },
  {
    key: "git",
    title: "GIT",
    body:
      "A version control system. Every commit is a snapshot of your code, so you can always go back to an earlier version.",
  },
];

// brick platforms: { x, y, w }, all 18px tall
const PLATFORMS = [
  { x: 150, y: 186, w: 72 },
  { x: 300, y: 150, w: 54 },
  { x: 430, y: 186, w: 90 },
  { x: 620, y: 160, w: 72 },
  { x: 780, y: 190, w: 54 },
  { x: 900, y: 140, w: 90 },
  { x: 1090, y: 180, w: 72 },
  { x: 1240, y: 150, w: 54 },
  { x: 1400, y: 186, w: 90 },
  { x: 1560, y: 150, w: 72 },
  { x: 1720, y: 186, w: 54 },
];

// ? blocks (term index) and plain coin bricks (term: null)
const BLOCKS = [
  { x: 60, y: 164, term: 0 },
  { x: 100, y: 164, term: null },
  { x: 240, y: 164, term: 1 },
  { x: 370, y: 164, term: 2 },
  { x: 400, y: 164, term: null },
  { x: 720, y: 164, term: 3 },
  { x: 860, y: 164, term: null },
  { x: 1020, y: 164, term: null },
  { x: 1180, y: 164, term: 4 },
  { x: 1520, y: 164, term: null },
  { x: 1660, y: 164, term: 5 },
];

const COINS = PLATFORMS.flatMap((p) =>
  [8, 24, 40].map((dx) => ({ x: p.x + dx, y: p.y - 26 }))
);

const KEY_CODES = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
};

/* ---------- tiny sound, only after a real gesture ---------- */
let audioCtx = null;
function beep(freq, length) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.value = 0.035;
    osc.connect(gain).connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    osc.start(now);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.stop(now + length);
  } catch {
    /* sound is a bonus, never a requirement */
  }
}

/* ---------- level helpers ---------- */
function solids() {
  const out = [
    { x: 0, y: GROUND_Y, w: WORLD_W, h: H - GROUND_Y, kind: "ground" },
  ];
  PLATFORMS.forEach((p) =>
    out.push({ x: p.x, y: p.y, w: p.w, h: 18, kind: "plat" })
  );
  BLOCKS.forEach((b) =>
    out.push({ x: b.x, y: b.y, w: 18, h: 18, kind: "block", block: b })
  );
  return out;
}

function overlaps(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function newGame() {
  return {
    p: {
      x: 30,
      y: GROUND_Y - 18,
      w: 14,
      h: 18,
      vx: 0,
      vy: 0,
      face: 1,
      onGround: true,
    },
    cam: 0,
    time: 0,
    coins: 0,
    collected: new Set(),
    learned: new Set(),
    bumps: {},
    pops: [],
    queue: [],
    won: false,
  };
}

function step(g, keys) {
  const p = g.p;
  g.time += 1;

  if (keys.left) {
    p.vx = Math.max(p.vx - RUN_ACC, -RUN_MAX);
    p.face = -1;
  } else if (keys.right) {
    p.vx = Math.min(p.vx + RUN_ACC, RUN_MAX);
    p.face = 1;
  } else {
    p.vx *= 0.78;
    if (Math.abs(p.vx) < 0.06) p.vx = 0;
  }

  if (keys.jump && p.onGround) {
    p.vy = JUMP_V;
    p.onGround = false;
    beep(420, 0.09);
  }

  p.vy = Math.min(p.vy + GRAVITY, 11);

  const level = solids();

  p.x += p.vx;
  for (const s of level) {
    if (!overlaps(p, s)) continue;
    if (p.vx > 0) p.x = s.x - p.w;
    else if (p.vx < 0) p.x = s.x + s.w;
    p.vx = 0;
  }
  if (p.x < 0) p.x = 0;
  if (p.x > WORLD_W - p.w) p.x = WORLD_W - p.w;

  p.y += p.vy;
  p.onGround = false;
  for (const s of level) {
    if (!overlaps(p, s)) continue;
    if (p.vy > 0) {
      p.y = s.y - p.h;
      p.vy = 0;
      p.onGround = true;
    } else if (p.vy < 0) {
      p.y = s.y + s.h;
      p.vy = 0;
      if (s.kind === "block") hitBlock(g, s.block);
    }
  }

  // coins
  COINS.forEach((c, i) => {
    if (g.collected.has(i)) return;
    if (overlaps(p, { x: c.x, y: c.y, w: 10, h: 10 })) {
      g.collected.add(i);
      g.coins += 1;
      g.pops.push({ x: c.x, y: c.y, life: 16 });
      beep(880, 0.07);
    }
  });

  // bumped blocks settle back down
  Object.keys(g.bumps).forEach((k) => {
    g.bumps[k] -= 1;
    if (g.bumps[k] <= 0) delete g.bumps[k];
  });
  g.pops = g.pops.filter((pop) => {
    pop.life -= 1;
    pop.y -= 0.7;
    return pop.life > 0;
  });

  if (p.x + p.w >= FLAG_X) g.won = true;

  const vw = W / (g.zoom || 1);
  g.cam = Math.max(0, Math.min(p.x - vw * 0.38, WORLD_W - vw));
}

function hitBlock(g, block) {
  const key = `${block.x}:${block.y}`;
  g.bumps[key] = 10;

  if (block.term === null) {
    if (!g.collected.has(key)) {
      g.collected.add(key);
      g.coins += 1;
      g.pops.push({ x: block.x + 4, y: block.y - 6, life: 18 });
      beep(760, 0.07);
    }
    return;
  }

  if (g.learned.has(block.term)) return;
  g.learned.add(block.term);
  g.queue.push(block.term);
  beep(1040, 0.12);
}

/* ---------- drawing ---------- */
function drawHill(ctx, x, w, h, color, baseY) {
  ctx.fillStyle = color;
  const steps = 5;
  for (let i = 0; i < steps; i += 1) {
    const ww = w * (1 - i / steps);
    ctx.fillRect(
      Math.round(x + (w - ww) / 2),
      Math.round(baseY - (h * (i + 1)) / steps),
      Math.round(ww),
      Math.round(h / steps) + 1
    );
  }
}

function drawBush(ctx, x, w) {
  ctx.fillStyle = "#e3d7ba";
  ctx.fillRect(x, GROUND_Y - 9, w, 9);
  ctx.fillRect(x + 3, GROUND_Y - 14, w - 6, 5);
  ctx.fillRect(x + Math.round(w * 0.3), GROUND_Y - 18, Math.round(w * 0.4), 4);
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(x, y + 4 * s, 26 * s, 6 * s);
  ctx.fillRect(x + 5 * s, y, 8 * s, 6 * s);
  ctx.fillRect(x + 15 * s, y + 2 * s, 7 * s, 5 * s);
  ctx.fillStyle = "#e6dbc2";
  ctx.fillRect(x, y + 9 * s, 26 * s, 2 * s);
}

function drawPlayer(ctx, p, t) {
  const x = Math.round(p.x);
  const y = Math.round(p.y);

  // cap
  ctx.fillStyle = "#c1121f";
  ctx.fillRect(x + 1, y, 12, 4);
  ctx.fillRect(p.face > 0 ? x + 8 : x, y + 3, 6, 2);
  // face
  ctx.fillStyle = "#f7d9b8";
  ctx.fillRect(x + 2, y + 4, 10, 6);
  // eye
  ctx.fillStyle = "#191510";
  ctx.fillRect(p.face > 0 ? x + 8 : x + 4, y + 6, 2, 2);
  // overalls
  ctx.fillStyle = "#1f6feb";
  ctx.fillRect(x + 2, y + 10, 10, 5);
  // arms
  ctx.fillStyle = "#c1121f";
  ctx.fillRect(x + 1, y + 10, 2, 5);
  ctx.fillRect(x + 11, y + 10, 2, 5);
  // legs
  ctx.fillStyle = "#191510";
  if (!p.onGround) {
    ctx.fillRect(x + 1, y + 15, 4, 3);
    ctx.fillRect(x + 9, y + 15, 4, 3);
  } else if (Math.abs(p.vx) > 0.2) {
    const swap = Math.floor(t / 5) % 2 === 0;
    ctx.fillRect(x + (swap ? 0 : 2), y + 15, 5, 3);
    ctx.fillRect(x + (swap ? 9 : 7), y + 15, 5, 3);
  } else {
    ctx.fillRect(x + 2, y + 15, 4, 3);
    ctx.fillRect(x + 8, y + 15, 4, 3);
  }
}

function draw(ctx, g) {
  const z = g.zoom || 1;
  const vw = W / z;
  const vh = H / z;
  const viewTop = Math.max(0, GROUND_Y + 34 - vh);
  const groundViewY = GROUND_Y - viewTop;
  const cam = Math.round(g.cam);

  ctx.setTransform(z, 0, 0, z, 0, 0);

  // sky
  ctx.fillStyle = "#f5edd9";
  ctx.fillRect(0, 0, vw + 1, vh + 1);

  // parallax hills and clouds, drawn in view space
  const hills = cam * 0.55;
  drawHill(ctx, 20 - hills, 190, 64, "#eadfc4", groundViewY);
  drawHill(ctx, 260 - hills, 150, 44, "#eee4cb", groundViewY);
  drawHill(ctx, 470 - hills, 220, 74, "#eadfc4", groundViewY);
  drawHill(ctx, 760 - hills, 170, 52, "#eee4cb", groundViewY);
  drawHill(ctx, 1000 - hills, 200, 66, "#eadfc4", groundViewY);
  drawHill(ctx, 1240 - hills, 180, 48, "#eee4cb", groundViewY);

  const sky = cam * 0.35;
  drawCloud(ctx, 40 - sky, viewTop + 22, 1);
  drawCloud(ctx, 210 - sky, viewTop + 8, 1);
  drawCloud(ctx, 360 - sky, viewTop + 34, 1);
  drawCloud(ctx, 560 - sky, viewTop + 14, 1);
  drawCloud(ctx, 740 - sky, viewTop + 28, 1);

  ctx.save();
  ctx.translate(-cam, -viewTop);

  // bushes on the ground line
  drawBush(ctx, 118, 34);
  drawBush(ctx, 372, 28);
  drawBush(ctx, 640, 38);
  drawBush(ctx, 906, 26);
  drawBush(ctx, 1204, 34);
  drawBush(ctx, 1496, 30);
  drawBush(ctx, 1810, 34);

  // ground
  ctx.fillStyle = "#191510";
  ctx.fillRect(0, GROUND_Y, WORLD_W, viewTop + vh - GROUND_Y + 2);
  ctx.fillStyle = "#c1121f";
  ctx.fillRect(0, GROUND_Y, WORLD_W, 3);
  ctx.fillStyle = "#3a332a";
  for (let x = 0; x < WORLD_W; x += 24) {
    ctx.fillRect(x + 2, GROUND_Y + 9, 20, 1);
    ctx.fillRect(x + 2, GROUND_Y + 19, 20, 1);
  }

  // brick platforms
  PLATFORMS.forEach((pl) => {
    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(pl.x, pl.y, pl.w, 18);
    ctx.fillStyle = "#c1121f";
    ctx.fillRect(pl.x, pl.y, pl.w, 3);
    ctx.fillStyle = "#191510";
    ctx.fillRect(pl.x, pl.y, pl.w, 1);
    ctx.fillRect(pl.x, pl.y + 17, pl.w, 1);
    ctx.fillRect(pl.x, pl.y, 1, 18);
    ctx.fillRect(pl.x + pl.w - 1, pl.y, 1, 18);
    for (let x = pl.x + 18; x < pl.x + pl.w; x += 18) {
      ctx.fillRect(x, pl.y + 4, 1, 13);
    }
  });

  // ? blocks and coin bricks
  BLOCKS.forEach((b) => {
    const key = `${b.x}:${b.y}`;
    const bump = g.bumps[key] ? g.bumps[key] : 0;
    const lift = bump ? -Math.round(Math.sin(((10 - bump) / 10) * Math.PI) * 5) : 0;
    const x = b.x;
    const y = b.y + lift;
    const spent = b.term === null ? g.collected.has(key) : g.learned.has(b.term);

    ctx.fillStyle = spent ? "#e6dbc2" : "#c1121f";
    ctx.fillRect(x, y, 18, 18);
    ctx.fillStyle = "#191510";
    ctx.fillRect(x, y, 18, 2);
    ctx.fillRect(x, y + 16, 18, 2);
    ctx.fillRect(x, y, 2, 18);
    ctx.fillRect(x + 16, y, 2, 18);

    if (!spent) {
      ctx.fillStyle = "#fffaf0";
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", x + 9, y + 10);
    } else {
      ctx.fillStyle = "#191510";
      ctx.fillRect(x + 5, y + 7, 8, 4);
    }
  });

  // coins
  COINS.forEach((c, i) => {
    if (g.collected.has(i)) return;
    const bob = Math.round(Math.sin(g.time / 16 + i) * 1.5);
    const y = c.y + bob;
    ctx.fillStyle = "#e8b923";
    ctx.fillRect(c.x + 2, y, 6, 10);
    ctx.fillRect(c.x, y + 2, 10, 6);
    ctx.fillStyle = "#fff3c4";
    ctx.fillRect(c.x + 3, y + 2, 2, 5);
  });

  // flag
  ctx.fillStyle = "#191510";
  ctx.fillRect(FLAG_X, GROUND_Y - 62, 3, 62);
  ctx.fillStyle = "#c1121f";
  ctx.beginPath();
  ctx.moveTo(FLAG_X + 3, GROUND_Y - 62);
  ctx.lineTo(FLAG_X + 34, GROUND_Y - 52);
  ctx.lineTo(FLAG_X + 3, GROUND_Y - 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#191510";
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("GOAL", FLAG_X - 6, GROUND_Y - 70);

  // popped coins
  g.pops.forEach((pop) => {
    ctx.fillStyle = "#e8b923";
    ctx.fillRect(Math.round(pop.x), Math.round(pop.y), 6, 6);
  });

  drawPlayer(ctx, g.p, g.time);
  ctx.restore();
}

/* ---------- component ---------- */
export default function PixelQuest() {
  const [open, setOpen] = useState(false);
  const [hud, setHud] = useState({ coins: 0, terms: 0 });
  const [card, setCard] = useState(null);
  const [won, setWon] = useState(false);
  const [run, setRun] = useState(0);

  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const wonRef = useRef(false);
  const keysRef = useRef({ left: false, right: false, jump: false });

  function dismissCard() {
    cardRef.current = null;
    setCard(null);
  }

  function close() {
    setOpen(false);
    setCard(null);
    setWon(false);
    cardRef.current = null;
    wonRef.current = false;
  }

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const g = newGame();
    const zoomFor = () => {
      const cw = canvas.getBoundingClientRect().width;
      if (cw < 430) return 1.45;
      if (cw < 620) return 1.2;
      return 1;
    };
    g.zoom = zoomFor();
    const onResize = () => {
      g.zoom = zoomFor();
    };
    window.addEventListener("resize", onResize);
    const keys = keysRef.current;
    keys.left = false;
    keys.right = false;
    keys.jump = false;
    cardRef.current = null;
    wonRef.current = false;
    setCard(null);
    setWon(false);
    setHud({ coins: 0, terms: 0 });

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (cardRef.current !== null) dismissCard();
        else close();
        return;
      }
      if (cardRef.current !== null) {
        if (e.code === "Space" || e.code === "Enter" || e.key === "Enter") {
          e.preventDefault();
          dismissCard();
        }
        return;
      }
      const mapped = KEY_CODES[e.code];
      if (!mapped) return;
      e.preventDefault();
      keys[mapped] = true;
    };
    const onKeyUp = (e) => {
      const mapped = KEY_CODES[e.code];
      if (!mapped) return;
      keys[mapped] = false;
    };
    const onBlur = () => {
      keys.left = false;
      keys.right = false;
      keys.jump = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let lastHud = "0:0";

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(now - last, 120);
      last = now;
      acc += dt;
      let guard = 0;
      while (acc >= STEP && guard < 6) {
        if (cardRef.current === null && !wonRef.current) step(g, keys);
        acc -= STEP;
        guard += 1;
      }
      if (acc > STEP * 6) acc = 0;

      if (g.queue.length) {
        const term = g.queue.shift();
        cardRef.current = term;
        setCard(TERMS[term]);
      }
      if (g.won && !wonRef.current) {
        wonRef.current = true;
        setWon(true);
        beep(1320, 0.18);
      }

      const hudKey = `${g.coins}:${g.learned.size}`;
      if (hudKey !== lastHud) {
        lastHud = hudKey;
        setHud({ coins: g.coins, terms: g.learned.size });
      }

      draw(ctx, g);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, run]);

  const hold = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      keysRef.current[key] = true;
    },
    onPointerUp: (e) => {
      e.preventDefault();
      keysRef.current[key] = false;
    },
    onPointerLeave: () => {
      keysRef.current[key] = false;
    },
    onPointerCancel: () => {
      keysRef.current[key] = false;
    },
  });

  return (
    <>
      <button
        type="button"
        className="pq-launch"
        aria-label="Play Pixel Quest, a small pixel game about technical terms"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <span className="pq-launch-icon" aria-hidden="true">
          ?
        </span>
        PLAY
      </button>

      {open && (
        <div
          className="pq-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Pixel Quest, a game about technical terms"
        >
          <div className="pq-panel">
            <div className="pq-head">
              <span className="pq-title">PIXEL QUEST</span>
              <span className="pq-stats">
                TERMS {hud.terms}/{TERMS.length} · COINS {hud.coins}
              </span>
              <button
                type="button"
                className="pq-close"
                aria-label="Close the game"
                onClick={close}
              >
                X
              </button>
            </div>

            <div className="pq-stage">
              <canvas ref={canvasRef} width={W} height={H} className="pq-canvas" />

              {card && (
                <div className="pq-card" onClick={dismissCard}>
                  <span className="pq-card-tag">NEW TERM</span>
                  <strong className="pq-card-title">{card.title}</strong>
                  <p className="pq-card-body">{card.body}</p>
                  <span className="pq-card-hint">
                    <span className="pq-only-key">SPACE OR </span>TAP TO KEEP GOING
                  </span>
                </div>
              )}

              {won && (
                <div className="pq-win">
                  <span className="pq-win-tag">STAGE CLEAR</span>
                  <strong>
                    {hud.terms} OF {TERMS.length} TERMS LEARNED
                  </strong>
                  <p>
                    {hud.terms === TERMS.length
                      ? "Every block punched. Nice run."
                      : "Some ? blocks are still waiting. Run again and hit them all."}
                  </p>
                  <div className="pq-win-actions">
                    <button
                      type="button"
                      className="pq-btn"
                      onClick={() => setRun((r) => r + 1)}
                    >
                      PLAY AGAIN
                    </button>
                    <button type="button" className="pq-btn pq-btn-ghost" onClick={close}>
                      BACK TO SITE
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="pq-foot">
              <span className="pq-hint">
                ARROWS OR A / D TO RUN · SPACE TO JUMP · HIT THE ? BLOCKS
              </span>
              <div className="pq-touch">
                <button type="button" className="pq-key" aria-label="Run left" {...hold("left")}>
                  {"<"}
                </button>
                <button type="button" className="pq-key" aria-label="Run right" {...hold("right")}>
                  {">"}
                </button>
                <button type="button" className="pq-key pq-key-jump" aria-label="Jump" {...hold("jump")}>
                  JUMP
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { Mandala } from "./Art";

// Skill cards are planets revolving around a half-mandala "sun" fixed to the
// right edge. The active planet sits furthest left; the others wait below/above
// and swing round behind the sun. Clicking an index entry (or a card) brings
// that planet round to the front.
export default function SkillOrbit({ skills }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const orbitRef = useRef(null);
  const n = skills.length;

  // Auto-advance; resets whenever the active card changes
  useEffect(() => {
    if (paused) return;

    const id = setTimeout(
      () => setActive((a) => (a + 1) % n),
      4500
    );

    return () => clearTimeout(id);
  }, [active, paused, n]);

  // The sun rises from below each time the orbit scrolls into view
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    io.observe(orbitRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <div className="orbit-wrap">
      <nav className="skill-index" aria-label="Skill index">
        {skills.map((g, i) => (
          <button
            key={g.category}
            className={i === active ? "on" : ""}
            onClick={() => setActive(i)}
          >
            <span>0{i + 1}</span>
            {g.category}
          </button>
        ))}
      </nav>

      <div
        className="orbit"
        ref={orbitRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className={`sun${inView ? " in" : ""}`} aria-hidden="true">
          <Mandala className="sun-mandala" />
        </div>
        <div className="orbit-ring" />

        {skills.map((g, i) => {
          const a = ((i - active) / n) * Math.PI * 2;
          const depth = (Math.cos(a) + 1) / 2; // 1 = front, 0 = behind the sun

          return (
            <article
              key={g.category}
              className={`skill-card orbit-card${
                i === active ? " front" : ""
              }`}
              onClick={() => setActive(i)}
              style={{
                // point on an ellipse centred on the sun (right edge):
                // front card at the left, next card rising up from below
                transform: `translate(calc(-50% - var(--off) - var(--rx) * ${Math.cos(
                  a
                ).toFixed(3)}), calc(-50% + var(--ry) * ${Math.sin(
                  a
                ).toFixed(3)})) scale(${(0.5 + 0.5 * depth).toFixed(3)})`,
                // cards stay solid; depth is shown by darkening, not opacity
                filter: `brightness(${(0.55 + 0.45 * depth).toFixed(2)})`,
                zIndex: Math.round(depth * 10) + 1,
              }}
            >
              <span className="card-index">0{i + 1}</span>

              <h3>{g.category}</h3>

              <div className="skill-list">
                {g.items.map((s) => (
                  <span key={s.name}>{s.name}</span>
                ))}
              </div>

              {/* "where I used it" — unfolds only on the front card */}
              <div className="skill-uses">
                <ul>
                  {g.items
                    .filter((s) => s.used)
                    .map((s) => (
                      <li key={s.name}>
                        <b>{s.name}</b>
                        {s.used}
                      </li>
                    ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

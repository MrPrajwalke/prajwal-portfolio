import { useEffect, useRef, useState } from "react";
import "./Intro.css";

// Sequence:
//  0.0s  full-screen beige, "PORTFOLIO" in red, small loading bar
//  1.9s  red fades away -> website visible ONLY through the letters
//  3.1s  the word zooms toward the viewer until the site fills the screen
//  4.8s  loader removed
export default function Intro({ onOpen }) {
  const [stage, setStage] = useState("type");

  // Keep the latest onOpen in a ref so the timers never restart
  // when App re-renders.
  const openRef = useRef(onOpen);
  openRef.current = onOpen;

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      openRef.current?.();
      setStage("done");
      return;
    }

    document.body.style.overflow = "hidden";

    const timers = [
      window.setTimeout(() => {
        setStage("knock");
        openRef.current?.(); // website starts animating behind the letters
      }, 1900),
      window.setTimeout(() => setStage("zoom"), 3100),
      window.setTimeout(() => {
        setStage("done");
        document.body.style.overflow = "";
      }, 4800),
    ];

    return () => {
      timers.forEach(window.clearTimeout);
      document.body.style.overflow = "";
    };
  }, []);

  if (stage === "done") return null;

  return (
    <div
      className={`splash ${stage}`}
      role="status"
      aria-live="polite"
      aria-label="loading portfolio"
    >
      <svg className="splash-svg" width="100%" height="100%">
        <defs>
          {/* white = beige stays, black text = hole where the website shows */}
          <mask
            id="splash-hole"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="100%"
            height="100%"
          >
            <rect width="100%" height="100%" fill="#fff" />
            <text
              className="splash-text splash-hole"
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="central"
            >
              PORTFOLIO
            </text>
          </mask>
        </defs>

        {/* the beige sheet with the word cut out of it */}
        <rect
          width="100%"
          height="100%"
          fill="#fdf0d5"
          mask="url(#splash-hole)"
        />

        {/* red word on top; fades out so the cut-out is revealed */}
        <text
          className="splash-text splash-red"
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="central"
        >
          PORTFOLIO
        </text>
      </svg>

      <div className="splash-meta">
        <span>LOADING</span>
        <div className="splash-bar">
          <em />
        </div>
      </div>
    </div>
  );
}
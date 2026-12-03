import { useEffect, useRef } from "react";
import { gsap } from "../../hooks/gsapSetup.js";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

// One continuous, fixed backdrop for the whole page: an "aurora" of soft light.
// Nothing here is a literal path. Each chapter of the story has its own mood
// (tone + where the light gathers), and the page flows from one mood into the
// next continuously as you scroll. The light follows with inertia and stretches
// a little with scroll speed, so it feels liquid rather than mechanical.
//
// Blob values: [x (vw from centre), y (vh from centre), scale, opacity]
//   a = gold light · b = warm white glow · c = amber depth
const CHAPTERS = [
  { sel: ".hero", tone: "#f7f3ea", a: [26, -14, 1.1, 0.6], b: [-30, 8, 1.0, 0.75], c: [-6, 48, 0.8, 0.18] },
  { sel: ".marquee", tone: "#f6f0e4", a: [8, -30, 0.9, 0.45], b: [-22, 2, 1.1, 0.65], c: [30, 40, 0.8, 0.2] },
  // Pains: the light withdraws, the tone cools — tension.
  { sel: ".sit-act--pains", tone: "#efe9e0", a: [-38, 26, 0.75, 0.22], b: [26, -12, 1.0, 0.5], c: [34, 26, 1.15, 0.32] },
  // Desires: the light comes back, warmer than ever — relief.
  { sel: ".sit-act--desires", tone: "#f8eed4", a: [18, -2, 1.3, 0.75], b: [-26, -22, 1.0, 0.7], c: [-30, 42, 0.8, 0.14] },
  { sel: ".stats", tone: "#f4ecdc", a: [0, -34, 1.0, 0.5], b: [30, 20, 0.9, 0.55], c: [-34, 10, 0.8, 0.2] },
  { sel: ".what-is", tone: "#f8f2e5", a: [-30, -10, 1.1, 0.5], b: [30, 0, 1.2, 0.85], c: [10, 46, 0.7, 0.14] },
  { sel: ".how", tone: "#f5eddc", a: [30, 10, 1.0, 0.5], b: [-30, -20, 1.0, 0.6], c: [-20, 40, 0.9, 0.24] },
  // Objectives: the honey chapter — the deepest, richest light of the page.
  { sel: ".objectives", tone: "#f2e2bd", a: [-20, -6, 1.35, 0.7], b: [26, 26, 1.1, 0.6], c: [30, -30, 1.0, 0.42] },
  // Calendar: the destination — light gathers in the centre.
  { sel: ".calendar", tone: "#f9eed1", a: [0, 0, 1.55, 0.85], b: [-30, 30, 1.0, 0.7], c: [30, -30, 0.8, 0.28] },
  { sel: ".about", tone: "#faf5ec", a: [30, -20, 1.0, 0.45], b: [-25, 10, 1.1, 0.75], c: [-10, 46, 0.8, 0.18] },
  { sel: ".faq", tone: "#f3ece0", a: [-25, 20, 0.9, 0.4], b: [25, -15, 1.0, 0.6], c: [20, 40, 0.8, 0.2] },
];

const BLOBS = ["a", "b", "c"];
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

export function JourneyBackdrop() {
  const rootRef = useRef(null);
  const blobRefs = useRef({});
  const progressRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let stops = [];
    const collect = () => {
      stops = CHAPTERS.map((ch) => {
        const found = document.querySelector(`main ${ch.sel}`);
        // Pinned elements are measured through their in-flow spacer.
        const el = found?.closest(".pin-spacer") || found;
        if (!el || !el.offsetHeight) return null;
        return { ...ch, top: el.getBoundingClientRect().top + window.scrollY };
      })
        .filter(Boolean)
        .sort((x, y) => x.top - y.top);
    };

    // Target (from scroll) and displayed (eased) blob state.
    const target = { a: [0, 0, 1, 0], b: [0, 0, 1, 0], c: [0, 0, 1, 0] };
    let shown = null;
    let lastY = window.scrollY;
    let velocity = 0;
    let stretch = 0;
    let frame = 0;

    const readTarget = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max)).toFixed(4)})`;
      }
      if (!stops.length) return;

      const mid = y + vh * 0.5;
      let i = 0;
      while (i < stops.length - 1 && stops[i + 1].top <= mid) i += 1;
      const from = stops[i];
      const to = stops[Math.min(i + 1, stops.length - 1)];
      const span = Math.max(1, to.top - from.top);
      // The mood holds for most of a chapter, then flows into the next one.
      const raw = from === to ? 0 : Math.min(1, Math.max(0, (mid - from.top) / span));
      const t = smooth(Math.min(1, Math.max(0, (raw - 0.35) / 0.65)));

      root.style.backgroundColor = gsap.utils.interpolate(from.tone, to.tone, t);
      BLOBS.forEach((k) => {
        target[k] = from[k].map((v, n) => lerp(v, to[k][n], t));
      });
    };

    const paint = () => {
      BLOBS.forEach((k) => {
        const el = blobRefs.current[k];
        if (!el) return;
        const [x, y, s, o] = shown[k];
        // Fast scrolling stretches the light like liquid.
        const sy = s * (1 + stretch);
        const sx = s * (1 - stretch * 0.45);
        el.style.transform = `translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}vh, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
        el.style.opacity = o.toFixed(3);
      });
    };

    const tick = () => {
      frame = 0;
      readTarget();
      if (!shown || reduced) {
        shown = { a: [...target.a], b: [...target.b], c: [...target.c] };
        paint();
        return;
      }
      const y = window.scrollY;
      velocity = lerp(velocity, y - lastY, 0.25);
      lastY = y;
      stretch = lerp(stretch, Math.min(0.22, Math.abs(velocity) / 260), 0.12);

      let moving = Math.abs(velocity) > 0.05 || stretch > 0.002;
      BLOBS.forEach((k) => {
        shown[k] = shown[k].map((v, n) => {
          const next = lerp(v, target[k][n], 0.06);
          if (Math.abs(next - target[k][n]) > 0.01) moving = true;
          return next;
        });
      });
      paint();
      if (moving) frame = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(tick);
    };
    const refresh = () => {
      collect();
      schedule();
    };

    refresh();
    const main = document.querySelector("main");
    const ro = main ? new ResizeObserver(refresh) : null;
    if (main) ro.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", refresh);

    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", refresh);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <>
      <div className="journey-bg" ref={rootRef} aria-hidden="true">
        {BLOBS.map((k) => (
          <div
            key={k}
            className={`aurora aurora--${k}`}
            ref={(el) => {
              blobRefs.current[k] = el;
            }}
          >
            <span className="aurora__light" />
          </div>
        ))}
        <div className="journey-bg__grain" />
      </div>
      <div className="scroll-progress" aria-hidden="true">
        <span className="scroll-progress__bar" ref={progressRef} />
      </div>
    </>
  );
}

import { useEffect, useRef } from "react";
import { Footer } from "./Footer.jsx";
import { JourneyBackdrop } from "./JourneyBackdrop.jsx";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";
import { ScrollTrigger, registerGsap } from "../../hooks/gsapSetup.js";

registerGsap();

// Cards that get a cursor-following golden spotlight on hover.
const SPOTLIGHT = ".faq__item, .stat, .sit-item";
const TILT_MAX = 3; // degrees

// App-level shell: continuous aurora backdrop, main content,
// footer and the desktop pointer effects (light, spotlight, 3D tilt).
export function PageShell({ children }) {
  const mainRef = useRef(null);
  const reduced = useReducedMotion();

  // Keep ScrollTrigger positions accurate when content height changes
  // (lazy images, FAQ panels, booking steps).
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    let timer = 0;
    let lastHeight = main.offsetHeight;
    const ro = new ResizeObserver(() => {
      const h = main.offsetHeight;
      if (Math.abs(h - lastHeight) < 2) return;
      lastHeight = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    });
    ro.observe(main);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (reduced) return;
    const fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;

    let frame = 0;
    let pending = null;
    let lastTilt = null;

    const resetTilt = (el) => {
      if (!el) return;
      el.style.setProperty("--tilt-x", "0deg");
      el.style.setProperty("--tilt-y", "0deg");
      el.classList.remove("is-tilting");
    };

    const apply = () => {
      frame = 0;
      const event = pending;
      if (!event) return;
      const { clientX: x, clientY: y } = event;
      document.body.style.setProperty("--mouse-x", `${x}px`);
      document.body.style.setProperty("--mouse-y", `${y}px`);

      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const spot = target.closest(SPOTLIGHT);
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--spot-x", `${(x - r.left).toFixed(0)}px`);
        spot.style.setProperty("--spot-y", `${(y - r.top).toFixed(0)}px`);
      }

      const tilt = target.closest("[data-tilt]");
      if (tilt !== lastTilt) {
        resetTilt(lastTilt);
        lastTilt = tilt;
      }
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const nx = (x - r.left) / r.width - 0.5;
        const ny = (y - r.top) / r.height - 0.5;
        tilt.style.setProperty("--tilt-x", `${(nx * TILT_MAX * 2).toFixed(2)}deg`);
        tilt.style.setProperty("--tilt-y", `${(-ny * TILT_MAX * 2).toFixed(2)}deg`);
        tilt.classList.add("is-tilting");
      }
    };

    const onMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pending = event;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    const onLeave = () => {
      resetTilt(lastTilt);
      lastTilt = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) window.cancelAnimationFrame(frame);
      onLeave();
    };
  }, [reduced]);

  return (
    <div className="page-shell" id="top">
      <JourneyBackdrop />
      <main ref={mainRef}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

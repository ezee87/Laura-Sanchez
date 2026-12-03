import { useRef } from "react";
import { logos } from "../../content/lauraCopy.js";
import { gsap, ScrollTrigger, useGSAP, registerGsap } from "../../hooks/gsapSetup.js";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

registerGsap();

// Trimmed copies of the same logos (transparent margins removed) so every
// brand sits at a consistent optical size inside its tile.
const trimmed = (src) => src.replace("/testimonials/", "/testimonials/trim/");

// Two rows that drift in opposite directions.
const half = Math.ceil(logos.items.length / 2);
const ROWS = [logos.items.slice(0, half), logos.items.slice(half)];

export function LogoMarquee() {
  const scope = useRef(null);
  const reduced = useReducedMotion();

  // The belts react gently to the reader: a little faster with scroll speed,
  // following scroll direction, and slowing down on hover.
  useGSAP(
    () => {
      if (reduced) return undefined;
      const mobile = window.matchMedia("(max-width: 768px)").matches;
      const loops = gsap.utils.toArray(".marquee__track").map((track, i) => {
        const loop = gsap.fromTo(
          track,
          { xPercent: i % 2 ? -50 : 0 },
          { xPercent: i % 2 ? 0 : -50, ease: "none", duration: mobile ? 55 : 70, repeat: -1 }
        );
        // Start deep into the loop so it can also run backwards.
        loop.totalTime(loop.duration() * 500);
        return loop;
      });

      let boost = 0;
      let dir = 1;
      let hovered = false;
      let speed = 1;

      const st = ScrollTrigger.create({
        trigger: scope.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          dir = self.direction;
          boost = Math.max(boost, Math.min(Math.abs(self.getVelocity()) / 400, 4));
        },
      });

      const tick = () => {
        boost *= 0.94;
        const target = (hovered ? 0.2 : 1 + boost) * dir;
        speed += (target - speed) * 0.06;
        loops.forEach((loop) => loop.timeScale(speed));
      };
      gsap.ticker.add(tick);

      const band = scope.current.querySelector(".marquee__band");
      const enter = () => {
        hovered = true;
      };
      const leave = () => {
        hovered = false;
      };
      band.addEventListener("pointerenter", enter);
      band.addEventListener("pointerleave", leave);

      return () => {
        gsap.ticker.remove(tick);
        st.kill();
        band.removeEventListener("pointerenter", enter);
        band.removeEventListener("pointerleave", leave);
      };
    },
    { scope, dependencies: [reduced] }
  );

  return (
    <section className="marquee" ref={scope} aria-label="Empresas y líderes que confiaron en el proceso">
      <div className="marquee__head">
        <span className="marquee__rule" aria-hidden="true" />
        <p className="marquee__caption">{logos.caption}</p>
        <span className="marquee__rule" aria-hidden="true" />
      </div>

      <div className="marquee__band">
        {ROWS.map((row, r) => (
          <div className="marquee__viewport" key={r}>
            <ul className="marquee__track">
              {[...row, ...row].map((logo, index) => (
                <li
                  className="marquee__item"
                  key={`${logo.alt}-${index}`}
                  aria-hidden={index >= row.length ? "true" : undefined}
                >
                  <img
                    className="marquee__logo"
                    src={trimmed(logo.src)}
                    alt={index >= row.length ? "" : logo.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

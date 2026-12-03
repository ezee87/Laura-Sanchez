import { Fragment, useRef } from "react";
import { hero, nav, stats } from "../../content/lauraCopy.js";
import { Button } from "../ui/Button.jsx";
import { gsap, useGSAP, registerGsap } from "../../hooks/gsapSetup.js";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

registerGsap();

// Two proof points from the page's own stats (total clients, years) float next to Laura.
const BADGES = [stats[1], stats[2]];

export function Hero() {
  const scope = useRef(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      // El hero carga estático (LCP): sin animaciones de entrada.
      // Solo reacciona al scroll y, en desktop, al mouse (capas de profundidad).
      if (reduced) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 901px)", () => {
        const st = { trigger: scope.current, start: "top top", end: "bottom top", scrub: 0.5 };
        gsap.to(".hero__content", { y: -110, opacity: 0, ease: "none", scrollTrigger: { ...st, end: "bottom 15%" } });
        gsap.to(".hero__figure", { y: -40, scale: 0.96, ease: "none", scrollTrigger: st });
        gsap.to(".hero__arch", { y: -20, scale: 1.04, opacity: 0.6, ease: "none", scrollTrigger: st });
        gsap.to(".hero__badge-wrap--a", { y: -70, ease: "none", scrollTrigger: st });
        gsap.to(".hero__badge-wrap--b", { y: -110, ease: "none", scrollTrigger: st });

        if (!window.matchMedia("(pointer: fine)").matches) return undefined;
        const layers = [
          [".hero__figure", 14, 7],
          [".hero__arch-shift", -9, -5],
          [".hero__badge--a", 26, 16],
          [".hero__badge--b", 34, 20],
        ].map(([sel, dx, dy]) => {
          const el = scope.current.querySelector(sel);
          return {
            dx,
            dy,
            x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" }),
          };
        });
        const onMove = (event) => {
          if (window.scrollY > window.innerHeight) return;
          const nx = event.clientX / window.innerWidth - 0.5;
          const ny = event.clientY / window.innerHeight - 0.5;
          layers.forEach((l) => {
            l.x(nx * l.dx * 2);
            l.y(ny * l.dy * 2);
          });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });

      mm.add("(max-width: 900px)", () => {
        const st = { trigger: scope.current, start: "top top", end: "bottom top", scrub: 0.5 };
        gsap.to(".hero__content", { y: -40, opacity: 0.3, ease: "none", scrollTrigger: st });
        gsap.to(".hero__arch", { scale: 1.04, ease: "none", scrollTrigger: st });
      });

      return () => mm.revert();
    },
    { scope, dependencies: [reduced] }
  );

  return (
    <section className="hero" ref={scope} aria-label="Presentación">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__grid" />
        <span className="hero__sun" />
      </div>

      <div className="hero__inner">
        <div className="hero__top">
          <a className="hero__brand" href="#top">
            <span className="hero__brand-mark" aria-hidden="true" />
            {nav.wordmark}
          </a>
        </div>

        <div className="hero__content">
          <span className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            {hero.eyebrow}
          </span>

          <h1 className="hero__headline">
            {hero.headlineParts.map((part, index) => (
              <Fragment key={index}>
                {part.highlight ? <span className="hero__mark">{part.text.trimEnd()}</span> : part.text}
                {part.highlight && part.text.endsWith(" ") ? " " : null}
              </Fragment>
            ))}
          </h1>

          <p className="hero__sub">{hero.subheadline}</p>

          <div className="hero__actions">
            <Button />
            <span className="hero__micro">{hero.microcopy}</span>
          </div>
        </div>

        <div className="hero__stage">
          <div className="hero__arch" aria-hidden="true">
            <div className="hero__arch-shift">
              <span className="hero__arch-fill" />
              <span className="hero__arch-rings" />
              <span className="hero__orbit" />
            </div>
          </div>

          <div className="hero__figure">
            <img
              className="hero__image"
              src={hero.image}
              alt={hero.imageAlt}
              width={2400}
              height={1600}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          {BADGES.map((stat, i) => {
            const key = i === 0 ? "a" : "b";
            return (
              <div className={`hero__badge-wrap hero__badge-wrap--${key}`} key={stat.label} aria-hidden="true">
                <div className={`hero__badge hero__badge--${key}`}>
                  <div className="hero__badge-float">
                    <span className="hero__badge-value">{stat.value}</span>
                    <span className="hero__badge-label">{stat.label}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <span className="hero__scroll" aria-hidden="true">
          <span className="hero__scroll-dot" />
        </span>
      </div>
    </section>
  );
}

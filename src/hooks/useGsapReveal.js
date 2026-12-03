import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, registerGsap } from "./gsapSetup.js";
import { useReducedMotion } from "./useReducedMotion.js";

registerGsap();

const CLEAR = "transform,opacity,filter,clipPath,willChange";

// Reveals elements marked with [data-reveal] inside the scoped container as
// they scroll into view. Respects prefers-reduced-motion by skipping animation.
//
// Per-element overrides via data attributes:
//   data-reveal="up" | "left" | "right" | "scale" | "fade" | "mask"
//               | "words"        (words of a <SplitWords> rise in sequence)
//               | "scrub-words"  (words light up tied to scroll position)
//   data-reveal-delay="0.1"
//   data-parallax="40"   (px of scroll-linked vertical drift; decorative only)
//
// Every revealed element receives the `is-revealed` class when its animation
// starts, so CSS can chain secondary effects (icons drawing, bars filling…).
export function useGsapReveal(options = {}) {
  const scope = useRef(null);
  const reduced = useReducedMotion();
  const { start = "top 85%", y = 48 } = options;

  useGSAP(
    () => {
      const targets = gsap.utils.toArray("[data-reveal]");
      const parallax = gsap.utils.toArray("[data-parallax]");

      if (reduced) {
        targets.forEach((el) => el.classList.add("is-revealed"));
        gsap.set(targets, { clearProps: "all" });
        return;
      }

      const desktop = window.matchMedia("(min-width: 769px)").matches;
      const markRevealed = (el) => () => el.classList.add("is-revealed");

      targets.forEach((el) => {
        const type = el.dataset.reveal || "up";
        const delay = parseFloat(el.dataset.revealDelay || "0") || 0;
        const trigger = { trigger: el, start, toggleActions: "play none none none" };

        if (type === "words" || type === "scrub-words") {
          const words = el.querySelectorAll(".sw");
          if (words.length) {
            if (type === "words") {
              gsap.from(words, {
                yPercent: 60,
                opacity: 0,
                rotateX: -55,
                filter: "blur(6px)",
                transformOrigin: "50% 100%",
                duration: 0.9,
                ease: "power3.out",
                stagger: 0.045,
                delay,
                scrollTrigger: trigger,
                onStart: markRevealed(el),
                clearProps: CLEAR,
              });
            } else {
              el.classList.add("is-revealed");
              gsap.fromTo(
                words,
                { opacity: 0.14 },
                {
                  opacity: 1,
                  ease: "none",
                  stagger: 0.12,
                  scrollTrigger: { trigger: el, start: "top 90%", end: "top 48%", scrub: 0.6 },
                }
              );
            }
            return;
          }
        }

        if (type === "mask") {
          gsap.fromTo(
            el,
            { clipPath: "inset(22% 14% 22% 14% round 40px)", opacity: 0, scale: 0.94 },
            {
              clipPath: "inset(0% 0% 0% 0% round 0px)",
              opacity: 1,
              scale: 1,
              duration: 1.25,
              delay,
              ease: "expo.out",
              scrollTrigger: trigger,
              onStart: markRevealed(el),
              clearProps: CLEAR,
            }
          );
          return;
        }

        const from = { opacity: 0, willChange: "transform, opacity" };
        if (type === "up") from.y = y;
        else if (type === "left") {
          from.y = y * 0.4;
          if (desktop) from.x = -56;
        } else if (type === "right") {
          from.y = y * 0.4;
          if (desktop) from.x = 56;
        } else if (type === "scale") {
          from.scale = 0.92;
          from.y = 28;
        }

        gsap.from(el, {
          ...from,
          duration: 0.95,
          delay,
          ease: "power3.out",
          scrollTrigger: trigger,
          onStart: markRevealed(el),
          clearProps: CLEAR,
        });
      });

      parallax.forEach((el) => {
        const amount = parseFloat(el.dataset.parallax) || 30;
        gsap.fromTo(
          el,
          { y: -amount },
          {
            y: amount,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });
    },
    { scope, dependencies: [reduced] }
  );

  return scope;
}

// Animate a staggered group of elements inside scope.
export function useGsapStagger(selector, options = {}) {
  const scope = useRef(null);
  const reduced = useReducedMotion();
  const { stagger = 0.12, start = "top 80%", y = 56 } = options;

  useGSAP(
    () => {
      const items = gsap.utils.toArray(selector);
      if (!items.length) return;

      if (reduced) {
        gsap.set(items, { clearProps: "all" });
        return;
      }

      gsap.from(items, {
        opacity: 0,
        y,
        scale: 0.97,
        duration: 0.8,
        ease: "power3.out",
        stagger,
        scrollTrigger: {
          trigger: scope.current,
          start,
        },
        clearProps: CLEAR,
      });
    },
    { scope, dependencies: [reduced] }
  );

  return scope;
}

export { gsap, ScrollTrigger };

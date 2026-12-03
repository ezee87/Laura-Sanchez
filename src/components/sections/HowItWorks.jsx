import { howItWorks } from "../../content/lauraCopy.js";
import { SectionTitle } from "../ui/SectionTitle.jsx";
import { Button } from "../ui/Button.jsx";
import { useGsapReveal, gsap, ScrollTrigger } from "../../hooks/useGsapReveal.js";
import { useGSAP } from "../../hooks/gsapSetup.js";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

export function HowItWorks() {
  const scope = useGsapReveal();
  const reduced = useReducedMotion();

  // The process reads as one line: a fine golden rail runs through the four
  // stages and each stage lights up when the rail reaches it.
  // Desktop: the section holds in view (pinned) while the rail fills, so the
  // whole sequence 01 → 04 happens in front of the reader.
  // Mobile (vertical list): the rail tip follows a line at 65% of the screen
  // and each step lights up as its number crosses that line.
  useGSAP(
    () => {
      const inner = scope.current?.querySelector(".how__inner");
      const timeline = scope.current?.querySelector(".how__timeline");
      const steps = gsap.utils.toArray(".how__step");
      if (!timeline || !steps.length) return undefined;

      // Vertical rail ends exactly at the last number's centre.
      const setRailEnd = () => {
        timeline.style.setProperty("--rail-end", `${steps[steps.length - 1].offsetHeight}px`);
      };
      setRailEnd();
      window.addEventListener("resize", setRailEnd);
      const cleanup = () => window.removeEventListener("resize", setRailEnd);

      if (reduced) {
        gsap.set(timeline, { "--progress": 1 });
        steps.forEach((step) => step.classList.add("is-active"));
        return cleanup;
      }

      const last = Math.max(1, steps.length - 1);
      const sync = (progress) => {
        steps.forEach((step, i) => step.classList.toggle("is-active", progress >= i / last - 0.01));
      };

      const mm = gsap.matchMedia();

      mm.add("(min-width: 769px)", () => {
        sync(0);
        const fits = inner.offsetHeight < window.innerHeight * 0.92;
        const tl = gsap.timeline({
          scrollTrigger: fits
            ? {
                trigger: inner,
                start: "center center",
                end: () => `+=${window.innerHeight * 0.9}`,
                pin: true,
                scrub: 0.5,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              }
            : { trigger: timeline, start: "top 75%", end: "top 30%", scrub: 0.5 },
          onUpdate() {
            sync(Math.min(1, this.time()));
          },
        });
        tl.fromTo(timeline, { "--progress": 0 }, { "--progress": 1, ease: "none", duration: 1 });
        if (fits) tl.to({}, { duration: 0.3 }); // a short hold with every step lit
      });

      mm.add("(max-width: 768px)", () => {
        const line = "65%";
        gsap.fromTo(
          timeline,
          { "--progress": 0 },
          {
            "--progress": 1,
            ease: "none",
            scrollTrigger: {
              trigger: steps[0].querySelector(".how__step-number"),
              start: `center ${line}`,
              endTrigger: steps[steps.length - 1].querySelector(".how__step-number"),
              end: `center ${line}`,
              scrub: true,
            },
          }
        );
        steps.forEach((step) => {
          ScrollTrigger.create({
            trigger: step.querySelector(".how__step-number"),
            start: `center ${line}`,
            onEnter: () => step.classList.add("is-active"),
            onLeaveBack: () => step.classList.remove("is-active"),
          });
        });
      });

      return () => {
        cleanup();
        mm.revert();
      };
    },
    { scope, dependencies: [reduced] }
  );

  return (
    <section
      className="how"
      id="how-it-works"
      ref={scope}
      aria-label="Cómo funciona el programa"
    >
      <div className="how__inner">
        <SectionTitle align="center" tone="light">
          {howItWorks.title}
        </SectionTitle>

        <ol className="how__timeline">
          {howItWorks.steps.map((step, index) => (
            <li
              className="how__step"
              key={step.number}
              data-reveal="up"
              data-reveal-delay={index * 0.1}
            >
              <span className="how__step-number" aria-hidden="true">
                {step.number}
              </span>
              <div className="how__step-body">
                <h3 className="how__step-title">{step.title}</h3>
                <p className="how__step-text">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="how__cta" data-reveal="up">
          <Button />
        </div>
      </div>
    </section>
  );
}

import { situations } from "../../content/lauraCopy.js";
import { SectionTitle } from "../ui/SectionTitle.jsx";
import { Button } from "../ui/Button.jsx";
import { SplitWords } from "../ui/SplitWords.jsx";
import { useGsapReveal, gsap, ScrollTrigger } from "../../hooks/useGsapReveal.js";
import { useGSAP } from "../../hooks/gsapSetup.js";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

function CrossIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const pad = (n) => String(n).padStart(2, "0");

// One "act" of the story: a chapter header that stays in view and the list
// of statements that builds up below it.
function Act({ kind, title, items }) {
  const Icon = kind === "pains" ? CrossIcon : CheckIcon;
  return (
    <div className={`sit-act sit-act--${kind}`}>
      <div className="sit-act__head">
        <div className="sit-act__head-inner">
          <span className="sit-act__count" aria-hidden="true">
            <span className="sit-act__current">01</span>
            <span className="sit-act__total">/{pad(items.length)}</span>
          </span>
          <h3 className="sit-act__title">{title}</h3>
          <span className="sit-act__meter" aria-hidden="true">
            <span className="sit-act__meter-fill" />
          </span>
        </div>
      </div>

      <ol className="sit-act__list">
        {items.map((item, index) => (
          <li className="sit-item" key={index}>
            <span className="sit-item__icon" aria-hidden="true">
              <Icon />
            </span>
            <p className="sit-item__text">
              <span className="sit-item__ink">{item}</span>
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Situations() {
  const scope = useGsapReveal();
  const reduced = useReducedMotion();

  // Each act pins with its title in view while its five points rise one by
  // one and stack up, so the reader sees the whole list build in front of them.
  useGSAP(
    () => {
      const acts = gsap.utils.toArray(".sit-act");
      const showAll = () => {
        scope.current.classList.add("is-static");
        acts.forEach((act) => {
          act.style.setProperty("--p", 1);
          act.querySelectorAll(".sit-item").forEach((item) => item.classList.add("is-in"));
        });
      };

      if (reduced) {
        showAll();
        return undefined;
      }

      const mm = gsap.matchMedia();
      mm.add("all", () => {
        // Only pin when an act fits on screen; otherwise list it normally.
        const fits = acts.every((act) => act.offsetHeight < window.innerHeight * 0.9);
        if (!fits) {
          showAll();
          return () => scope.current?.classList.remove("is-static");
        }

        acts.forEach((act) => {
          const items = gsap.utils.toArray(".sit-item", act);
          const counter = act.querySelector(".sit-act__current");
          let shown = -1;

          const sync = (count) => {
            if (count === shown) return;
            shown = count;
            items.forEach((item, i) => {
              item.classList.toggle("is-in", i < count);
              item.classList.toggle("is-active", i === count - 1);
            });
            if (counter) counter.textContent = pad(count);
            act.style.setProperty("--p", count / items.length);
          };

          // The first point is already there; the other four arrive with scroll.
          gsap.set(items.slice(1), { autoAlpha: 0, y: 48 });
          sync(1);

          const tl = gsap.timeline({
            defaults: { ease: "power2.out", duration: 1 },
            scrollTrigger: {
              trigger: act,
              start: "center center",
              end: () => `+=${(items.length - 1) * window.innerHeight * 0.32}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
            onUpdate() {
              sync(Math.min(items.length, 1 + Math.floor(this.time() + 0.45)));
            },
          });
          items.slice(1).forEach((item, i) => {
            tl.to(item, { autoAlpha: 1, y: 0 }, i);
          });
          tl.to({}, { duration: 0.5 }); // a short hold with the full list in view
        });

        // The turn: once the second act arrives, the first one is resolved.
        ScrollTrigger.create({
          trigger: ".situations__turn",
          start: "top 70%",
          onEnter: () => scope.current.classList.add("is-turned"),
          onLeaveBack: () => scope.current.classList.remove("is-turned"),
        });
        return undefined;
      });

      return () => mm.revert();
    },
    { scope, dependencies: [reduced] }
  );

  return (
    <section className="situations" ref={scope} aria-label="Situaciones que vivís">
      <div className="situations__inner">
        <SectionTitle align="center" tone="dark">
          {situations.title}
        </SectionTitle>

        <div className="situations__journey">
          <Act kind="pains" title={situations.painsTitle} items={situations.pains} />

          <div className="situations__turn" aria-hidden="true">
            <span className="situations__turn-line" />
            <span className="situations__turn-knot">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>

          <Act kind="desires" title={situations.desiresTitle} items={situations.desires} />
        </div>

        <p className="situations__closing" data-reveal="scrub-words">
          <SplitWords text={situations.closing} />
        </p>

        <div className="situations__cta" data-reveal="up">
          <Button />
        </div>
      </div>
    </section>
  );
}

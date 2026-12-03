import { CALENDAR_ID, CTA_LABEL } from "../../content/lauraCopy.js";
import { scrollToSection } from "../../utils/scroll.js";

const MAGNET_STRENGTH = 0.14;

// Gently pulls the button toward the cursor (mouse only).
function onMagnetMove(event) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  el.style.setProperty("--mag-x", `${(dx * MAGNET_STRENGTH).toFixed(1)}px`);
  el.style.setProperty("--mag-y", `${(dy * MAGNET_STRENGTH).toFixed(1)}px`);
  el.style.setProperty("--shine-x", `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
}

function onMagnetLeave(event) {
  const el = event.currentTarget;
  el.style.setProperty("--mag-x", "0px");
  el.style.setProperty("--mag-y", "0px");
}

// Primary call-to-action button. Always scrolls to the calendar section.
// `variant` controls visual weight; `label` defaults to the global CTA copy.
export function Button({
  label = CTA_LABEL,
  variant = "primary",
  size = "lg",
  targetId = CALENDAR_ID,
  className = "",
  ...rest
}) {
  return (
    <button
      type="button"
      className={`btn btn--${variant} btn--${size} ${className}`.trim()}
      onClick={() => scrollToSection(targetId)}
      onPointerMove={onMagnetMove}
      onPointerLeave={onMagnetLeave}
      {...rest}
    >
      <span className="btn__shine" aria-hidden="true" />
      <span className="btn__label">{label}</span>
      <svg
        className="btn__arrow"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5 12h14M13 6l6 6-6 6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

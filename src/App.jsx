import { PageShell } from "./components/layout/PageShell.jsx";
import { Hero } from "./components/sections/Hero.jsx";
import { LogoMarquee } from "./components/sections/LogoMarquee.jsx";
import { Stats } from "./components/sections/Stats.jsx";
import { Situations } from "./components/sections/Situations.jsx";
import { WhatIs } from "./components/sections/WhatIs.jsx";
import { HowItWorks } from "./components/sections/HowItWorks.jsx";
import { Objectives } from "./components/sections/Objectives.jsx";
import { CalendarSection } from "./components/sections/CalendarSection.jsx";
import { AboutLaura } from "./components/sections/AboutLaura.jsx";
import { FAQ } from "./components/sections/FAQ.jsx";
import { ThankYouPage } from "./components/pages/ThankYouPage.jsx";

// A/B test deshabilitado: la landing siempre muestra la variante A.
// (La variante B — funnel corto — queda desactivada.)
const variant = "A";

export default function App() {
  const pathname =
    typeof window !== "undefined"
      ? window.location.pathname.replace(/\/+$/, "") || "/"
      : "/";

  if (pathname === "/thank-you-page-page") {
    if (typeof window !== "undefined") {
      const nextUrl = `/thank-you-page${window.location.search}${window.location.hash}`;
      window.history.replaceState({}, "", nextUrl);
    }
    return <ThankYouPage />;
  }

  if (pathname === "/thank-you-page") {
    return <ThankYouPage />;
  }

  // Variante A: página completa — Stats movido debajo de Situations
  return (
    <PageShell>
      <Hero />
      <LogoMarquee />
      <Situations />
      <Stats />
      <div className="insight-block">
        <WhatIs />
        <HowItWorks />
      </div>
      <Objectives />
      <CalendarSection variant={variant} />
      <AboutLaura />
      <FAQ />
    </PageShell>
  );
}

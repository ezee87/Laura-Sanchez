import { useState } from "react";
import { calendar, hero, CALENDAR_ID } from "../../content/lauraCopy.js";
import { SectionTitle } from "../ui/SectionTitle.jsx";
import { useGsapReveal, gsap, ScrollTrigger } from "../../hooks/useGsapReveal.js";
import { useGSAP } from "../../hooks/gsapSetup.js";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

const fields = [
  { name: "name", label: "Nombre y Apellido", type: "text", autoComplete: "name" },
  { name: "email", label: "Correo electrónico", type: "email", autoComplete: "email" },
  { name: "phone", label: "WhatsApp", type: "tel", autoComplete: "tel", hint: "Solo usamos este número para confirmar tu sesión." },
  { name: "profile", label: "Instagram o LinkedIn", type: "text", placeholder: "@usuario o link de perfil" },
];

const questions = [
  { name: "team", label: "¿Cuántas personas dependen directamente de tu gestión?", options: ["Solo yo", "2 a 5 personas", "6 a 15 personas", "Más de 15 personas"] },
  { name: "situation", label: "¿Cuál de estas situaciones te describe mejor hoy?", options: ["Todo pasa por mí: si yo no estoy, la empresa se frena", "Tengo equipo pero termino haciendo o revisando todo yo", "Crecí rápido y ahora me siento desbordado sin saber por dónde empezar", "Trabajo más que nunca pero los resultados no escalan como deberían", "Sacrifico tiempo personal y familiar para mantener el negocio a flote", "Todas las anteriores — ese soy yo"] },
  { name: "duration", label: "¿Hace cuánto tiempo esta situación te está afectando?", options: ["Recién lo estoy notando, menos de 6 meses", "Ya lleva más de un año y no logro resolverlo", "Siempre fue así, nunca encontré cómo cambiarlo", "Llegué a un punto límite: necesito resolver esto ahora"] },
  { name: "investment", label: "¿Ya invertiste antes en tu desarrollo como líder o en consultoría para tu empresa?", options: ["No, sería mi primera vez", "Sí, pero no obtuve los resultados que buscaba", "Sí, y fue valioso, quiero ir más profundo ahora", "Estoy comparando opciones en este momento"] },
  { name: "decision", label: "Si encontramos el camino claro, ¿estás en posición de tomar una decisión?", options: ["Sí, si veo que es lo que necesito, puedo decidir sola", "Necesito consultarlo con mi socio o pareja antes de comprometer", "Todavía estoy explorando, no tengo urgencia de decidir pronto", "Depende de la inversión requerida"] },
];

const days = [
  { weekday: "Mar", date: "01 sept", status: "Disponible" },
  { weekday: "Mié", date: "02 sept", status: "Pocos horarios" },
  { weekday: "Jue", date: "03 sept", status: "Disponible" },
  { weekday: "Vie", date: "04 sept", status: "Disponible" },
  { weekday: "Lun", date: "07 sept", status: "Últimos cupos" },
];
const times = ["09:00", "10:30", "12:00", "15:00", "16:30", "18:00"];
const emptyForm = Object.fromEntries([...fields, ...questions].map(({ name }) => [name, ""]));

export function CalendarSection({ variant = "A" }) {
  const scope = useGsapReveal();
  const reduced = useReducedMotion();

  // The destination of the journey: the booking card rises into place as the
  // reader arrives, and the section glows while it is in view.
  useGSAP(
    () => {
      const section = scope.current;
      const card = section?.querySelector(".calendar__card");
      if (!card) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top 70%",
        end: "bottom 30%",
        toggleClass: "is-arrived",
      });

      if (reduced) return;

      gsap.fromTo(
        card,
        { y: 50, opacity: 0.4 },
        {
          y: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 90%",
            end: "top 35%",
            scrub: 0.6,
          },
        }
      );
    },
    { scope, dependencies: [reduced] }
  );
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState("");
  const [invalid, setInvalid] = useState([]);
  const [message, setMessage] = useState("");
  const [confirming, setConfirming] = useState(false);

  const update = ({ target }) => {
    setForm((current) => ({ ...current, [target.name]: target.value }));
    setInvalid((current) => current.filter((name) => name !== target.name));
    setMessage("");
  };

  const goToSchedule = (event) => {
    event.preventDefault();
    const missing = Object.entries(form).filter(([, value]) => !value.trim()).map(([name]) => name);
    if (!/^\S+@\S+\.\S+$/.test(form.email)) missing.push("email");
    if (missing.length) {
      setInvalid([...new Set(missing)]);
      setMessage("Revisá los campos marcados para continuar.");
      return;
    }
    setInvalid([]);
    setMessage("");
    setStep(2);
  };

  const confirm = () => {
    if (!day || !time) {
      setMessage("Elegí un día y un horario para confirmar tu llamada.");
      return;
    }
    setMessage("");
    setConfirming(true);
    window.setTimeout(() => {
      const target = new URL("/thank-you-page", window.location.origin);
      const current = new URLSearchParams(window.location.search);
      current.forEach((value, key) => target.searchParams.set(key, value));
      target.searchParams.set("landing_variant", variant);
      window.location.assign(`${target.pathname}${target.search}`);
    }, 950);
  };

  return (
    <section className="calendar" id={CALENDAR_ID} ref={scope} aria-label="Agendá tu llamada">
      <div className="calendar__inner">
        <header className="calendar__head">
          <span className="calendar__eyebrow" data-reveal="fade">
            <span className="calendar__eyebrow-dot" aria-hidden="true" />
            {hero.microcopy}
          </span>
          <SectionTitle align="center" tone="dark">
            {calendar.sectionTitle}
          </SectionTitle>
        </header>

        <div className="calendar__card">
          <aside className="calendar__side">
            <div className="calendar__avatar"><img src={calendar.avatar} alt={calendar.avatarAlt} loading="lazy" decoding="async" /></div>
            <p className="calendar__side-title">Agendá tu llamada estratégica</p>
            <span className="calendar__duration">30 MIN</span>
            <p className="calendar__side-text">Si tu negocio depende 100% de vos, si necesitas reorganizar tu proyecto, o si querés cambiar la forma en la que vivís y trabajas, llegaste al lugar indicado.</p>
            <p className="calendar__side-text">Trabajamos para que emprendedores y empresarios vivan como realmente anhelan vivir.</p>
          </aside>

          <div className="booking">
            <div className="booking__progress" aria-label={`Paso ${step} de 2`}>
              <span className={step === 1 ? "is-active" : "is-complete"}><b>1</b> Tus datos</span><i aria-hidden="true" /><span className={step === 2 ? "is-active" : ""}><b>2</b> Tu llamada</span>
            </div>
            {step === 1 ? (
              <form className="booking__form" onSubmit={goToSchedule} noValidate>
                <div className="booking__heading"><h2>Tus datos</h2><p>Contanos un poco sobre vos antes de elegir tu horario.</p></div>
                <div className="booking__fields booking__fields--details">
                  {fields.map(({ name, label, hint, ...props }) => (
                    <label className="booking__field" key={name}><span>{label} <em>*</em></span><input name={name} value={form[name]} onChange={update} className={invalid.includes(name) ? "is-invalid" : ""} required {...props} />{hint && <small>{hint}</small>}</label>
                  ))}
                </div>
                <div className="booking__fields booking__fields--questions">
                  {questions.map(({ name, label, options }) => (
                    <label className="booking__field" key={name}><span>{label} <em>*</em></span><select name={name} value={form[name]} onChange={update} className={invalid.includes(name) ? "is-invalid" : ""} required><option value="" disabled>Seleccioná una opción</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>
                  ))}
                </div>
                {message && <p className="booking__notice" role="alert">{message}</p>}
                <button className="booking__primary" type="submit">Elegir día y horario <span aria-hidden="true">→</span></button>
              </form>
            ) : (
              <div className="booking__schedule">
                <div className="booking__heading"><h2>Tu llamada</h2><p>Elegí el día y horario que mejor te funcionen.</p></div>
                <fieldset className="booking__group"><legend>Días disponibles</legend><div className="booking__days">
                  {days.map((item) => <button type="button" key={item.date} className={day?.date === item.date ? "is-selected" : ""} onClick={() => { setDay(item); setMessage(""); }} aria-pressed={day?.date === item.date}><strong>{item.weekday}</strong><span>{item.date}</span><small>{item.status}</small></button>)}
                </div></fieldset>
                <fieldset className="booking__group"><legend>Horarios disponibles</legend><div className="booking__times">
                  {times.map((item) => <button type="button" key={item} className={time === item ? "is-selected" : ""} onClick={() => { setTime(item); setMessage(""); }} aria-pressed={time === item}>{item}</button>)}
                </div></fieldset>
                {message && <p className="booking__notice" role="alert">{message}</p>}
                <div className="booking__footer">
                  <button className="booking__back" type="button" onClick={() => { setStep(1); setMessage(""); }}>← Volver a tus datos</button>
                  <div className="booking__summary">
                    <div className="booking__summary-head"><span>Resumen de la llamada</span><strong>Llamada estratégica</strong></div>
                    <dl><div><dt>Día</dt><dd>{day ? `${day.weekday} ${day.date}` : "Por elegir"}</dd></div><div><dt>Horario</dt><dd>{time || "Por elegir"}</dd></div><div><dt>Duración</dt><dd>30 min</dd></div><div><dt>Modalidad</dt><dd>Online</dd></div></dl>
                    <button className="booking__primary" type="button" onClick={confirm} disabled={confirming}>{confirming ? "Confirmando…" : "Confirmar llamada"}</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

import { ArrowRight, ChartLineUp, CheckCircle, MapPin, PlayCircle, QrCode, Storefront, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { prefersReducedMotion } from "../../lib/motion";
import { DataBadge } from "../../lib/ui";
import DemoBanner from "../negocio/DemoBanner";
import { dismissGuide, guideDismissed, setRole, type Role } from "./role";

// Facts come from IDEA.md §1/§4 and docs/CONTEXTO-CoDi.md; nothing here is invented.
// The screens are real captures of the app (web/public/landing/*.webp) with example data.
const SOURCE = "https://www.codi.org.mx/secundarias/preguntas_frecuentes.html";

type IconType = ComponentType<{ size?: number; weight?: "duotone"; "aria-hidden"?: boolean }>;

const steps: Array<{ title: string; text: string; Icon: IconType }> = [
  { title: "Cobra", text: "Escribe el importe y muestra el QR de CoDi.", Icon: QrCode },
  { title: "Recibe", text: "Tu cliente paga con su celular y ves “Pagado” en segundos.", Icon: CheckCircle },
  { title: "Cierra el día", text: "Ventas, gastos y utilidad estimada, sin libreta.", Icon: ChartLineUp },
];

const screens = [
  { src: "/landing/cobrar.webp", label: "Cobrar: de Pendiente a Pagado", width: "w-[10.5rem] md:w-56", alt: "Pantalla Cobrar con el QR de CoDi listo para escanear y el estado Pendiente" },
  { src: "/landing/cierre.webp", label: "Cierre del día", width: "w-[13rem] md:w-80", alt: "Pantalla Cierre del día con la utilidad estimada, ventas, gastos y lista de cobros" },
  { src: "/landing/explorar.webp", label: "Explorar", width: "w-[10.5rem] md:w-52", alt: "Pantalla Explorar con el mapa de negocios cercanos que cobran con CoDi" },
];

// The link https://negosocios.onrender.com/#landing/video was submitted to the jury: these paths must not change.
const VIDEO = { src: "/demo/negosocios-demo.mp4", poster: "/demo/negosocios-demo-poster.webp", captions: "/demo/negosocios-demo.vtt" };
const VIDEO_HASH = "#landing/video";

const cta =
  "inline-flex h-14 items-center justify-center gap-2 rounded-full bg-accent px-6 font-display text-[length:var(--text-body)] text-accent-ink transition-colors hover:bg-accent-hover";

/* The tianguis awning: lilac and purple stripes with a scalloped edge. Own SVG, decorative. */
function Awning() {
  const stripes = Array.from({ length: 12 }, (_, i) => i);
  return (
    <svg viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true" className="block h-8 w-full md:h-12">
      {stripes.map((i) => (
        <g key={i} className={i % 2 ? "fill-tint" : "fill-accent"}>
          <rect x={i * 10} y="0" width="10" height="9" />
          <path d={`M${i * 10} 9 a5 5 0 0 0 10 0 z`} />
        </g>
      ))}
    </svg>
  );
}

/* A phone frame around a real capture. The capture is taller than the frame: it is cropped from the top. */
function Phone({ src, alt, eager = false, crop = "object-[50%_59%]", ratio = "aspect-[390/760]" }: { src: string; alt: string; eager?: boolean; crop?: string; ratio?: string }) {
  return (
    <div className="overflow-hidden rounded-[2rem] bg-surface p-2 shadow-lift">
      <img
        src={src}
        alt={alt}
        width={390}
        height={1080}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`${ratio} w-full rounded-[1.5rem] object-cover ${crop}`}
      />
    </div>
  );
}

const entries: Array<{ role: Role; href: string; title: string; text: string; Icon: IconType }> = [
  { role: "negocio", href: "#cobrar", title: "Cobrar en mi puesto", text: "Cobra con QR, ve cuánto ganaste, anota tus gastos y suma aliados.", Icon: Storefront },
  { role: "cliente", href: "#explorar", title: "Explorar y pagar", text: "Encuentra dónde pagar, mira menús, usa tus cupones y divide la cuenta.", Icon: MapPin },
];

const guides: Array<{ role: Role; title: string; steps: string[] }> = [
  { role: "negocio", title: "del negocio", steps: ["Crea un cobro con el importe.", "Muestra el QR a tu cliente.", "Mira el cierre del día."] },
  { role: "cliente", title: "del cliente", steps: ["Encuentra un negocio cerca.", "Paga con CoDi desde tu celular."] },
];

/* First-time guide: closable, and it does not come back once closed. Steps are plain lines, not a list. */
function Guides() {
  const [closed, setClosed] = useState<Record<string, boolean>>(() => ({ negocio: guideDismissed("negocio"), cliente: guideDismissed("cliente") }));
  const open = guides.filter((g) => !closed[g.role]);
  if (open.length === 0) return null;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {open.map((g) => (
        <section key={g.role} aria-label={`Guía ${g.title}`} className="relative flex flex-col gap-2 rounded-lg bg-tint p-5 pr-14">
          <h3 className="font-display text-[length:var(--text-l)]">Primera vez {g.title}</h3>
          {g.steps.map((s, i) => (
            <p key={s} className="text-ink-2">
              <span className="font-display text-accent">{i + 1}.</span> {s}
            </p>
          ))}
          <button
            type="button"
            aria-label={`Cerrar guía ${g.title}`}
            onClick={() => {
              dismissGuide(g.role);
              setClosed((c) => ({ ...c, [g.role]: true }));
            }}
            className="absolute right-1 top-1 flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-2 hover:bg-hairline"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </section>
      ))}
    </div>
  );
}

function Entries() {
  return (
    <div className="grid gap-4">
      {entries.map(({ role, href, title, text, Icon }) => (
        <a
          key={role}
          href={href}
          onClick={() => setRole(role)}
          className="flex min-h-14 items-start gap-4 rounded-lg bg-surface p-5 shadow-lift transition-colors hover:bg-tint"
        >
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-tint text-accent">
            <Icon size={32} weight="duotone" aria-hidden={true} />
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-display text-[length:var(--text-l)]">{title}</span>
            <span className="text-ink-2">{text}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

/* The demo video. "#landing/video" opens the landing on it: App first scrolls a new screen to the top, so the scroll
   waits one tick; a hashchange (the link followed from the landing itself) scrolls again. */
function DemoVideo() {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const go = () => {
      if (window.location.hash !== VIDEO_HASH) return;
      clearTimeout(timer);
      timer = setTimeout(() => box.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" }), 0);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", go);
    };
  }, []);
  return (
    // Desktop: text on the left, the video beside it, so title, video and controls fit on one screen after #landing/video.
    <section
      ref={box}
      id="video"
      aria-labelledby="video-title"
      className="-mx-4 grid scroll-mt-24 gap-4 bg-tint px-4 py-8 md:mx-0 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] md:gap-x-12 md:gap-y-3 md:rounded-lg md:p-10"
    >
      <div className="flex flex-col gap-2 md:self-end">
        <h2 id="video-title" className="text-balance font-display text-[length:var(--text-xl)]">Mira la demo en 2 minutos</h2>
        <p className="max-w-2xl text-ink-2">
          Un cobro con CoDi de principio a fin, el cierre del día y todo lo demás que hace Negosocios. Narrado y con subtítulos.
        </p>
      </div>
      <div className="overflow-hidden rounded-lg bg-ink shadow-lift md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
        <video className="block aspect-video w-full" src={VIDEO.src} poster={VIDEO.poster} controls playsInline preload="metadata">
          <track kind="captions" srcLang="es" label="Español" src={VIDEO.captions} />
        </video>
      </div>
      <p className="text-[length:var(--text-s)] text-ink-2 md:self-start">
        Pantallas reales de la app con datos de ejemplo. El cobro con dinero real aparece en las capturas del 26 de noviembre de 2026.
      </p>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="flex flex-col gap-16 pb-8 md:gap-24">
      <div className="-mb-12 md:-mb-20">
        <DemoBanner />
      </div>
      <section className="-mx-4 flex flex-col gap-8 md:mx-0">
        <Awning />
        <div className="grid gap-10 px-4 md:grid-cols-[1.1fr_0.9fr] md:items-start md:gap-16 md:px-0">
          <div className="flex flex-col gap-5 md:pt-2">
            <h1 className="font-display text-[length:var(--text-2xl)] leading-tight md:text-[length:var(--text-hero)]">
              Cobra con CoDi y sabe cuánto <span className="text-money">ganaste hoy.</span>
            </h1>
            <p className="max-w-xl text-[length:var(--text-body)] text-ink-2">
              Para puestos de tianguis y negocios que cobran en efectivo: muestra el QR, ve “Pagado” al instante y cierra el
              día con tu utilidad.
            </p>
            {/* Above the cards, so the video is one tap away on the first screen. */}
            <a
              href={VIDEO_HASH}
              onClick={(e) => {
                // Same hash: no hashchange fires, so scroll here.
                if (window.location.hash !== VIDEO_HASH) return;
                e.preventDefault();
                document.getElementById("video")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
              }}
              className="inline-flex h-12 items-center gap-2 self-start rounded-full bg-tint pl-2 pr-5 font-display text-[length:var(--text-body)] text-accent transition-colors hover:bg-hairline"
            >
              <PlayCircle size={32} weight="fill" aria-hidden="true" />
              Ver el video · 2 min
            </a>
            <Entries />
            <a href="#cobrar" className={cta}>
              Probar la demo
              <ArrowRight size={24} aria-hidden="true" />
            </a>
          </div>
          <figure className="mx-auto flex w-full max-w-[20rem] flex-col gap-3 md:max-w-[22rem]">
            <div className="relative">
              <Phone eager ratio="aspect-[390/640]" crop="object-[50%_45%]" src="/landing/pagado.webp" alt="Pantalla real de Cobrar: el cliente pagó y aparece Pagado en verde" />
              <span className="absolute -right-2 top-6 rounded-full bg-surface shadow-lift">
                <DataBadge size="sm" />
              </span>
            </div>
            <figcaption className="text-[length:var(--text-s)] text-ink-2">
              Pantalla real de la app, con datos de ejemplo.
            </figcaption>
          </figure>
        </div>
      </section>

      <Guides />

      <DemoVideo />

      <section className="flex flex-col gap-6">
        <h2 className="font-display text-[length:var(--text-xl)]">Esto es lo que vas a ver</h2>
        <p className="-mt-3 text-ink-2 md:hidden">Desliza para ver las demás pantallas.</p>
        <div className="-mx-4 flex snap-x items-center gap-6 overflow-x-auto px-4 pb-4 md:mx-0 md:justify-center md:overflow-visible md:px-0">
          {screens.map(({ src, alt, label, width }) => (
            <figure key={src} className={`flex shrink-0 snap-center flex-col gap-3 ${width}`}>
              <Phone src={src} alt={alt} crop={src.includes("cierre") || src.includes("explorar") ? "object-top" : undefined} />
              <figcaption className="font-display text-[length:var(--text-body)]">{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-display text-[length:var(--text-xl)]">Así funciona</h2>
        <ol className="divide-y divide-hairline border-y border-hairline">
          {steps.map(({ title, text, Icon }, i) => (
            <li key={title} className="flex items-center gap-4 py-6">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-tint text-accent">
                <Icon size={32} weight="duotone" aria-hidden={true} />
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-display text-[length:var(--text-l)]">
                  {i + 1}. {title}
                </span>
                <span className="text-ink-2">{text}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2 rounded-lg bg-tint p-6 md:p-8">
        <p className="font-display text-[length:var(--text-2xl)] leading-none text-money md:text-[length:var(--text-hero)]">$0</p>
        <p className="font-display text-[length:var(--text-l)]">de comisión en cobros con CoDi</p>
        <p className="max-w-2xl text-ink-2">
          CoDi requiere internet y cuenta bancaria; las operaciones no tienen comisión. Fuente:{" "}
          <a className="underline" href={SOURCE} target="_blank" rel="noreferrer">
            codi.org.mx
          </a>
        </p>
      </section>

      <section className="grid gap-8 md:grid-cols-2 md:gap-16">
        <div className="flex flex-col gap-3 border-t border-line pt-6">
          <h2 className="font-display text-[length:var(--text-xl)]">Para el comerciante</h2>
          <p className="text-ink-2">Cobra con QR o sticker NFC, ve el pago al instante y cierra el día sabiendo tu utilidad estimada.</p>
        </div>
        <div className="flex flex-col gap-3 border-t border-line pt-6">
          <h2 className="font-display text-[length:var(--text-xl)]">Para el cliente</h2>
          <p className="text-ink-2">Encuentra negocios cercanos que aceptan CoDi y paga con tu celular, sin traer efectivo.</p>
        </div>
      </section>

      <section className="flex flex-col items-start gap-6 border-t border-hairline pt-8">
        <p className="font-display text-[length:var(--text-xl)]">Pruébalo ahora, sin registro.</p>
        <a
          href="#cobrar"
          className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-tint px-6 font-display text-[length:var(--text-body)] text-accent transition-colors hover:bg-hairline"
        >
          Ir a Cobrar
          <ArrowRight size={24} aria-hidden="true" />
        </a>
      </section>

      <footer className="border-t border-hairline pt-6 text-[length:var(--text-s)] text-ink-2">
        Usa CoDi y la API de pey. Proyecto del Hackatón México 2026; no es un producto oficial de CoDi, Banxico ni pey.
      </footer>
    </div>
  );
}

import { flushSync } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { applyMotionTokens, changeRoute, prefersReducedMotion } from "./lib/motion";
import { AppShell, PageHeader, Surface } from "./lib/ui";
import { buildMenu, MenuBar, type FeatureNav } from "./lib/ui/NavBar";
import { activeBusinessName, BUSINESS_CHANGED, validateSavedBusiness } from "./lib/business";
import { getRole, groupOrder } from "./features/landing/role";
import DemoBanner from "./features/negocio/DemoBanner";
import Cobrar from "./lib/ui/locked/Cobrar";
import Pagar from "./lib/ui/locked/Pagar";
import Cierre from "./lib/ui/locked/Cierre";

// Each feature is web/src/features/<name>/index.tsx with `export default` (its screen) and nav.ts with `export const nav`
// (its menu entry). A new feature appears in the menu by adding those files: App.tsx does not change.
type FeatureModule = { default: ComponentType };
const modules = import.meta.glob<FeatureModule>("./features/*/index.tsx", { eager: true });
const features: Record<string, ComponentType> = {};
for (const [path, mod] of Object.entries(modules)) features[path.split("/")[2]] = mod.default;
const menu = buildMenu(import.meta.glob<{ nav: FeatureNav }>("./features/*/nav.ts", { eager: true }));

function Soon({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} lead="Esta pantalla llega pronto." />
      <div className="py-8"><Surface>Aquí va {title.toLowerCase()}.</Surface></div>
    </>
  );
}

// Screens that existed before their feature did (locked design); a feature's own index.tsx replaces them.
const fallbacks: Record<string, ComponentType> = { cobrar: Cobrar, pagar: Pagar, cierre: Cierre };
const views = menu.all;

applyMotionTokens();

// The view comes from the hash ("#cierre", "#pagar/<id>") or from a customer link ("/pagar/<id>").
const read = () => {
  if (/^\/pagar(\/|$)/.test(window.location.pathname)) return "pagar";
  return window.location.hash.slice(1).split("/")[0];
};

// Reasonable aliases: the name people guess -> the real route.
const ALIASES: Record<string, string> = { gastos: "voz" };

function NotFound() {
  const link = "inline-flex min-h-11 items-center rounded-full px-5 font-display text-[length:var(--text-s)]";
  return (
    <div className="flex min-h-[55dvh] flex-col justify-center">
      <PageHeader title="No encontramos esa página" lead="El enlace no existe o cambió de lugar. Puedes volver al inicio o cobrar." />
      <div className="flex flex-wrap gap-3 py-6">
        <a href="#landing" className={`${link} bg-accent text-accent-ink`}>Inicio</a>
        <a href="#cobrar" className={`${link} bg-surface text-ink shadow-lift`}>Cobrar</a>
      </div>
    </div>
  );
}

// The active business is always visible, desktop and phone, so the owner knows which puesto they are in.
function ActiveBusiness() {
  const [name, setName] = useState(activeBusinessName);
  useEffect(() => {
    void validateSavedBusiness();
    const sync = () => setName(activeBusinessName());
    window.addEventListener(BUSINESS_CHANGED, sync);
    return () => window.removeEventListener(BUSINESS_CHANGED, sync);
  }, []);
  return (
    <a href="#negocio" data-active-business className="mb-2 flex min-h-11 items-center justify-end text-[length:var(--text-s)] text-ink-2">
      Puesto: <span className="ml-1 font-display text-ink">{name}</span>
    </a>
  );
}

export default function App() {
  // "" (no hash) opens Cobrar; an alias is fixed in the URL; anything else is a real "not found".
  const resolve = () => {
    const r = read();
    if (r === "") return "cobrar";
    const id = ALIASES[r] ?? r;
    if (id !== r && views.some((v) => v.id === id)) window.history.replaceState(null, "", "#" + id + window.location.hash.slice(1 + r.length));
    return views.some((v) => v.id === id) ? id : "notfound";
  };
  const [active, setActive] = useState(resolve);
  // The part after "#view/" is state too: "#puntos" <-> "#puntos/<token>" keeps the same view but changes the chrome.
  const readRest = () => window.location.hash.slice(1).split("/")[1] ?? "";
  const [rest, setRest] = useState(readRest);
  // Scroll: a new screen starts at the top (smoothly); going back restores where the person was.
  const positions = useRef(new Map<string, number>());
  const current = useRef(active);
  const popped = useRef(false);
  useEffect(() => {
    const sync = () => {
      setRest(readRest());
      const next = resolve();
      if (next !== current.current) {
        positions.current.set(current.current, window.scrollY);
        current.current = next;
        changeRoute(() => flushSync(() => setActive(next)));
      }
    };
    const pop = () => (popped.current = true);
    window.addEventListener("popstate", pop);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const top = popped.current ? (positions.current.get(active) ?? 0) : 0;
    popped.current = false;
    window.scrollTo({ top, behavior: prefersReducedMotion() || top ? "auto" : "smooth" });
    if (!top || !box.current || typeof ResizeObserver === "undefined") return;
    // Going back: the data may arrive after the first paint and the page is still short; keep restoring while it grows, until it is tall enough or the person scrolls.
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      for (const e of ["wheel", "touchstart", "keydown"]) window.removeEventListener(e, stop);
    };
    const observer = new ResizeObserver(() => {
      window.scrollTo({ top, behavior: "auto" });
      // The page is tall enough now: the position is restored for good.
      if (document.documentElement.scrollHeight >= top + window.innerHeight) stop();
    });
    observer.observe(box.current);
    const timer = setTimeout(stop, 15000);
    for (const e of ["wheel", "touchstart", "keydown"]) window.addEventListener(e, stop, { passive: true });
    return stop;
  }, [active]);
  const view = views.find((v) => v.id === active) ?? { id: "notfound", label: "No encontramos esa página" };
  // Customer-facing screens (a payment, a profile, a public point) show no menu and no business banner.
  const bare = view.id === "pagar" || (["perfil", "puntos"].includes(view.id) && !!rest);
  const Screen = view.id === "notfound" ? NotFound : (features[view.id] ?? fallbacks[view.id]);
  return (
    <AppShell
      nav={
        bare ? null : <MenuBar
          menu={menu}
          active={active}
          groupOrder={groupOrder(getRole())}
          onSelect={(id) => {
            window.location.hash = id; // hashchange does the transition
          }}
        />
      }
    >
      {!bare && !["negocio", "notfound", "cupones"].includes(view.id) && <ActiveBusiness />}
      {!bare && !["negocio", "landing", "notfound", "cupones"].includes(view.id) && <DemoBanner />}
      <div key={active} ref={box} className="motion-route">
        {Screen ? <Screen /> : <Soon title={view.label} />}
      </div>
    </AppShell>
  );
}

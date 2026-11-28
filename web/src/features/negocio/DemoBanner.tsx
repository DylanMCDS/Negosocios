import { useEffect, useState } from "react";
import { BUSINESS_CHANGED, getBusinessId } from "../../lib/business";

// A fixed, discreet notice while the active puesto is the example one.
export default function DemoBanner() {
  const [demo, setDemo] = useState(() => getBusinessId() === null);
  useEffect(() => {
    const sync = () => setDemo(getBusinessId() === null);
    window.addEventListener(BUSINESS_CHANGED, sync);
    return () => window.removeEventListener(BUSINESS_CHANGED, sync);
  }, []);
  if (!demo) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-tint px-4 py-2 text-[length:var(--text-s)] text-ink-2">
      <p className="font-display text-ink">Estás en el demo de Tacos de Doña Rosa</p>
      <a href="#negocio" className="inline-flex min-h-11 items-center font-display text-accent underline underline-offset-4">
        Crear mi negocio
      </a>
    </div>
  );
}

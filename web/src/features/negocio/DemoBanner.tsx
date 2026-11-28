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
    <p className="mb-6 rounded-md bg-tint px-3 py-2 text-[length:var(--text-s)] leading-snug text-ink-2">
      Estás en el demo de Tacos de Doña Rosa{" "}
      <a href="#negocio" className="inline-block py-2 font-display text-accent underline underline-offset-4">
        Crear mi negocio
      </a>
    </p>
  );
}

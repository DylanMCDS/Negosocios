import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Button, Surface } from "../../lib/ui";

interface Notice { folio: string; amount_cents: number; status: string; whatsapp_url: string | null }

export default function Overpayment({ businessId }: { businessId: string }) {
  const [result, setResult] = useState<{ businessId: string; items: Notice[]; failed?: boolean } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (businessId === "rosa") return;
    let active = true;
    const load = () => api<{ items: Notice[] }>(`/closing/reconciliation?business_id=${encodeURIComponent(businessId)}`)
      .then((data) => { if (active) setResult({ businessId, items: Array.isArray(data.items) ? data.items : [] }); },
        () => { if (active) setResult({ businessId, items: [], failed: true }); });
    void load();
    const timer = window.setInterval(() => void load(), 10000);
    return () => { active = false; window.clearInterval(timer); };
  }, [businessId, retry]);
  if (businessId === "rosa") return null;
  const items = businessId !== "rosa" && result?.businessId === businessId ? result.items : [];
  return <>
    {result?.businessId !== businessId && <p aria-live="polite" className="my-4 text-ink-2">Revisando pagos adicionales…</p>}
    {result?.businessId === businessId && result.failed && <div role="alert" className="my-4 flex flex-wrap items-center gap-3">
      <p>No pudimos revisar los pagos adicionales.</p>
      <Button size="sm" variant="secondary" onClick={() => { setResult(null); setRetry((value) => value + 1); }}>Reintentar revisión de pagos</Button>
    </div>}
    {items.map((item) => (
    <Surface key={item.folio} className="my-4 flex flex-col gap-3 md:min-h-80 md:justify-between md:gap-4">
      <h2 className="font-display text-[length:var(--text-l)] md:text-[length:var(--text-xl)]">Tu cliente pagó dos veces.</h2>
      <p>Tu venta cuenta una sola vez (${(item.amount_cents / 100).toFixed(2)}). El dinero de más no es tuyo y tú no lo devuelves: nosotros lo regresamos. Tú no tienes que hacer nada.</p>
      <p className="break-all text-ink-2">Folio: {item.folio}</p>
      <p className="text-ink-2">Estado: {item.status}</p>
      {item.whatsapp_url && <a className="inline-flex min-h-11 items-center self-start underline" href={item.whatsapp_url}>Avisar al equipo por WhatsApp</a>}
    </Surface>
    ))}
  </>;
}

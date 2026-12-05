import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Surface } from "../../lib/ui";

interface Notice { folio: string; amount_cents: number; status: string; whatsapp_url: string | null }

export default function Overpayment({ businessId }: { businessId: string }) {
  const [result, setResult] = useState<{ businessId: string; items: Notice[] } | null>(null);
  useEffect(() => {
    if (businessId === "rosa") return;
    let active = true;
    const load = () => api<{ items: Notice[] }>(`/closing/reconciliation?business_id=${encodeURIComponent(businessId)}`)
      .then((data) => { if (active) setResult({ businessId, items: Array.isArray(data.items) ? data.items : [] }); },
        () => { if (active) setResult(null); });
    void load();
    const timer = window.setInterval(() => void load(), 10000);
    return () => { active = false; window.clearInterval(timer); };
  }, [businessId]);
  const items = businessId !== "rosa" && result?.businessId === businessId ? result.items : [];
  return items.map((item) => (
    <Surface key={item.folio} className="my-4 flex flex-col gap-3">
      <h2 className="font-display text-[length:var(--text-l)]">Tu cliente pagó dos veces.</h2>
      <p>Tu venta cuenta una sola vez (${(item.amount_cents / 100).toFixed(2)}). El dinero de más no es tuyo y tú no lo devuelves: nosotros lo regresamos. Tú no tienes que hacer nada.</p>
      <p className="break-all text-ink-2">Folio: {item.folio}</p>
      <p className="text-ink-2">Estado: {item.status}</p>
      {item.whatsapp_url && <a className="inline-flex min-h-11 items-center self-start underline" href={item.whatsapp_url}>Avisar al equipo por WhatsApp</a>}
    </Surface>
  ));
}

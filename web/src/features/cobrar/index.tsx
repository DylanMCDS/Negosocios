import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { ArrowClockwise, Backspace, CheckCircle, CircleNotch, QrCode } from "@phosphor-icons/react";
import { Button, Chip, PageHeader, Stat, Surface } from "../../lib/ui";
import { FadeIn } from "../../lib/motion";
import { api, ApiError, isLive, useTick } from "../../lib/api";
import CouponScanner from "./CouponScanner";
import { readVoiceEnabled, speakReceived, writeVoiceEnabled } from "./voice";
import { appendKey, formatCents, formatTyping, toCents } from "./amount";
import { claimBusiness, DEMO_BUSINESS_ID, DEMO_NOTE, getBusinessId, getOwnerStatus, ownerErrorText, resolveActiveBusiness, type OwnerStatus } from "../../lib/business";
import type { Order, PublicOrder } from "../../lib/types";
import Overpayment from "../cierre/Overpayment";

interface Referral { id: string; giver: string; giver_name: string; status: string; discount_pct: number }
interface Quote { applied: boolean; total_cents: number; discount_cents: number; reason: string | null }
// Estimate shown before charging; the allied quote at charge time is authoritative (it also caps the discount).
const estimateDiscount = (cents: number, pct: number) => Math.floor((cents * Math.round(pct * 100)) / 10000);

const POLL_MS = 2000;
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

type CollectOrder = PublicOrder & Partial<Order>;

type Phase = "idle" | "creating" | "pending" | "paid" | "failed";

const pesos = formatCents;

// Pending requests use public references; only the creator keeps the internal ID needed to split.
const PENDING_KEY = "negosocios.cobrar.pending";
const readPending = (): string[] => {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
};
const writePending = (ids: string[]) => localStorage.setItem(PENDING_KEY, JSON.stringify(ids.slice(-20)));
const forgetPending = (ref: string) => writePending(readPending().filter((x) => x !== ref));
const OWNER_IDS_KEY = `${PENDING_KEY}.owners`;
const rememberOwnerId = (order: Order) => {
  if (!order.public_ref) return;
  try {
    const saved = JSON.parse(localStorage.getItem(OWNER_IDS_KEY) ?? "{}");
    localStorage.setItem(OWNER_IDS_KEY, JSON.stringify(Object.fromEntries(Object.entries({
      ...saved, [order.public_ref]: { id: order.id, idempotency_key: order.idempotency_key },
    }).slice(-20))));
  } catch { /* storage may be unavailable */ }
};
const restoreOwnerId = (order: CollectOrder): CollectOrder => {
  if (!order.public_ref || order.id !== order.public_ref) return order;
  try {
    const saved = JSON.parse(localStorage.getItem(OWNER_IDS_KEY) ?? "{}")[order.public_ref];
    if (typeof saved?.id === "string" && typeof saved?.idempotency_key === "string") {
      return { ...order, id: saved.id, idempotency_key: saved.idempotency_key };
    }
  } catch { /* a public response still works without creator metadata */ }
  return order;
};

// Sound and vibration are best effort: a phone may block either.
function celebrate() {
  try {
    navigator.vibrate?.([200, 80, 200]);
    const Ctx = window.AudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    osc.frequency.value = 880;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    /* ignore */
  }
}

// Sends the charge to the customer's phone as a CoDi push; payment still arrives through the same order polling.
function PushToPhone({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<{ kind: "idle" } | { kind: "sent"; last4: string } | { kind: "error" }>({ kind: "idle" });
  const digits = phone.replace(/\D/g, "");
  const invalid = digits.length > 0 && digits.length !== 10;
  const send = async () => {
    setState({ kind: "idle" });
    try {
      const res = await api<{ phone_last4: string }>(`/orders/${orderId}/push`, { method: "POST", body: JSON.stringify({ phone: digits }) });
      setState({ kind: "sent", last4: res.phone_last4 });
    } catch {
      setState({ kind: "error" });
    }
  };
  if (!open) {
    return <Button data-push variant="secondary" size="sm" className="min-h-11 w-full"onClick={() => setOpen(true)}>Enviar al celular del cliente</Button>;
  }
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-ink-2">
        Celular del cliente (10 dígitos)
        <input className="min-h-14 rounded-lg border border-line bg-white px-4 text-ink" type="tel" inputMode="tel" autoComplete="tel-national" value={phone} maxLength={14} aria-invalid={invalid} aria-describedby={invalid ? "push-phone-hint" : undefined} onChange={(e) => setPhone(e.target.value)} />
      </label>
      {invalid && <p id="push-phone-hint" className="text-bad-ink">Escribe un número de 10 dígitos</p>}
      <Button variant="secondary" size="sm" onClick={() => void send()} disabled={digits.length !== 10} aria-describedby={invalid ? "push-phone-hint" : undefined}>Enviar</Button>
      {state.kind === "sent" && <p aria-live="polite" className="rounded-md bg-ok p-3 text-ok-ink">{`Enviamos el cobro al celular terminado en ${state.last4}. Tu cliente lo aprueba en su app.`}</p>}
      {state.kind === "error" && <p role="alert" className="rounded-md bg-bad p-3 text-bad-ink">No pudimos enviar el cobro al celular. Muestra el QR.</p>}
    </div>
  );
}

function QrCubes({ value, dim }: { value: string; dim: boolean }) {
  const { size, data } = useMemo(() => QRCode.create(value, { errorCorrectionLevel: "M" }).modules, [value]);
  const cells: Array<[number, number]> = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) cells.push([x, y]);
  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      role="img"
      aria-label="Código QR de cobro CoDi"
      className={`aspect-square w-full max-w-[420px] fill-ink transition-opacity duration-300 ${dim ? "opacity-15" : ""}`}
      shapeRendering="crispEdges"
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  );
}

export default function Cobrar() {
  const [digits, setDigits] = useState("");
  const [concept, setConcept] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [order, setOrder] = useState<CollectOrder | null>(null);
  const idempotencyKey = useRef<string>("");
  const chargeCents = useRef(0);
  const inflight = useRef(false);
  const [voiceOn, setVoiceOn] = useState(readVoiceEnabled);
  const spokenFor = useRef<string | null>(null);
  const [dup, setDup] = useState<CollectOrder | null>(null);
  const [refCode, setRefCode] = useState("");
  const [referral, setReferral] = useState<Referral | null>(null);
  const [refError, setRefError] = useState<string | null>(null);
  // A scanned coupon is redeemed against the charge's key before the QR exists; its total is what gets charged.
  const [couponTotal, setCouponTotal] = useState<number | null>(null);
  const [couponInfo, setCouponInfo] = useState<{ issuer: string; pct: number } | null>(null);
  // null while a saved business is being checked against the server; no saved business = the demo one.
  const [active, setActive] = useState<{ id: string; name: string | null } | null>(() =>
    getBusinessId() ? null : { id: DEMO_BUSINESS_ID, name: null },
  );
  useEffect(() => {
    if (getBusinessId()) {
      void resolveActiveBusiness().then((found) => {
        setActive({ id: found.id, name: found.name });
        if (found.gone) setNotice(ownerErrorText(new ApiError(404, null), found.id));
      });
    }
  }, []);
  // Who holds the key of this puesto. Unknown (null) shows nothing: only an explicit `protected: false` offers the shield.
  const [owner, setOwner] = useState<OwnerStatus | null>(null);
  const [claimed, setClaimed] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const activeId = active?.id;
  useEffect(() => {
    if (!activeId || activeId === DEMO_BUSINESS_ID) return;
    let live = true;
    getOwnerStatus(activeId).then((s) => live && setOwner(s), () => undefined);
    return () => { live = false; };
  }, [activeId]);
  const protect = async () => {
    if (!activeId) return;
    setClaimError(null);
    try {
      setOwner(await claimBusiness(activeId));
      setClaimed(true);
    } catch (e) {
      setClaimError(ownerErrorText(e, activeId) ?? "No pudimos proteger tu puesto. Intenta de nuevo.");
    }
  };
  const amountCents = toCents(digits);
  const [waitingAll, setWaiting] = useState<CollectOrder[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  // Demo charge cap, read from the server. null = unknown: the form does not block and the server decides.
  const [maxCents, setMaxCents] = useState<number | null>(null);
  const [capError, setCapError] = useState<string | null>(null);
  useTick();
  const waiting = waitingAll.filter(isLive);
  useEffect(() => {
    const ids = readPending();
    if (ids.length === 0) return;
    let live = true;
    void Promise.all(
      ids.map((id) =>
        api<{ order: CollectOrder }>(`/orders/${encodeURIComponent(id)}`).then((r) => restoreOwnerId(r.order), () => null),
      ),
    ).then((found) => {
      if (!live) return;
      const open = found.filter((o): o is CollectOrder => o !== null && isLive(o));
      writePending(open.map((o) => o.public_ref ?? o.id));
      setWaiting(open);
    });
    return () => { live = false; };
  }, []);

  // Reload on "#cobrar/qr/<id>": ask the server for that order and show its QR again.
  useEffect(() => {
    const m = /^#cobrar\/qr\/([^/?]+)/.exec(window.location.hash);
    if (!m) return;
    let live = true;
    const back = (msg: string) => {
      if (!live) return;
      window.history.replaceState(null, "", "#cobrar");
      setNotice(msg);
    };
    api<{ order: CollectOrder }>(`/orders/${m[1]}`).then(
      ({ order: received }) => {
        const o = restoreOwnerId(received);
        if (!live) return;
        if (o.status === "paid") back("Ese cobro ya se pagó.");
        else if (o.status !== "pending" || !isLive(o)) back("Ese cobro ya venció. Crea uno nuevo.");
        else {
          idempotencyKey.current = o.idempotency_key ?? "";
          setOrder(o);
          setPhase("pending");
        }
      },
      () => back("No encontramos ese cobro. Crea uno nuevo."),
    );
    return () => { live = false; };
  }, []);

  useEffect(() => {
    let live = true;
    api<{ max_charge_cents?: unknown }>("/health/limits").then(
      (r) => {
        if (live && typeof r.max_charge_cents === "number" && Number.isFinite(r.max_charge_cents)) setMaxCents(r.max_charge_cents);
      },
      () => undefined,
    );
    return () => { live = false; };
  }, []);

  const create = useCallback(async () => {
    setPhase("creating");
    try {
      const created = await api<Order>("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey.current },
        body: JSON.stringify({
          business_id: active?.id ?? DEMO_BUSINESS_ID,
          amount_cents: chargeCents.current,
          concept: concept.trim().slice(0, 40) || "Cobro",
          currency: "MXN",
        }),
      });
      setOrder(created);
      if (created.status === "pending") {
        rememberOwnerId(created);
        const ref = created.public_ref ?? created.id;
        writePending([...readPending().filter((x) => x !== ref), ref]);
        setWaiting((list) => [...list.filter((x) => x.id !== created.id), created]);
      }
      setPhase(created.status === "paid" ? "paid" : "pending");
    } catch (e) {
      const ownerText = ownerErrorText(e, active?.id ?? DEMO_BUSINESS_ID);
      if (e instanceof ApiError && e.status === 422 && e.detail) {
        setCapError(e.detail);
        setPhase("idle");
      } else if (ownerText) {
        setCapError(ownerText);
        setPhase("idle");
      } else setPhase("failed");
    } finally {
      inflight.current = false;
    }
  }, [concept, active]);

  const applyCode = async () => {
    setRefError(null);
    try {
      const found = await api<Referral>(`/alliances/code/${encodeURIComponent(refCode.trim().toUpperCase())}`);
      if (found.status !== "active") setRefError("La alianza no está activa");
      else if (found.giver !== (active?.id ?? DEMO_BUSINESS_ID)) setRefError("Este código es de otro negocio");
      else setReferral(found);
    } catch {
      setRefError("Código no encontrado");
    }
  };

  const capText = maxCents === null ? null : `En esta demo solo se puede cobrar hasta ${formatCents(maxCents)}. Pon un monto de ${formatCents(maxCents)} o menos.`;
  const charge = async (force = false) => {
    if (inflight.current) return;
    setCapError(null);
    if (capText && maxCents !== null && (couponTotal ?? amountCents) > maxCents) {
      setCapError(capText);
      return;
    }
    if (!force && couponTotal === null) {
      // A pending charge of the same amount made in the last minute is probably the same sale: ask before creating another.
      const similar = waiting.find(
        (o) => o.amount_cents === amountCents && o.business_id === (active?.id ?? DEMO_BUSINESS_ID) && Date.now() - Date.parse(o.created_at) < 60_000,
      );
      if (similar) {
        setDup(similar);
        return;
      }
    }
    setDup(null);
    inflight.current = true;
    if (couponTotal !== null) {
      chargeCents.current = couponTotal;
      void create();
      return;
    }
    idempotencyKey.current = crypto.randomUUID();
    chargeCents.current = amountCents;
    if (referral) {
      // The benefit is reserved against the order's Idempotency-Key, so a retry of the same charge never spends it twice.
      setPhase("creating");
      try {
        const quote = await api<Quote>(`/alliances/${referral.id}/quote`, {
          method: "POST",
          body: JSON.stringify({ amount_cents: amountCents, order_id: idempotencyKey.current }),
        });
        if (!quote.applied) {
          setRefError(quote.reason ?? "La alianza no pudo aplicar el descuento");
          setReferral(null);
          setPhase("idle");
          inflight.current = false;
          return;
        }
        chargeCents.current = quote.total_cents;
      } catch {
        setPhase("failed");
        inflight.current = false;
        return;
      }
    }
    void create();
  };
  // Retry reuses the same key: pey never creates a second QR for the same charge.
  const retry = () => void create();

  const reset = () => {
    // A charge still waiting for payment stays one tap away as a chip.
    if (phase === "pending" && order) setWaiting((list) => [...list.filter((x) => x.id !== order.id), order]);
    setNotice(null);
    setDigits("");
    setConcept("");
    setRefCode("");
    setReferral(null);
    setRefError(null);
    setCouponTotal(null);
    setCouponInfo(null);
    setOrder(null);
    setPhase("idle");
  };
  const openWaiting = (o: CollectOrder) => {
    idempotencyKey.current = o.idempotency_key ?? "";
    setWaiting((list) => list.filter((x) => x.id !== o.id));
    setOrder(o);
    setPhase("pending");
  };

  const orderId = order ? (order.public_ref ?? order.id) : undefined;
  // Once per order: re-renders and the two ways to reach "paid" (created paid, or polled) share this one place.
  useEffect(() => {
    if (phase !== "paid" || !order || spokenFor.current === order.id) return;
    spokenFor.current = order.id;
    if (voiceOn) speakReceived(order.amount_cents);
  }, [phase, order, voiceOn]);
  useEffect(() => {
    if (phase !== "pending" || !orderId) return;
    const timer = setInterval(async () => {
      try {
        const { order: received } = await api<{ order: CollectOrder }>(`/orders/${orderId}`);
        const fresh = restoreOwnerId(received);
        if (fresh.status === "paid") {
          forgetPending(fresh.public_ref ?? fresh.id);
          setWaiting((list) => list.filter((x) => x.id !== fresh.id));
          setOrder(fresh);
          setPhase("paid");
          celebrate();
        } else if (fresh.status === "expired" || fresh.status === "failed") {
          forgetPending(fresh.public_ref ?? fresh.id);
          setOrder(fresh);
          setPhase("failed");
        }
      } catch {
        /* keep polling: a lost request is not a failed charge */
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [phase, orderId]);

  const showOrder = order && (phase === "pending" || phase === "paid");

  // The QR screen has its own hash ("#cobrar/qr"), so tapping Cobrar in the menu (hash "#cobrar") is a real change and returns to the keypad.
  const qrOpen = phase === "pending" && !!orderId;
  useEffect(() => {
    if (!qrOpen) return;
    window.history.replaceState(null, "", `#cobrar/qr/${orderId}`);
    const back = () => {
      if (window.location.hash === "#cobrar") {
        setOrder(null);
        setPhase("idle");
      }
    };
    window.addEventListener("hashchange", back);
    return () => {
      window.removeEventListener("hashchange", back);
      if (window.location.hash.startsWith("#cobrar/qr")) window.history.replaceState(null, "", "#cobrar");
    };
  }, [qrOpen, orderId]);

  const keypad = (
    <div className="grid w-full max-w-[420px] grid-cols-3 gap-3" role="group" aria-label="Teclado numérico">
      {KEYS.map((k) => (
        <Button key={k} variant="secondary" onClick={() => couponTotal === null && setDigits((d) => appendKey(d, k))}>
          {k}
        </Button>
      ))}
      <Button variant="secondary" onClick={() => couponTotal === null && setDigits((d) => appendKey(d, "."))} aria-label=".">
        .
      </Button>
      <Button variant="secondary" onClick={() => couponTotal === null && setDigits((d) => appendKey(d, "0"))}>
        0
      </Button>
      <Button variant="secondary" onClick={() => couponTotal === null && setDigits((d) => d.slice(0, -1))} aria-label="Borrar">
        <Backspace size={24} aria-hidden="true" />
      </Button>
    </div>
  );

  const actions = order && phase === "pending" && (
    <>
      <a className="col-span-2 inline-flex min-h-11 items-center justify-center text-center text-ink-2 underline" href={`#pagar/${order.public_ref ?? order.id}`}>
        Abrir página de pago
      </a>
      <div className="col-span-2"><PushToPhone orderId={order.public_ref ?? order.id} /></div>
      {order.amount_cents > 1 && order.id !== order.public_ref && (
        <Button variant="secondary" size="sm" className="min-h-11" onClick={() => { window.location.hash = `dividir/${order.id}`; }}>
          Dividir este cobro
        </Button>
      )}
      <Button variant="secondary" size="sm" className="min-h-11" onClick={reset}>
        Nuevo cobro
      </Button>
    </>
  );

  return (
    <>
      <PageHeader
        title="Cobrar"
        action={active && <Chip>{active.name ?? "Puesto de ejemplo"}</Chip>}
        lead={showOrder ? "Muestra el QR. Tu cliente paga con su celular." : "Escribe el importe y cobra."} />
      {(owner?.protected === false || claimed) && (
        <section role="status" className="mt-4 flex flex-col gap-2 rounded-lg border border-line bg-surface p-4">
          {claimed ? (
            <p className="font-semibold">Listo. Tu puesto quedó protegido en este celular.</p>
          ) : (
            <>
              <p className="font-display text-[length:var(--text-m)]">Protege tu puesto</p>
              <p>Toca el botón y solo tu celular podrá cambiar tu puesto y cobrar. No lo hagas en un celular prestado.</p>
              <Button className="self-start" onClick={() => void protect()}>Proteger mi puesto</Button>
              {claimError && <p>{claimError}</p>}
            </>
          )}
        </section>
      )}
      <p className="mt-3 text-[length:var(--text-s)] text-ink-2">{DEMO_NOTE}</p>
      {owner?.is_owner && <Overpayment businessId={active?.id ?? DEMO_BUSINESS_ID} />}
      {/* Mobile: amount on top, keypad under it, Cobrar fixed above the bottom nav (bottom-16 = nav height). pb leaves room for both. */}
      <div data-cobrar-page className="grid gap-6 py-6 pb-28 md:gap-8 md:py-8 md:pb-0 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className={showOrder ? "flex min-w-0 flex-col gap-6 lg:contents" : "flex min-w-0 flex-col gap-6"}>
              {!showOrder && waiting.length > 0 && (
                <div className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-3" aria-live="polite">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-display text-[length:var(--text-s)]">{waiting.length === 1 ? "Tienes 1 cobro pendiente" : `Tienes ${waiting.length} cobros pendientes`}</p>
                    <a className="inline-flex min-h-11 shrink-0 items-center text-[length:var(--text-s)] text-ink-2 underline" href="#cierre">Ir a Cierre</a>
                  </div>
                  <div className="flex gap-2 overflow-x-auto">
                    {waiting.map((o) => (
                      <Button key={o.id} variant="secondary" size="sm" className="shrink-0" onClick={() => openWaiting(o)}>
                        {`${pesos(o.amount_cents)} · ${o.concept}`}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
          <Surface className={showOrder ? "order-2 flex flex-col gap-4 lg:order-none lg:col-start-2 lg:row-start-1" : "flex flex-col gap-4"}>
            <Stat label="Importe" value={order ? pesos(order.amount_cents) : couponTotal !== null ? pesos(couponTotal) : formatTyping(digits)} unit="MXN" hero />
            {!showOrder && capText && !capError && <p className="text-[length:var(--text-s)] text-ink-2">{capText}</p>}
            {!showOrder && capError && <p role="alert" className="text-bad-ink">{capError}</p>}
            {!showOrder && couponInfo && (
              <div className="flex flex-wrap items-center gap-2">
                <s className="text-ink-2">{formatTyping(digits)}</s>
                <Chip size="sm" tone="ok">{`Cupón ${couponInfo.issuer} −${couponInfo.pct} %`}</Chip>
              </div>
            )}
            {showOrder && (
              <>
                <p className="text-ink-2">{order.concept}</p>
                <div aria-live="polite">
                  {phase === "paid" ? <Chip tone="ok">{`Pagado ${pesos(order.amount_cents)}`}</Chip> : <Chip tone="warn">Pendiente</Chip>}
                </div>
              </>
            )}
          </Surface>
          {showOrder && order.qr_string ? (
            <div data-testid="qr-block" className="order-1 flex flex-col items-center gap-3 lg:contents">
              <div className="relative flex w-full flex-col items-center gap-2 rounded-lg border border-line bg-tint p-3 md:p-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
                {phase === "pending" && (
                  <p aria-hidden="true" className="flex items-center gap-2 font-display lg:hidden">{pesos(order.amount_cents)} <Chip size="sm" tone="warn">Pendiente</Chip></p>
                )}
                <div className="w-full max-w-[170px] md:max-w-[300px]">
                  <QrCubes value={order.qr_string} dim={phase === "paid"} />
                </div>
              </div>
              {phase === "pending" && (
                <div data-testid="qr-actions" className="grid w-full max-w-[420px] grid-cols-2 gap-2 lg:col-start-2 lg:row-start-2 lg:max-w-none">
                  {actions}
                </div>
              )}
            </div>
          ) : (
            keypad
          )}
        </div>
        <aside className={showOrder ? "flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-start-2" : "flex min-w-0 flex-col gap-6"}>
          {showOrder ? (
            <>
              {phase === "paid" && (
                <FadeIn className="fixed inset-0 z-20 bg-bg">
                  <div role="status" className="flex h-full flex-col items-center justify-center gap-8 p-6 text-center">
                    <CheckCircle size={96} weight="fill" aria-hidden="true" className="text-ok-ink" />
                    <p className="font-display text-[length:var(--text-hero)] text-ok-ink">Pagado</p>
                    <p className="font-display text-[length:var(--text-2xl)]">{pesos(order.amount_cents)}</p>
                    <Button className="w-full max-w-sm" onClick={reset}>
                      Cobrar otra orden
                    </Button>
                  </div>
                </FadeIn>
              )}
            </>
          ) : (
            <>
              <Surface className="flex flex-col gap-4">
                <label className="flex flex-col gap-2 text-ink-2">
                  Concepto
                  <input
                    className="min-h-14 rounded-lg border border-line bg-white px-4 text-ink"
                    maxLength={40}
                    value={concept}
                    placeholder="Orden de tacos"
                    onChange={(e) => setConcept(e.target.value)}
                  />
                </label>
                <label className="flex min-h-11 items-center justify-between gap-3 text-ink-2">
                  Aviso de voz
                  <input
                    type="checkbox"
                    role="switch"
                    aria-describedby="voice-hint"
                    className="peer sr-only"
                    checked={voiceOn}
                    onChange={(e) => { setVoiceOn(e.target.checked); writeVoiceEnabled(e.target.checked); }}
                  />
                  <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-accent peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2" />
                </label>
                <p id="voice-hint" className="-mt-2 text-[length:var(--text-s)] text-ink-2">Dice en voz alta cuánto recibiste cuando te pagan</p>
                <div className="flex flex-col gap-2">
                  <label className="flex flex-col gap-2 text-ink-2">
                    Cliente referido por (código)
                    <input
                      className="min-h-14 rounded-lg border border-line bg-white px-4 text-ink"
                      value={refCode}
                      maxLength={16}
                      autoCapitalize="characters"
                      placeholder="Código del aliado"
                      onChange={(e) => { setRefCode(e.target.value); setReferral(null); setRefError(null); }}
                    />
                  </label>
                  <p className="text-[length:var(--text-s)] text-ink-2">Te lo da tu cliente; viene de un negocio aliado</p>
                  <Button variant="secondary" size="sm" onClick={() => void applyCode()} disabled={refCode.trim() === ""}>Aplicar</Button>
                  {refError && <p role="alert">{refError}</p>}
                  <CouponScanner
                    businessId={active?.id ?? DEMO_BUSINESS_ID}
                    amountCents={amountCents}
                    newKey={() => (idempotencyKey.current = crypto.randomUUID())}
                    onApplied={(total, info) => { setReferral(null); setCouponTotal(total); setCouponInfo(info); }}
                  />
                  {referral && (
                    <div className="flex flex-col gap-1">
                      <p className="text-ink-2">{`Aliado: ${referral.giver_name}`}</p>
                      <p>{`Precio ${pesos(amountCents)}`}</p>
                      <p>{`Descuento del aliado −${pesos(estimateDiscount(amountCents, referral.discount_pct))}`}</p>
                      <p className="font-semibold">{`Total ${pesos(amountCents - estimateDiscount(amountCents, referral.discount_pct))}`}</p>
                    </div>
                  )}
                </div>
              </Surface>
              {notice && <p role="status" className="rounded-md bg-surface p-3 text-ink">{notice}</p>}
              {phase === "failed" && (
                <div role="alert" ref={(el) => el?.scrollIntoView?.({ block: "center" })} className="flex flex-col gap-3 text-ink">
                  <p>{order?.status === "expired" ? "Ese cobro ya venció. Crea uno nuevo." : "No pudimos crear el cobro. Tu cliente no ha pagado nada."}</p>
                  <Button variant="secondary" onClick={retry}>
                    <ArrowClockwise size={24} aria-hidden="true" />
                    Reintentar
                  </Button>
                </div>
              )}
              {(
                <div data-thumb-bar className="fixed inset-x-0 bottom-16 z-10 border-t border-hairline bg-surface p-3 shadow-bar md:static md:border-0 md:bg-transparent md:p-0 md:shadow-none">
                  {dup && (
                    <div role="alert" className="mb-3 flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
                      <p>{`Ya tienes un cobro de ${pesos(dup.amount_cents)} pendiente: ¿abrirlo o crear otro?`}</p>
                      <div className="flex gap-3">
                        <Button size="sm" onClick={() => { openWaiting(dup); setDup(null); }}>Abrir</Button>
                        <Button size="sm" variant="secondary" onClick={() => void charge(true)}>Crear otro</Button>
                      </div>
                    </div>
                  )}
                  <Button className="w-full" variant={dup ? "secondary" : "primary"} onClick={() => void charge()} disabled={amountCents <= 0 || phase === "creating" || !active}>
                    {phase === "creating" ? (
                      <>
                        <CircleNotch size={24} className="motion-pulse" aria-hidden="true" />
                        Creando tu cobro…
                      </>
                    ) : (
                      <>
                        <QrCode size={24} aria-hidden="true" />
                        Cobrar
                      </>
                    )}
                  </Button>
                  {amountCents <= 0 && phase !== "creating" && (
                    <p className="mt-2 text-center text-[length:var(--text-s)] text-ink-2">Escribe un importe para cobrar</p>
                  )}
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </>
  );
}

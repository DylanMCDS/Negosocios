import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { ArrowLeft, CheckCircle, Clock, QrCode, ShieldCheck } from "@phosphor-icons/react";
import { Button, Chip, DataBadge, PageHeader, Stat, Surface, SkeletonList } from "../../lib/ui";
import { FadeIn } from "../../lib/motion";
import { api, ApiError } from "../../lib/api";
import { formatPhone, normalizePhone } from "../../lib/phone";
import type { Business, PublicOrder, Payment } from "../../lib/types";

const POLL_MS = 2000;

// The QR opens /pagar/<orderId>; "#pagar/<orderId>" works inside the app shell.
function readOrderId(): string | null {
  const fromPath = window.location.pathname.match(/\/pagar\/([^/?#]+)/);
  if (fromPath) return decodeURIComponent(fromPath[1]);
  const fromHash = window.location.hash.match(/^#pagar\/([^/?#]+)/);
  return fromHash ? decodeURIComponent(fromHash[1]) : null;
}

const pesos = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const when = (iso: string) =>
  new Date(iso).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });

function QrCubes({ value }: { value: string }) {
  const { size, data } = useMemo(() => QRCode.create(value, { errorCorrectionLevel: "M" }).modules, [value]);
  const cells: Array<[number, number]> = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) cells.push([x, y]);
  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      role="img"
      aria-label="Código QR de cobro CoDi"
      className="aspect-square w-full max-w-[320px] fill-ink"
      shapeRendering="crispEdges"
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  );
}


const MSG_429 = "Ya se mandaron varias solicitudes a este número. Espera un rato o paga con el QR desde otro celular.";
const MSG_SENT = "Ya mandamos una solicitud a tu banco para este cobro. Ábrela y apruébala, o paga con el QR y rechaza esa solicitud.";
const MSG_503 = "Por ahora no se puede pedir el pago al celular. Paga con el QR desde otro celular o con tu app del banco.";
const MSG_OTHER = "No pudimos mandar la solicitud a tu banco. Revisa tu número o paga con el QR desde otro celular.";
const SENT_SECONDS = 360; // the server keeps a sent request live for 6 minutes; "already sent" replies carry the real seconds
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

type Step = "input" | "confirm" | "consent" | "waiting";

// Pay from the customer's own phone: the bank asks them to approve. The number only travels in the POST body, never in the URL.
function PhonePay({ orderId, amount, qr, onOff }: { orderId: string; amount: string; qr: string | null; onOff: (message: string) => void }) {
  const [step, setStep] = useState<Step>("input");
  const [text, setText] = useState("");
  const [phone, setPhone] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const last4 = phone.slice(-4);

  useEffect(() => {
    if (step !== "waiting") return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [step]);

  const reset = () => {
    setStep("input");
    setText("");
    setPhone("");
    setInvalid(false);
    setProblem(null);
    setInfo(null);
    setQrOpen(false);
  };
  const next = () => {
    const digits = normalizePhone(text);
    setInvalid(digits === null);
    if (digits) {
      setPhone(digits);
      setStep("confirm");
    }
  };
  const send = async () => {
    setSending(true);
    setProblem(null);
    try {
      const res = await api<{ sent?: boolean; already_sent?: boolean; seconds_left?: number }>(`/orders/${encodeURIComponent(orderId)}/push`, {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
      const at = Date.now();
      setDeadline(at + (res.already_sent && typeof res.seconds_left === "number" ? res.seconds_left : SENT_SECONDS) * 1000);
      setNow(at);
      setInfo(res.already_sent ? MSG_SENT : null);
      setStep("waiting");
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      if (status === 503) {
        onOff(MSG_503);
      } else if (status === 429) setProblem(MSG_429);
      else if (status === 409 && e instanceof ApiError && e.detail) setProblem(e.detail);
      else setProblem(MSG_OTHER);
      setQrOpen(true);
    } finally {
      setSending(false);
    }
  };

  const left = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <div className="flex flex-col gap-4">
      {step === "input" && (
        <div className="flex flex-col gap-2">
          <label htmlFor="celular" className="font-display">Tu celular</label>
          <input
            id="celular"
            inputMode="tel"
            autoComplete="tel"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-12 rounded-lg border border-line bg-surface px-4 text-[length:var(--text-l,1.25rem)]"
            aria-invalid={invalid}
          />
          {invalid && <p role="alert" className="text-ink-2">Escribe tu celular de 10 dígitos, por ejemplo 55 1234 5678.</p>}
          <Button onClick={next}>Continuar</Button>
        </div>
      )}
      {step === "confirm" && (
        <div className="flex flex-col gap-3">
          <p className="font-display text-[length:var(--text-l,1.25rem)]">¿Es {formatPhone(phone)}?</p>
          <div className="flex gap-2">
            <Button onClick={() => setStep("consent")}>Sí, es mío</Button>
            <Button variant="secondary" onClick={() => setStep("input")}>Cambiar</Button>
          </div>
        </div>
      )}
      {step === "consent" && (
        <div className="flex flex-col gap-3">
          <p>Te mandaremos a tu banco una solicitud de pago de {amount} al celular que termina en {last4}. Usamos tu número solo para este cobro.</p>
          <Button onClick={() => void send()} disabled={sending}>Pagar {amount}</Button>
          <Button variant="secondary" onClick={() => setStep("input")}>Cambiar</Button>
        </div>
      )}
      {step === "waiting" && (
        <div className="flex flex-col gap-3" aria-live="polite">
          {info && <p>{info}</p>}
          <p className="flex items-center gap-2">
            <Clock size={20} aria-hidden="true" />
            Abre tu app del banco y aprueba el pago de {amount}. Te quedan {clock(left)}.
          </p>
        </div>
      )}
      {problem && (
        <p role="alert" className="text-ink">
          {problem}
        </p>
      )}
      {step === "waiting" && !qrOpen && (
        <Button variant="secondary" onClick={() => setQrOpen(true)}>¿No te llegó? Paga con el QR desde otro celular</Button>
      )}
      {qrOpen && (
        <div className="flex flex-col items-center gap-4 border-t border-line pt-6">
          {step === "waiting" && (
            <>
              <p>Ya mandamos una solicitud al celular que termina en {last4}. Si pagas con este QR, rechaza esa solicitud en tu banco.</p>
            </>
          )}
          {qr && <QrCubes value={qr} />}
          {step === "waiting" && <Button variant="secondary" onClick={reset}>No es mi celular</Button>}
        </div>
      )}
    </div>
  );
}

function PagarScreen() {
  const orderId = readOrderId();
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [missing, setMissing] = useState(false);
  // Unknown or off → the QR stays the way to pay; only an explicit "on" from the server shows the phone form.
  const [pushOn, setPushOn] = useState(false);
  const [pushNote, setPushNote] = useState<string | null>(null);
  useEffect(() => {
    if (!orderId) return;
    let alive = true;
    api<{ push_enabled?: boolean }>("/health/limits")
      .then((r) => alive && setPushOn(r.push_enabled === true))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [orderId]);

  const status = order?.status;
  const [checking, setChecking] = useState(false);
  const load = async () => {
    if (!orderId) return;
    try {
      const res = await api<{ order: PublicOrder; business: Business }>(`/orders/${orderId}`);
      setOrder(res.order);
      setBusiness(res.business);
    } catch {
      if (!order) setMissing(true);
    }
  };
  const recheck = async () => {
    setChecking(true);
    await load();
    setChecking(false);
  };
  useEffect(() => {
    if (!orderId || status === "paid" || status === "expired" || status === "failed") return;
    void load();
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
    // order is read only to avoid flagging a transient poll error as "not found"
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, status]);

  // Receipt: the transaction id comes from the stored confirmation, never from the client.
  useEffect(() => {
    if (status !== "paid" || !orderId) return;
    let alive = true;
    api<{ order: PublicOrder; payment: Payment | null }>(`/payments/${orderId}/confirm`, { method: "POST" })
      .then((res) => alive && setPayment(res.payment))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [status, orderId]);

  if (!orderId) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-8 py-2">
        <PageHeader title="Escanea el QR del puesto para pagar" lead="Todavía no hay nada por pagar en esta mesa. Avisa al mesero o al dueño." />
        <Surface className="flex items-center gap-4">
          <QrCode size={32} aria-hidden="true" />
          <p className="text-ink-2">Cuando el negocio te muestre su QR, escanéalo con la cámara de tu celular.</p>
        </Surface>
      </div>
    );
  }
  if (missing) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-8 py-2">
        <PageHeader title="No encontramos este cobro" lead="Pide al comerciante que genere otro QR." />
      </div>
    );
  }
  if (!order || !business) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-8 py-2" aria-busy="true">
        <PageHeader title="Cargando cobro" />
        <SkeletonList rows={1} label="Cargando cobro" rowClassName="h-80" />
      </div>
    );
  }

  const shortRef = order.public_ref ? order.public_ref.slice(0, 6) : order.id.slice(-6).toUpperCase();
  const proof = `${business.name} · ${pesos(order.amount_cents)} · ${when(order.status === "paid" && order.paid_at ? order.paid_at : order.created_at)} · código ${shortRef}`;
  if (order.status === "expired" || order.status === "failed") {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-8 py-2">
        <PageHeader
          title={order.status === "expired" ? "Este cobro expiró" : "Este cobro no se pudo completar"}
          lead={`Este cobro ya venció y no se puede pagar. Pide otro cobro al negocio. Si ya aprobaste el pago en tu banco, enséñale este código al negocio: ${proof}. Si no aprobaste nada, no se te cobró nada.`}
        />
        <Surface className="flex flex-col gap-6">
          {order.demo_data && <DataBadge />}
          <Chip tone="warn">
            <Clock size={20} className="mr-2" aria-hidden="true" />
            Vencido
          </Chip>
          <div>
            <p className="text-[length:var(--text-s)] text-ink-2">Ibas a pagar a</p>
            <p className="font-display text-[length:var(--text-xl)] leading-tight">{business.name}</p>
          </div>
          <Stat label="Importe" value={pesos(order.amount_cents)} unit="MXN" hero />
          <p className="text-ink-2">{order.concept}</p>
          <p className="font-display text-[length:var(--text-l,1.25rem)]">Código <span className="tracking-wider">{shortRef}</span></p>
        </Surface>
      </div>
    );
  }

  if (order.status === "paid") {
    return (
      <FadeIn className="mx-auto flex max-w-xl flex-col gap-8 py-2">
        <PageHeader
          title="Comprobante de pago"
          lead={`Listo, tu pago llegó. ${proof}. No tienes que hacer nada más. Guarda esta pantalla. Si ves otra solicitud igual en tu banco, recházala. ¿Pagaste dos veces? Enséñale este código al negocio.`}
        />
        <Surface className="flex flex-col gap-6">
          {order.demo_data && <DataBadge />}
          <div>
            <p className="text-[length:var(--text-s)] text-ink-2">Pagaste a</p>
            <p className="font-display text-[length:var(--text-xl)] leading-tight">{business.name}</p>
          </div>
          <Stat label="Importe" value={pesos(order.amount_cents)} unit="MXN" hero />
          <p>{order.concept}</p>
          <p className="font-display text-[length:var(--text-l,1.25rem)]">Código <span className="tracking-wider">{shortRef}</span></p>
          {order.paid_at && <p className="text-ink-2">{when(order.paid_at)}</p>}
          {payment && (
            <p className="text-[length:var(--text-s)] text-ink-2">
              Folio <span className="font-display text-ink">{payment.transaction_id}</span>
            </p>
          )}
          <Chip tone="ok">
            <CheckCircle size={20} className="mr-2" aria-hidden="true" />
            Pagado
          </Chip>
        </Surface>
      </FadeIn>
    );
  }

  return (
    <div className={`mx-auto flex flex-col gap-8 py-2 ${pushOn ? "max-w-xl" : "max-w-4xl"}`}>
      <PageHeader title="Confirma tu pago" lead={pushOn ? "Revisa a quién pagas y cuánto. Tu banco te pedirá aprobar el pago." : "Revisa a quién pagas y cuánto. Escanea el QR con tu app bancaria."} />
      <div className={pushOn ? "grid gap-6" : "grid gap-6 md:grid-cols-2"}>
        <Surface className="flex flex-col gap-6">
          {order.demo_data && <DataBadge />}
          <div>
            <p className="text-[length:var(--text-s)] text-ink-2">Pagas a</p>
            <p className="font-display text-[length:var(--text-xl)] leading-tight">{business.name}</p>
            <p className="text-ink-2">{business.zone}</p>
          </div>
          <Stat label="Importe" value={pesos(order.amount_cents)} unit="MXN" hero />
          <p>{order.concept}</p>
          <p className="text-[length:var(--text-s)] text-ink-2">
            En tu banco puede salir otro nombre, no el de {business.name}. Es normal. Revisa solo que el importe sea {pesos(order.amount_cents)}.
          </p>
          <Chip tone="ok">
            <ShieldCheck size={20} className="mr-2" aria-hidden="true" />
            Sin comisión con CoDi
          </Chip>
          {pushOn && <PhonePay orderId={orderId} amount={pesos(order.amount_cents)} qr={order.qr_string} onOff={(message) => { setPushOn(false); setPushNote(message); }} />}
          <div className="flex flex-col gap-2">
            <Button variant={pushOn ? "secondary" : undefined} onClick={() => void recheck()} disabled={checking}>
              Ya pagué: revisar
            </Button>
            <p className="flex items-center gap-2 text-ink-2" aria-live="polite">
              <Clock size={20} aria-hidden="true" />
              Esperando tu pago…
            </p>
          </div>
        </Surface>
        {!pushOn && order.qr_string && (
          <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-line bg-tint p-6">
            {pushNote && <p role="alert">{pushNote}</p>}
            <QrCubes value={order.qr_string} />
          </div>
        )}
      </div>
    </div>
  );
}

// From the direct link "/pagar/<id>" the app menu only sets the hash, and the shell would read the path again and stay here.
// So a menu choice moves the origin into the app ("/#<view>"). Module level on purpose: the shell swaps this screen out first.
const onDirectPath = () => /^\/pagar(\/|$)/.test(window.location.pathname);
if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    const view = window.location.hash.slice(1).split("/")[0];
    if (onDirectPath() && view && view !== "pagar") window.history.replaceState(null, "", `/#${view}`);
  });
}

// Inside the app ("#pagar/<id>") the owner gets a way out; a customer on the direct link does not see Volver.
export default function Pagar() {
  const inApp = !onDirectPath();
  return (
    <>
      {inApp && (
        <div className="mx-auto max-w-xl pt-2">
          <Button variant="secondary" size="sm" onClick={() => { window.location.hash = "cobrar"; }}>
            <ArrowLeft size={24} aria-hidden="true" />
            Volver
          </Button>
        </div>
      )}
      <PagarScreen />
    </>
  );
}

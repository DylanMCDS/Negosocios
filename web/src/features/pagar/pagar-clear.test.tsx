import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Pagar from "./index";

const order = (over: Record<string, unknown> = {}) => ({
  id: "abc1234567", business_id: "rosa", amount_cents: 10000, concept: "Orden de tacos", currency: "MXN",
  status: "pending", idempotency_key: "k", codi_qr_id: "qr-1", qr_string: "000201CODI-DEMO",
  created_at: "2026-11-26T18:00:00Z", expires_at: "2026-11-26T18:10:00Z", paid_at: null,
  reconciliation_required: false, reconciliation_reason: null, demo_data: false, ...over,
});
const business = { id: "rosa", name: "Tacos de Doña Rosa", category: "Comida", zone: "Tianguis", temporary_location: null, location_expires_at: null, demo_data: false };
const account = { business_id: "rosa", bank: "Banamex", last4: "7771", mode: "simulated", simulated: true, label: "cuenta simulada" };
const payment = { id: "p1", order_id: "abc1234567", codi_qr_id: "qr-1", transaction_id: "TX-998877", webhook_id: "w1", amount_cents: 10000, currency: "MXN", paid_at: "2026-11-26T18:01:00Z", demo_data: false };
const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const text = () => document.body.textContent ?? "";

function serve(o: Record<string, unknown>) {
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    if (url.includes("/payout-account")) return json(account);
    if (url.includes("/coupons/")) return json({ token: "t", status: "valid", discount_pct: 10, issuer: { name: "Pan de Ana" }, redeem_at: { id: "rosa" } });
    return init?.method === "POST" ? json({ order: order(o), payment }) : json({ order: order(o), business });
  }));
}

beforeEach(() => {
  window.history.pushState({}, "", "/pagar/abc1234567");
  window.localStorage.setItem("negosocios.coupons", JSON.stringify(["t"]));
});
afterEach(() => { vi.unstubAllGlobals(); window.localStorage.clear(); });

describe("Pagar: pantalla clara (HACK-085)", () => {
  it("pagar_no_muestra_cuenta_simulada_ni_cupon", async () => {
    serve({});
    render(<Pagar />);
    expect(await screen.findByText("Tacos de Doña Rosa")).toBeTruthy();
    expect(text()).not.toMatch(/Recibe:|cuenta simulada|Banamex|Cupón aplicado|ningún cargo|NFC/);
  });

  it("pagar_muestra_pagas_a_y_aviso_de_beneficiario", async () => {
    serve({});
    render(<Pagar />);
    expect(await screen.findByText("Pagas a")).toBeTruthy();
    expect(screen.getByText("Tacos de Doña Rosa")).toBeTruthy();
    expect(screen.getByText("En tu banco puede salir otro nombre, no el de Tacos de Doña Rosa. Es normal. Revisa solo que el importe sea $100.00.")).toBeTruthy();
  });

  it("vencido_muestra_importe_negocio_hora_y_codigo", async () => {
    serve({ status: "expired" });
    render(<Pagar />);
    expect(await screen.findByText("Este cobro expiró")).toBeTruthy();
    expect(text()).toContain("Este cobro ya venció y no se puede pagar. Pide otro cobro al negocio. Si ya aprobaste el pago en tu banco, enséñale este código al negocio:");
    expect(text()).toMatch(/Tacos de Doña Rosa · \$100\.00 · .+ · código 234567/);
    expect(text()).toContain("Si no aprobaste nada, no se te cobró nada.");
    expect(text()).not.toMatch(/ningún cargo/);
  });

  it("pagado_muestra_codigo_y_hora", async () => {
    serve({ status: "paid", paid_at: "2026-11-26T18:01:00Z" });
    render(<Pagar />);
    expect(await screen.findByText("Comprobante de pago")).toBeTruthy();
    expect(await screen.findByText(/Folio/)).toBeTruthy();
    expect(text()).toMatch(/Listo, tu pago llegó\. Tacos de Doña Rosa · \$100\.00 · .+ · código 234567\./);
    expect(text()).toContain("No tienes que hacer nada más. Guarda esta pantalla. Si ves otra solicitud igual en tu banco, recházala. ¿Pagaste dos veces? Enséñale este código al negocio.");
  });

  it("pagar_mesa_vacia_avisa_al_mesero", async () => {
    vi.stubGlobal("fetch", vi.fn(() => json({ detail: "x" }, 404)));
    window.history.pushState({}, "", "/pagar/");
    render(<Pagar />);
    expect(await screen.findByText("Todavía no hay nada por pagar en esta mesa. Avisa al mesero o al dueño.")).toBeTruthy();
  });
});

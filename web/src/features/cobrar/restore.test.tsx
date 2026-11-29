import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cobrar from "./index";

const mk = (over: Record<string, unknown> = {}) => ({
  id: "1234567", business_id: "rosa", amount_cents: 10000, concept: "Cobro", currency: "MXN", status: "pending", idempotency_key: "k",
  codi_qr_id: "qr-1", qr_string: "000201CODI", created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 3600_000).toISOString(),
  paid_at: null, reconciliation_required: false, reconciliation_reason: null, demo_data: false, ...over,
});
const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
let served: Record<string, unknown>;

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  served = { "1234567": mk() };
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    if (url === "/api/orders" && init?.method === "POST") return json(served["1234567"], 201);
    const m = /\/orders\/(\w+)$/.exec(url);
    if (m) return served[m[1]] ? json({ order: served[m[1]] }) : json({ detail: "no" }, 404);
    return json({});
  }));
});
afterEach(() => vi.unstubAllGlobals());

async function chargeOneHundred() {
  for (const d of ["1", "0", "0"]) fireEvent.click(screen.getByRole("button", { name: d }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i }));
  });
}

describe("Cobrar: el QR sobrevive a recargar", () => {
  it("reload_on_qr_route_restores_same_order", async () => {
    const first = render(<Cobrar />);
    await chargeOneHundred();
    expect(window.location.hash).toBe("#cobrar/qr/1234567");
    first.unmount();
    window.location.hash = "#cobrar/qr/1234567";
    render(<Cobrar />);
    expect(await screen.findByRole("img", { name: "Código QR de cobro CoDi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Abrir página de pago" })).toHaveAttribute("href", "#pagar/1234567");
  });

  it("expired_order_on_qr_route_explains_and_returns_to_keypad", async () => {
    served["1234567"] = mk({ expires_at: new Date(Date.now() - 3600_000).toISOString() });
    window.location.hash = "#cobrar/qr/1234567";
    render(<Cobrar />);
    expect(await screen.findByText(/ese cobro ya venció/i)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Teclado numérico" })).toBeInTheDocument();
    expect(window.location.hash).toBe("#cobrar");
  });

  it("missing_or_paid_order_on_qr_route_does_not_break", async () => {
    window.location.hash = "#cobrar/qr/9999999";
    const { unmount } = render(<Cobrar />);
    expect(await screen.findByText(/no encontramos ese cobro/i)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Teclado numérico" })).toBeInTheDocument();
    unmount();
    served["1234567"] = mk({ status: "paid", paid_at: new Date().toISOString() });
    window.location.hash = "#cobrar/qr/1234567";
    render(<Cobrar />);
    expect(await screen.findByText(/ese cobro ya se pagó/i)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Teclado numérico" })).toBeInTheDocument();
  });
});

describe("Cobrar: acciones del QR", () => {
  it("new_order_shows_pending_chips_immediately", async () => {
    render(<Cobrar />);
    await chargeOneHundred();
    await userEvent.click(screen.getByRole("button", { name: "Nuevo cobro" }));
    expect(screen.getByText(/Tienes 1 cobro pendiente/i)).toBeInTheDocument();
  });

  it("new_order_after_reopening_a_waiting_chip_keeps_it_listed", async () => {
    localStorage.setItem("negosocios.cobrar.pending", JSON.stringify(["1234567"]));
    render(<Cobrar />);
    await userEvent.click(await screen.findByRole("button", { name: /Cobro/ }));
    await userEvent.click(screen.getByRole("button", { name: "Nuevo cobro" }));
    expect(screen.getByText(/Tienes 1 cobro pendiente/i)).toBeInTheDocument();
  });

  it("qr_actions_are_visible_without_scrolling_on_mobile", async () => {
    render(<Cobrar />);
    await chargeOneHundred();
    const block = screen.getByTestId("qr-block");
    const actions = screen.getByTestId("qr-actions");
    // Same block as the QR, so on a phone they share the first screen.
    expect(block).toContainElement(screen.getByRole("img", { name: "Código QR de cobro CoDi" }));
    expect(block).toContainElement(actions);
    for (const name of ["Abrir página de pago", "Enviar al celular del cliente", "Dividir este cobro", "Nuevo cobro"]) {
      const el = screen.getByRole(name === "Abrir página de pago" ? "link" : "button", { name });
      expect(actions).toContainElement(el);
      expect(el.className).toMatch(/min-h-11|min-h-12|min-h-14/);
    }
  });

  it("push_to_phone_accessible_name_starts_with_visible_text", async () => {
    render(<Cobrar />);
    await chargeOneHundred();
    const btn = screen.getByTestId("qr-actions").querySelector("button[data-push]") as HTMLElement;
    expect(btn).not.toBeNull();
    expect(btn.hasAttribute("aria-label")).toBe(false);
    expect(screen.getByRole("button", { name: (btn.textContent ?? "").trim() })).toBe(btn);
  });
});

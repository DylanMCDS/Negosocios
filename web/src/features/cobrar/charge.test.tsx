import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cobrar from "./index";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const order = (cents = 5000, over: Record<string, unknown> = {}) => ({
  id: "1234567", business_id: "rosa", amount_cents: cents, concept: "Cobro", currency: "MXN", status: "pending",
  idempotency_key: "k", codi_qr_id: "qr-1", qr_string: "000201CODI", created_at: new Date().toISOString(),
  expires_at: new Date(Date.now() + 600_000).toISOString(), paid_at: null, reconciliation_required: false,
  reconciliation_reason: null, demo_data: false, ...over,
});

let fetchMock: ReturnType<typeof vi.fn>;
const posts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === "POST");
beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const press = (...keys: string[]) => keys.forEach((k) => fireEvent.click(screen.getByRole("button", { name: k })));
const cobrarBtn = () => screen.getByRole("button", { name: /^cobrar$|creando tu cobro/i });
const charged = async () => {
  fetchMock.mockImplementation((_u: string, init?: RequestInit) => (init?.method === "POST" ? json(order(), 201) : json({ order: order() })));
  render(<Cobrar />);
  press("5", "0");
  await act(async () => {
    fireEvent.click(cobrarBtn());
  });
};

describe("Cobrar: nuevo cobro y menú", () => {
  it("new_charge_button_returns_to_keypad", async () => {
    await charged();
    fireEvent.click(screen.getByRole("button", { name: /nuevo cobro/i }));
    expect(screen.getByRole("group", { name: /teclado/i })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /código qr/i })).toBeNull();
  });

  it("cobrar_menu_item_returns_to_keypad_when_qr_open", async () => {
    await charged();
    expect(window.location.hash).toMatch(/^#cobrar\/qr\/\w+$/);
    await act(async () => {
      window.location.hash = "cobrar"; // what the menu does when Cobrar is tapped
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.getByRole("group", { name: /teclado/i })).toBeInTheDocument();
  });
});

describe("Cobrar: el botón da retroalimentación", () => {
  it("disabled_cobrar_explains_why", () => {
    fetchMock.mockImplementation(() => json({}));
    render(<Cobrar />);
    expect(screen.getByRole("button", { name: /^cobrar$/i })).toBeDisabled();
    expect(screen.getByText("Escribe un importe para cobrar")).toBeInTheDocument();
    press("5");
    expect(screen.queryByText("Escribe un importe para cobrar")).toBeNull();
  });

  it("cobrar_button_disables_and_shows_creating_text", async () => {
    fetchMock.mockImplementation((_u: string, init?: RequestInit) => (init?.method === "POST" ? new Promise(() => undefined) : json({})));
    render(<Cobrar />);
    press("5");
    await act(async () => {
      fireEvent.click(cobrarBtn());
    });
    const busy = screen.getByRole("button", { name: /creando tu cobro/i });
    expect(busy).toBeDisabled();
  });

  it("double_tap_creates_single_order", async () => {
    fetchMock.mockImplementation((_u: string, init?: RequestInit) => (init?.method === "POST" ? new Promise(() => undefined) : json({})));
    render(<Cobrar />);
    press("5");
    const btn = cobrarBtn();
    await act(async () => {
      fireEvent.click(btn);
      fireEvent.click(btn);
    });
    expect(posts()).toHaveLength(1);
  });

  it("failure_reenables_button_and_keeps_amount", async () => {
    fetchMock.mockImplementation((_u: string, init?: RequestInit) => (init?.method === "POST" ? json({ detail: "x" }, 500) : json({})));
    render(<Cobrar />);
    press("5", "0");
    await act(async () => {
      fireEvent.click(cobrarBtn());
    });
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/no pudimos crear el cobro/i));
    expect(screen.getByRole("button", { name: /^cobrar$/i })).toBeEnabled();
    expect(screen.getByText("Importe").parentElement!.textContent).toContain("$50.00");
  });
});

describe("Cobrar: cobros parecidos", () => {
  it("similar_recent_pending_order_asks_before_creating_another", async () => {
    localStorage.setItem("negosocios.cobrar.pending", JSON.stringify(["1234567"]));
    fetchMock.mockImplementation((_u: string, init?: RequestInit) => (init?.method === "POST" ? json(order(), 201) : json({ order: order() })));
    render(<Cobrar />);
    await screen.findByText(/Tienes 1 cobro pendiente/i);
    press("5", "0");
    await act(async () => {
      fireEvent.click(cobrarBtn());
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Ya tienes un cobro de $50.00 pendiente: ¿abrirlo o crear otro?");
    expect(posts()).toHaveLength(0);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /crear otro/i }));
    });
    expect(posts()).toHaveLength(1);
  });
});

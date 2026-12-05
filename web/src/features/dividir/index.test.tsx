import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Dividir from "./index";

const ref = "public-order-ref";
const ownerKey = "negosocios.cobrar.pending.owners";
const order = { id: ref, public_ref: ref, business_id: "rosa", amount_cents: 10000, concept: "Tacos compartidos", status: "pending", expires_at: null, demo_data: true };
const business = { name: "Tacos de Doña Rosa", demo_data: true };
const json = (value: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(value), { status }));
let requests: string[];
let divided: boolean;

beforeEach(() => {
  localStorage.clear();
  requests = [];
  divided = false;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    requests.push(`${init?.method ?? "GET"} ${url}`);
    if (url === `/api/orders/${ref}`) return json({ order, business });
    if (url.startsWith("/api/closing/today")) return json({ pending: [order] });
    if (url === "/api/orders/42/split" && init?.method === "POST") {
      expect(JSON.parse(init.body as string)).toEqual({ parts: 2 });
      divided = true;
      return json({ order_id: "42", parts: [1, 2].map(idx => ({ idx, amount_cents: 5000, status: "pending", qr_string: `QR${idx}` })), total_cents: 10000, paid_cents: 0, missing: [1, 2] });
    }
    return json({ detail: "No encontrado" }, 404);
  });
});
afterEach(() => { localStorage.clear(); vi.unstubAllGlobals(); });

it("dividir carga una orden por public_ref y divide con el ID interno", async () => {
  localStorage.setItem(ownerKey, JSON.stringify({ [ref]: { id: "42", idempotency_key: "creator-key" } }));
  window.location.hash = "#dividir/42";
  render(<Dividir />);
  expect(await screen.findByText("¿En cuántas partes?")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /crear cobros/i }));
  expect(await screen.findByText(/faltan 2 de 2/i)).toBeInTheDocument();
  expect(divided).toBe(true);
  expect(requests).toContain(`GET /api/orders/${ref}`);
  expect(requests).toContain("POST /api/orders/42/split");
  expect(requests).not.toContain("GET /api/orders/42");
});

it("sin ID interno muestra estado claro y no se queda cargando", async () => {
  window.location.hash = `#dividir/${ref}`;
  render(<Dividir />);
  expect(await screen.findByRole("alert")).toHaveTextContent(/abre este cobro en el dispositivo donde lo creaste/i);
  expect(screen.queryByText("Cargando cobro")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /crear cobros/i })).not.toBeInTheDocument();
  expect(divided).toBe(false);
  expect(requests.some(url => url.endsWith("/split"))).toBe(false);
});

it("no ofrece dividir cobros públicos sin los datos locales del creador", async () => {
  window.location.hash = "#dividir";
  render(<Dividir />);
  expect(await screen.findByText(/no tienes cobros pendientes/i)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Dividir" })).not.toBeInTheDocument();
});

it("permite entrar por public_ref al creador y conserva el ID interno", async () => {
  localStorage.setItem(ownerKey, JSON.stringify({ [ref]: { id: "42", idempotency_key: "creator-key" } }));
  window.location.hash = `#dividir/${ref}`;
  render(<Dividir />);
  expect(await screen.findByText("¿En cuántas partes?")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /crear cobros/i }));
  expect(await screen.findByText(/faltan 2 de 2/i)).toBeInTheDocument();
  expect(divided).toBe(true);
  expect(requests).toContain("POST /api/orders/42/split");
  expect(requests.some(url => url.includes(`${ref}/split`))).toBe(false);
});

it("un error al cargar termina la espera con una salida a Cobrar", async () => {
  window.location.hash = "#dividir/42";
  render(<Dividir />);
  expect(await screen.findByRole("alert")).toHaveTextContent(/no pudimos cargar el cobro/i);
  expect(screen.queryByText("Cargando cobro")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ir a Cobrar" })).toHaveAttribute("href", "#cobrar");
});

it("el listado del creador abre el ID interno y carga la referencia pública", async () => {
  localStorage.setItem(ownerKey, JSON.stringify({ [ref]: { id: "42", idempotency_key: "creator-key" } }));
  window.location.hash = "#dividir";
  render(<Dividir />);
  fireEvent.click(await screen.findByRole("button", { name: "Dividir" }));
  expect(await screen.findByText("¿En cuántas partes?")).toBeInTheDocument();
  expect(window.location.hash).toBe("#dividir/42");
  expect(requests).toContain(`GET /api/orders/${ref}`);
});

it("datos locales corruptos no ofrecen dividir ni dejan la pantalla cargando", async () => {
  localStorage.setItem(ownerKey, "null");
  window.location.hash = `#dividir/${ref}`;
  render(<Dividir />);
  expect(await screen.findByRole("alert")).toHaveTextContent(/dispositivo donde lo creaste/i);
  expect(screen.queryByText("Cargando cobro")).not.toBeInTheDocument();
  expect(divided).toBe(false);
});

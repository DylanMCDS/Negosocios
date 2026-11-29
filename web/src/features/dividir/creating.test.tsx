import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Dividir from "./index";

const order = {
  id: "1234567", business_id: "rosa", amount_cents: 10001, concept: "Cena", currency: "MXN", status: "pending", idempotency_key: "k",
  codi_qr_id: "qr-0", qr_string: "000201FULL", created_at: "2026-11-27T18:00:00Z", expires_at: new Date(Date.now() + 3600_000).toISOString(),
  paid_at: null, reconciliation_required: false, reconciliation_reason: null, demo_data: false,
};
const business = { id: "rosa", name: "Rosa", category: "Tacos", zone: "T", temporary_location: null, location_expires_at: null, demo_data: false };
const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
let posts: number;
let release: () => void;

beforeEach(() => {
  posts = 0;
  window.location.hash = "#dividir/1234567";
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    if (url === "/api/orders/1234567/split" && init?.method === "POST") {
      posts += 1;
      return new Promise((res) => { release = () => res(new Response(JSON.stringify({ detail: "x" }), { status: 500 })); });
    }
    if (url === "/api/orders/1234567/split") return json({ detail: "no" }, 404);
    if (url === "/api/orders/1234567") return json({ order, business });
    return json({}, 404);
  }));
});
afterEach(() => vi.unstubAllGlobals());

it("dividir_shows_creating_status_and_blocks_second_tap", async () => {
  render(<Dividir />);
  const btn = await screen.findByRole("button", { name: "Crear cobros" });
  fireEvent.click(btn);
  fireEvent.click(btn);
  const busy = await screen.findByRole("button", { name: /Creando tus cobros…/ });
  expect(busy).toBeDisabled();
  expect(busy).toHaveTextContent(/2/);
  expect(posts).toBe(1);
  await act(async () => { release(); });
  expect(await screen.findByRole("button", { name: "Crear cobros" })).toBeEnabled();
});

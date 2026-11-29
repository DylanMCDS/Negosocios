import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Dividir from "./index";

const order = (cents: number) => ({
  id: "1234567", business_id: "rosa", amount_cents: cents, concept: "Cena de tacos", currency: "MXN", status: "pending",
  idempotency_key: "k", codi_qr_id: "qr-0", qr_string: "000201FULL", created_at: "2026-11-27T18:00:00Z",
  expires_at: "2026-11-27T18:10:00Z", paid_at: null, reconciliation_required: false, reconciliation_reason: null, demo_data: false,
});
const business = { id: "rosa", name: "Tacos de Doña Rosa", category: "Tacos", zone: "Tianguis", temporary_location: null, location_expires_at: null, demo_data: false };
const part = (idx: number, cents: number, paid: boolean) => ({
  idx, amount_cents: cents, status: paid ? "paid" : "pending", paid_at: paid ? "2026-11-27T18:02:00Z" : null,
  codi_qr_id: `qr-${idx}`, qr_string: `000201PART${idx}`,
});
const split = (paid: number[] = []) => {
  const parts = [part(1, 3335, paid.includes(1)), part(2, 3333, paid.includes(2)), part(3, 3333, paid.includes(3))];
  return {
    order_id: "1234567", currency: "MXN", parts, total_cents: 10001,
    paid_cents: parts.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount_cents, 0),
    missing: parts.filter((p) => p.status !== "paid").map((p) => p.idx),
  };
};
const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

let current: ReturnType<typeof split> | null;
let total: number;
let pushStatus: number;
let calls: Array<{ url: string; method: string; body?: string }>;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  current = split();
  total = 10001;
  pushStatus = 200;
  calls = [];
  window.location.hash = "#dividir/1234567";
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    calls.push({ url, method, body: init?.body as string | undefined });
    if (url.endsWith("/push")) return json(pushStatus === 200 ? { sent: true, phone_last4: "5678" } : { detail: "x" }, pushStatus);
    if (url === "/api/orders/1234567/split") return current ? json(current) : json({ detail: "no" }, 404);
    if (url === "/api/orders/1234567") return json({ order: order(total), business });
    return json({}, 404);
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});


import { unnamedControls } from "../../lib/ui/accessibleNames";
const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

describe("Dividir: nombres accesibles", () => {
  it("dividir_parts_controls_have_names", async () => {
    render(<Dividir />);
    await screen.findByText("Parte 1 de 3");
    expect(unnamedControls()).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: /pedir por celular/i }));
    expect(unnamedControls()).toEqual([]);
    current = split([1]);
    await tick(3500);
    await screen.findByText("Parte 1 pagada");
    expect(unnamedControls()).toEqual([]);
  });
});

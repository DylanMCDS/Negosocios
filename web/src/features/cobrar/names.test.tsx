import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Cobrar from "./index";
import { unnamedControls } from "../../lib/ui/accessibleNames";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const biz = { id: "rosa", name: "Puesto de ejemplo", category: "Café", zone: "Centro", temporary_location: null, location_expires_at: null, demo_data: false };
const order = {
  id: "1234567", business_id: "rosa", amount_cents: 10000, concept: "Café", currency: "MXN", status: "pending",
  idempotency_key: "k", codi_qr_id: "qr-1", qr_string: "000201CODI", created_at: "2026-11-26T18:00:00Z",
  expires_at: "2026-11-26T18:10:00Z", paid_at: null, reconciliation_required: false, reconciliation_reason: null, demo_data: false,
};
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn((_u: string, init?: RequestInit) => init?.method === "POST" ? json(order, 201) : json({ order, business: biz })));
});
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); });

it("cobrar_open_qr_controls_have_names", async () => {
  render(<Cobrar />);
  expect(unnamedControls()).toEqual([]);
  for (const d of ["1", "0", "0"]) fireEvent.click(screen.getByRole("button", { name: d }));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i })); });
  expect(await screen.findByRole("img", { name: /Código QR de cobro/ })).toBeInTheDocument();
  expect(unnamedControls()).toEqual([]);
  expect(document.querySelectorAll("[tabindex]:not([tabindex='0']):not([tabindex='-1'])")).toHaveLength(0);
});

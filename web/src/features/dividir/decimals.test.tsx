import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Dividir from "./index";

const order = {
  id: "1234567", business_id: "rosa", amount_cents: 100, concept: "Café", currency: "MXN", status: "pending", idempotency_key: "k",
  codi_qr_id: "qr-0", qr_string: "000201FULL", created_at: "2026-11-27T18:00:00Z", expires_at: new Date(Date.now() + 3600_000).toISOString(),
  paid_at: null, reconciliation_required: false, reconciliation_reason: null, demo_data: false,
};
const business = { id: "rosa", name: "Tacos", category: "Tacos", zone: "Tianguis", temporary_location: null, location_expires_at: null, demo_data: false };
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn((url: string) => (url === "/api/orders/1234567" ? json({ order, business }) : json({ detail: "x" }, 404))));
});
afterEach(() => vi.unstubAllGlobals());

it("dividir_amounts_always_show_two_decimals", async () => {
  window.location.hash = "#dividir/1234567";
  render(<Dividir />);
  await screen.findByText(/en cuántas partes/i);
  expect(screen.getAllByText("$0.50")).toHaveLength(2);
  expect(screen.getByText(/Café · \$1\.00$/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /montos distintos/i }));
  await userEvent.type(screen.getAllByLabelText(/importe de la parte/i)[0], "0.4");
  expect(screen.getByText(/faltan \$0\.60/i)).toBeInTheDocument();
});

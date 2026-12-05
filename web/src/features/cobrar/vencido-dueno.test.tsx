import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cobrar from "./index";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const owned = (over: Record<string, unknown> = {}) => ({
  id: "ord-internal-1", public_ref: "1234567", business_id: "rosa", amount_cents: 5000, concept: "Cobro",
  currency: "MXN", status: "pending", idempotency_key: "k", codi_qr_id: "qr-1", qr_string: "000201CODI",
  created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 600_000).toISOString(), paid_at: null,
  reconciliation_required: false, reconciliation_reason: null, demo_data: false, ...over,
});

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("Cobrar: dueño ve el cobro vencido", () => {
  it("cobrar_dueno_muestra_vencido", async () => {
    fetchMock.mockImplementation((_u: string, init?: RequestInit) =>
      init?.method === "POST" ? json(owned(), 201) : json({ order: owned({ status: "expired" }) }),
    );
    render(<Cobrar />);
    ["5", "0"].forEach((k) => fireEvent.click(screen.getByRole("button", { name: k })));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i }));
    });
    expect(await screen.findByText("Ese cobro ya venció. Crea uno nuevo.", {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.queryByText("Pendiente")).toBeNull();
  });
});

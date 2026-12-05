import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cobrar from "./index";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const order = (over: Record<string, unknown> = {}) => ({
  id: "1234567", business_id: "rosa", amount_cents: 5000, concept: "Cobro", currency: "MXN", status: "pending",
  idempotency_key: "k", codi_qr_id: "qr-1", qr_string: "000201CODI", created_at: new Date().toISOString(),
  expires_at: new Date(Date.now() + 600_000).toISOString(), paid_at: null, reconciliation_required: false,
  reconciliation_reason: null, demo_data: false, ...over,
});

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const press = (...keys: string[]) => keys.forEach((k) => fireEvent.click(screen.getByRole("button", { name: k })));
const start = async () => {
  render(<Cobrar />);
  press("5", "0");
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i }));
  });
};

describe("Cobrar: texto de la fase failed", () => {
  it("cobro_vencido_dice_que_vencio", async () => {
    fetchMock.mockImplementation((_u: string, init?: RequestInit) =>
      init?.method === "POST" ? json(order(), 201) : json({ order: order({ status: "expired" }) }),
    );
    await start();
    expect(await screen.findByText("Ese cobro ya venció. Crea uno nuevo.", {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.queryByText(/No pudimos crear el cobro/)).toBeNull();
  });

  it("fallo_al_crear_conserva_texto_actual", async () => {
    fetchMock.mockImplementation(() => json({ error: "boom" }, 500));
    await start();
    expect(await screen.findByText("No pudimos crear el cobro. Tu cliente no ha pagado nada.")).toBeInTheDocument();
    expect(screen.queryByText("Ese cobro ya venció. Crea uno nuevo.")).toBeNull();
  });
});

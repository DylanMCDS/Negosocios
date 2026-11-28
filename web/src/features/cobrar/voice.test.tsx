import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cobrar from "./index";
import { receivedPhrase } from "./voice";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const paid = {
  id: "1234567", business_id: "rosa", amount_cents: 10000, concept: "Cobro", currency: "MXN", status: "paid",
  idempotency_key: "k", codi_qr_id: "qr-1", qr_string: "000201CODI", created_at: "2026-11-28T18:00:00Z",
  expires_at: "2099-11-28T18:10:00Z", paid_at: "2026-11-28T18:01:00Z", reconciliation_required: false,
  reconciliation_reason: null, demo_data: false,
};

const speak = vi.fn();
class Utterance {
  text: string;
  lang = "";
  voice: unknown = null;
  constructor(text: string) { this.text = text; }
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  speak.mockClear();
  vi.stubGlobal("fetch", vi.fn((_u: string, init?: RequestInit) => (init?.method === "POST" ? json(paid, 201) : json({ order: paid }))));
  vi.stubGlobal("SpeechSynthesisUtterance", Utterance);
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak, getVoices: () => [] } });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window, "speechSynthesis");
});

async function chargeOneHundred() {
  for (const d of ["1", "0", "0"]) fireEvent.click(screen.getByRole("button", { name: d }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i }));
  });
}

describe("Cobrar: aviso de voz", () => {
  it("paid_order_speaks_received_amount_once", async () => {
    const { rerender } = render(<Cobrar />);
    await chargeOneHundred();
    expect(speak).toHaveBeenCalledTimes(1);
    expect((speak.mock.calls[0][0] as Utterance).text).toBe("Recibiste 100 pesos");
    rerender(<Cobrar />);
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it("voice_toggle_mutes_and_persists", async () => {
    const first = render(<Cobrar />);
    const toggle = screen.getByRole("switch", { name: "Aviso de voz" });
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(screen.getByRole("switch", { name: "Aviso de voz" })).not.toBeChecked();
    first.unmount();
    render(<Cobrar />);
    expect(screen.getByRole("switch", { name: "Aviso de voz" })).not.toBeChecked();
    await chargeOneHundred();
    expect(screen.getByText("Pagado")).toBeInTheDocument();
    expect(speak).not.toHaveBeenCalled();
  });

  it("missing_speech_synthesis_does_not_break_paid_screen", async () => {
    Reflect.deleteProperty(window, "speechSynthesis");
    render(<Cobrar />);
    await chargeOneHundred();
    expect(screen.getByText("Pagado")).toBeInTheDocument();
  });

  it("amount_is_spoken_in_pesos_and_centavos", () => {
    expect(receivedPhrase(10000)).toBe("Recibiste 100 pesos");
    expect(receivedPhrase(3550)).toBe("Recibiste 35 pesos con 50 centavos");
    expect(receivedPhrase(100)).toBe("Recibiste 1 peso");
    expect(receivedPhrase(5)).toBe("Recibiste 0 pesos con 5 centavos");
  });
});

import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Cobrar from "./index";

const order = {
  id: "1234567", business_id: "rosa", amount_cents: 10000, concept: "Cobro", currency: "MXN", status: "pending", idempotency_key: "k",
  codi_qr_id: "qr-1", qr_string: "000201CODI", created_at: "2026-11-26T18:00:00Z", expires_at: "2026-11-26T18:10:00Z", paid_at: null,
  reconciliation_required: false, reconciliation_reason: null, demo_data: false,
};
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
    return url === "/api/orders" && init?.method === "POST" ? json(order, 201) : json({ order });
  }));
});
afterEach(() => vi.unstubAllGlobals());

it("invalid_phone_shows_ten_digits_message", async () => {
  render(<Cobrar />);
  for (const d of ["1", "0", "0"]) fireEvent.click(screen.getByRole("button", { name: d }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i }));
  });
  await userEvent.click(await screen.findByRole("button", { name: "Enviar al celular del cliente" }));
  const input = screen.getByLabelText(/Celular del cliente/);
  expect(screen.queryByText("Escribe un número de 10 dígitos")).not.toBeInTheDocument();
  await userEvent.type(input, "123");
  expect(screen.getByText("Escribe un número de 10 dígitos")).toBeInTheDocument();
  expect(input).toHaveAccessibleDescription(/10 dígitos/);
  expect(screen.getByRole("button", { name: "Enviar" })).toBeDisabled();
  await userEvent.type(input, "4567890");
  expect(screen.queryByText("Escribe un número de 10 dígitos")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Enviar" })).toBeEnabled();
});

it("voice_toggle_has_explanatory_text", async () => {
  render(<Cobrar />);
  const sw = screen.getByRole("switch", { name: /aviso de voz/i });
  expect(screen.getByText("Dice en voz alta cuánto recibiste cuando te pagan")).toBeInTheDocument();
  expect(sw).toHaveAccessibleDescription("Dice en voz alta cuánto recibiste cuando te pagan");
});

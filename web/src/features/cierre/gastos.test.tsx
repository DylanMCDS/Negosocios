import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Closing } from "../../lib/types";
import Cierre from "./index";

const base: Closing = {
  currency: "MXN", confirmed_sales_cents: 20000, expenses_cents: 5000, estimated_profit_cents: 15000,
  pending: [], pending_cents: 0, missing: [],
};

function mockClosing(closing: Closing) {
  const calls: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    calls.push(url);
    return new Response(JSON.stringify(closing), { status: 200 });
  }));
  return calls;
}

afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); });

describe("Gastos siempre a la mano en Cierre", () => {
  it("add_expense_button_visible_even_with_expenses", async () => {
    mockClosing(base); // ya hay gastos: no hay aviso "Faltan tus gastos"
    render(<Cierre />);
    expect(await screen.findByText("Gastos")).toBeInTheDocument();
    expect(screen.queryByText(/Faltan tus gastos/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Agregar gasto" }));
    expect(screen.getByRole("heading", { name: "Agregar gasto" })).toBeInTheDocument();
  });

  it("dictate_expense_link_always_visible", async () => {
    mockClosing(base);
    const { unmount } = render(<Cierre />);
    expect(await screen.findByRole("link", { name: "Dictar gasto" })).toHaveAttribute("href", "#voz");
    unmount();
    vi.unstubAllGlobals();
    mockClosing({ ...base, expenses_cents: 0, missing: ["expenses"] }); // con aviso
    render(<Cierre />);
    expect(await screen.findByText(/Faltan tus gastos/)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Dictar gasto" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Agregar gasto" }).length).toBeGreaterThan(0);
  });

  it("expense_form_shows_message_when_rejecting", async () => {
    const calls = mockClosing(base);
    render(<Cierre />);
    await userEvent.click(await screen.findByRole("button", { name: "Agregar gasto" }));
    const form = screen.getByRole("heading", { name: "Agregar gasto" }).closest("form")!;
    // importe vacío: mensaje junto al campo
    await userEvent.click(within(form).getByRole("button", { name: "Guardar gasto" }));
    const amount = within(form).getByLabelText("Importe");
    expect(amount).toHaveAttribute("aria-invalid", "true");
    expect(amount).toHaveAccessibleDescription(/mayor a 0/);
    // categoría sin elegir
    await userEvent.type(amount, "50");
    await userEvent.click(within(form).getByRole("button", { name: "Guardar gasto" }));
    const category = within(form).getByLabelText("Categoría");
    expect(category).toHaveAttribute("aria-invalid", "true");
    expect(category).toHaveAccessibleDescription(/Elige una categoría/);
    expect(calls.some((u) => u === "/api/expenses")).toBe(false);
  });
});

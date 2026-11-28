import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../App";
import { nav } from "./nav";
import Voz from "./index";

const json = (body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } }));

beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState(null, "", "/"); });

describe("Gastos por voz", () => {
  it("nav_label_is_gastos_and_title_is_gastos_por_voz", () => {
    expect(nav.label).toBe("Gastos");
    expect(nav.order).toBe(4); // el orden del menú no cambia
    render(<Voz />);
    expect(screen.getByRole("heading", { name: "Gastos por voz" })).toBeInTheDocument();
  });

  it("voz_route_still_works", () => {
    window.history.replaceState(null, "", "/#voz");
    render(<App />);
    expect(screen.getByRole("heading", { name: "Gastos por voz" })).toBeInTheDocument();
    for (const menu of screen.getAllByRole("navigation", { name: "Principal" })) {
      expect(menu.textContent).not.toMatch(/\bVoz\b/);
    }
  });

  it("expense_form_shows_message_when_rejecting", async () => {
    vi.stubGlobal("fetch", vi.fn(() => json({ amount_cents: null, category: "", description: "algo", ambiguous: true })));
    render(<Voz />);
    fireEvent.change(screen.getByLabelText(/lo que dijiste/i), { target: { value: "compré algo" } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /interpretar/i })); });
    const amount = screen.getByLabelText(/importe/i);
    expect(amount).toHaveAttribute("aria-invalid", "true");
    expect(amount).toHaveAccessibleDescription(/mayor a 0/);
    const category = screen.getByLabelText(/categoría/i);
    expect(category).toHaveAttribute("aria-invalid", "true");
    expect(category).toHaveAccessibleDescription(/Elige o escribe una categoría/);
  });
});

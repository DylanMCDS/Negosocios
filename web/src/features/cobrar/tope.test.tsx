import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cobrar from "./index";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const TEXTO = "En esta demo solo se puede cobrar hasta $0.15. Pon un monto de $0.15 o menos.";

let fetchMock: ReturnType<typeof vi.fn>;
const posts = () => fetchMock.mock.calls.filter((c) => c[1]?.method === "POST");

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

function type(keys: string[]) {
  for (const k of keys) fireEvent.click(screen.getByRole("button", { name: k }));
  fireEvent.change(screen.getByLabelText(/concepto/i), { target: { value: "Taco" } });
}
const cobrar = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i }));
  });
};

describe("Cobrar · tope de la demo", () => {
  it("cobrar_muestra_el_tope_de_15_centavos", async () => {
    fetchMock.mockImplementation((url: string) =>
      url === "/api/health/limits" ? json({ max_charge_cents: 15, push_enabled: false }) : json({}),
    );
    render(<Cobrar />);
    expect(await screen.findByText(TEXTO)).toBeTruthy();
  });

  it("cobrar_bloquea_importes_mayores_al_tope", async () => {
    fetchMock.mockImplementation((url: string) =>
      url === "/api/health/limits" ? json({ max_charge_cents: 15, push_enabled: false }) : json({}),
    );
    render(<Cobrar />);
    await screen.findByText(TEXTO);
    type(["1", "0", "0"]);
    await cobrar();
    expect(posts()).toHaveLength(0);
    expect(screen.getByRole("alert").textContent).toContain(TEXTO);
  });

  it("cobrar_no_bloquea_si_limits_falla", async () => {
    fetchMock.mockImplementation((url: string, init?: RequestInit) => {
      if (url === "/api/health/limits") return json({ max_charge_cents: "x" });
      return init?.method === "POST" ? json({ detail: TEXTO }, 422) : json({});
    });
    render(<Cobrar />);
    expect(screen.queryByText(TEXTO)).toBeNull();
    type(["1", "0", "0"]);
    await cobrar();
    expect(posts()).toHaveLength(1);
    expect((await screen.findByRole("alert")).textContent).toContain(TEXTO);
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Negocio from "./index";
import { BUSINESS_KEY } from "./businessId";

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});
afterEach(() => vi.unstubAllGlobals());

async function submitWithStatus(status: number | null) {
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url === "/api/businesses" && init?.method === "POST") {
      if (status === null) throw new TypeError("Failed to fetch");
      return new Response(JSON.stringify({ detail: "Server error" }), { status });
    }
    return new Response("{}", { status: 404 });
  });
  render(<Negocio />);
  await userEvent.type(screen.getByLabelText("Nombre del puesto"), "Tacos Lupita");
  await userEvent.type(screen.getByLabelText("Giro"), "Tacos");
  await userEvent.type(screen.getByLabelText("Zona"), "Tianguis");
  await userEvent.click(screen.getByRole("checkbox", { name: /Acepto/ }));
  await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
  return screen.findByRole("alert");
}

it("alta_con_429_muestra_texto_del_limite", async () => {
  expect(await submitWithStatus(429)).toHaveTextContent(
    "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar.",
  );
  expect(localStorage.getItem(BUSINESS_KEY)).toBeNull();
  expect(screen.getByRole("button", { name: "Guardar" })).toBeEnabled();
});

it.each([500, 403, null])("alta_con_error_generico_conserva_texto_actual (%s)", async (status) => {
  expect(await submitWithStatus(status)).toHaveTextContent("No pudimos guardar tu puesto. Intenta de nuevo.");
});

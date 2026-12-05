import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Voz from "./index";

const parsed = { amount_cents: 35000, category: "insumos", description: "tortillas", ambiguous: false };
let saved: unknown[];

beforeEach(() => {
  vi.useFakeTimers();
  saved = [];
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url === "/api/expenses/parse") return Response.json(parsed);
    if (url === "/api/expenses" && init?.method === "POST") {
      const body = JSON.parse(String(init.body));
      saved.push(body);
      return Response.json({ id: "expense-1", ...body });
    }
    throw new Error(`Unexpected request: ${url}`);
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function propose() {
  render(<Voz />);
  fireEvent.change(screen.getByLabelText(/lo que dijiste/i), { target: { value: "gasté 350 en tortillas" } });
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: /interpretar/i })); });
}

it("fecha_por_defecto_es_cdmx_de_noche", async () => {
  vi.setSystemTime(new Date("2026-12-06T02:00:00Z"));
  await propose();
  expect(screen.getByLabelText("Fecha")).toHaveValue("2026-12-05");
});

it("fecha_por_defecto_es_cdmx_de_dia", async () => {
  vi.setSystemTime(new Date("2026-12-05T18:00:00Z"));
  await propose();
  expect(screen.getByLabelText("Fecha")).toHaveValue("2026-12-05");
});

it("gasto_se_envia_con_fecha_cdmx", async () => {
  vi.setSystemTime(new Date("2026-12-06T02:00:00Z"));
  await propose();
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: /confirmar y guardar/i })); });
  expect(saved).toEqual([expect.objectContaining({ date: "2026-12-05", amount_cents: 35000, source: "voice" })]);
  expect(screen.getByText(/gasto guardado/i)).toBeInTheDocument();
});

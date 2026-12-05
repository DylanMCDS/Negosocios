import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";

afterEach(() => vi.unstubAllGlobals());

describe("api", () => {
  it("api_error_keeps_status_and_detail", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      new Response(JSON.stringify({ detail: "La orden ya venció; genera otro cobro" }), { status: 409, statusText: "Conflict" }),
    ));
    const err = await api("/orders/1/split", { method: "POST" }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as { status?: number }).status).toBe(409);
    expect((err as { detail?: string }).detail).toBe("La orden ya venció; genera otro cobro");
  });
});

describe("api · tope de la demo", () => {
  it("api_traduce_el_422_de_tope_a_texto_legible", async () => {
    const texto = "En esta demo solo se puede cobrar hasta $0.15. Pon un monto de $0.15 o menos.";
    vi.stubGlobal("fetch", vi.fn(async () =>
      new Response(JSON.stringify({ detail: texto }), { status: 422, statusText: "Unprocessable Entity" }),
    ));
    const err = await api("/orders", { method: "POST" }).catch((e: unknown) => e);
    expect((err as Error).message).toBe(texto);
    expect((err as { status?: number }).status).toBe(422);
  });
});

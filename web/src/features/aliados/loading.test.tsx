import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Aliados from "./index";

const existing = {
  id: "al-1", business_a: "rosa", business_b: "cafe", giver: "rosa", status: "proposal", discount_pct: 10, budget_cents: 10000,
  budget_used_cents: 0, max_uses: 5, uses: 0, referral_code: "ABCD1234", partner_id: "cafe", partner_name: "Café Lupita", role: "giver",
};
let release: () => void;
beforeEach(() => {
  localStorage.clear();
  const gate = new Promise<void>((r) => { release = r; });
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
    if (url.startsWith("/api/alliances?")) { await gate; return json([existing, { ...existing, id: "al-2", partner_name: "Papelería Sol" }]); }
    if (url.startsWith("/api/network")) { await gate; return json([]); }
    return json({});
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe("Aliados · carga sin saltos", () => {
  it("aliados_loading_renders_skeleton_with_final_height", async () => {
    render(<Aliados />);
    const loading = screen.getByRole("status", { name: /Cargando alianzas/ });
    const rows = loading.querySelectorAll("[data-testid=skeleton]");
    expect(rows.length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Aún no tienes aliados/)).toBeNull();
    release();
    const items = await screen.findAllByRole("listitem");
    const real = items.find((li) => li.textContent?.includes("Café Lupita"))!;
    expect(real.className).toContain("min-h-28");
    expect(rows[0].className).toContain("min-h-28");
  });

  it("aliados_list_does_not_shift_content_below", async () => {
    render(<Aliados />);
    expect(screen.getByRole("status", { name: /Cargando negocios/ })).toBeTruthy();
    expect(screen.queryByText(/No hay más negocios para proponer/)).toBeNull();
    release();
    await waitFor(() => expect(screen.queryByRole("status", { name: /Cargando alianzas/ })).toBeNull());
    expect(screen.getByText(/No hay más negocios para proponer/)).toBeTruthy();
  });
});

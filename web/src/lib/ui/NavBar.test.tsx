import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { House, QrCode, MapPin } from "@phosphor-icons/react";
import { buildMenu, MenuBar, type FeatureNav } from "./NavBar";

const mod = (nav: FeatureNav) => ({ nav });
const ids: Array<[string, string]> = [["aliados", "Aliados"], ["negocio", "Negocio"], ["voz", "Gastos"], ["puntos", "Puntos NFC/QR"], ["dividir", "Dividir"], ["cupones", "Cupones"]];
const full = buildMenu({
  "../features/inicio/nav.ts": mod({ label: "Inicio", icon: House, order: 0, group: "inicio" }),
  "../features/cobrar/nav.ts": mod({ label: "Cobrar", icon: QrCode, order: 1, group: "negocio" }),
  "../features/cierre/nav.ts": mod({ label: "Cierre", icon: QrCode, order: 2, group: "negocio" }),
  ...Object.fromEntries(
    ids.map(([id, l], i) => [`../features/${id}/nav.ts`, mod({ label: l, icon: QrCode, order: 3 + i, group: "negocio" })]),
  ),
  "../features/explorar/nav.ts": mod({ label: "Explorar", icon: MapPin, order: 1, group: "clientes" }),
  "../features/perfil/nav.ts": mod({ label: "Perfil", icon: MapPin, order: 2, group: "clientes" }),
  "../features/mipagina/nav.ts": mod({ label: "Mi página", icon: MapPin, order: 3, group: "clientes" }),
});
const desktop = () => screen.getAllByRole("navigation", { name: "Principal" }).find((n) => !n.className.includes("fixed"))!;
const mobile = () => screen.getAllByRole("navigation", { name: "Principal" }).find((n) => n.className.includes("fixed"))!;

describe("Menú de escritorio con 11 entradas", () => {
  it("desktop_menu_has_no_horizontal_overflow_with_all_entries", () => {
    render(<MenuBar menu={full} active="cobrar" onSelect={() => undefined} />);
    const nav = desktop();
    // jsdom has no layout: the cause is too many inline entries, so only the primary ones plus Más stay inline, and no scroller is added.
    expect(within(nav).getAllByRole("button").length).toBeLessThanOrEqual(8);
    expect(nav.innerHTML).not.toContain("overflow-x");
  });

  it("overflow_entries_move_under_mas_button", () => {
    render(<MenuBar menu={full} active="cobrar" onSelect={() => undefined} />);
    const nav = desktop();
    expect(within(nav).queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(within(nav).getByRole("button", { name: "Más" }));
    const sheet = within(nav).getByRole("dialog", { name: "Más opciones" });
    const rest = within(sheet).getAllByRole("button").map((b) => b.textContent?.trim());
    fireEvent.click(within(mobile()).getByRole("button", { name: "Más" }));
    const mobileRest = within(within(mobile()).getByRole("dialog", { name: "Más opciones" })).getAllByRole("button").map((b) => b.textContent?.trim());
    // Same list as mobile, minus Negocio and Gastos, which fit inline on desktop.
    expect(rest).toEqual(mobileRest.filter((l) => !["Negocio", "Gastos"].includes(l as string)));
    expect(rest.length).toBeGreaterThan(0);
  });

  it("primary_entries_always_visible", () => {
    render(<MenuBar menu={full} active="perfil" onSelect={() => undefined} />);
    const nav = desktop();
    for (const name of ["Inicio", "Cierre", "Cobrar", "Explorar", "Más"]) {
      expect(within(nav).getByRole("button", { name })).toBeInTheDocument();
    }
  });

  it("mobile_menu_unchanged", () => {
    render(<MenuBar menu={full} active="cobrar" onSelect={() => undefined} />);
    expect(within(mobile()).getAllByRole("button").map((b) => b.textContent?.trim())).toEqual(["Inicio", "Cierre", "Cobrar", "Explorar", "Más"]);
  });
});

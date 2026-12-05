import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { House, MapPin, QrCode, Microphone, Wallet } from "@phosphor-icons/react";
import { buildMenu, MenuBar, type FeatureNav } from "./lib/ui/NavBar";
import App from "./App";

const mod = (nav: FeatureNav) => ({ nav });
const menu = buildMenu({
  "../features/landing/nav.ts": mod({ label: "Inicio", icon: House, order: 0, group: "inicio" }),
  "../features/cierre/nav.ts": mod({ label: "Cierre", icon: Wallet, order: 1, group: "negocio" }),
  "../features/cobrar/nav.ts": mod({ label: "Cobrar", icon: QrCode, order: 2, group: "negocio" }),
  "../features/voz/nav.ts": mod({ label: "Gastos", icon: Microphone, order: 4, group: "negocio" }),
  "../features/explorar/nav.ts": mod({ label: "Explorar", icon: MapPin, order: 1, group: "clientes" }),
});

const go = async (hash: string) => {
  window.history.replaceState(null, "", "/" + hash);
  await act(async () => {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
};

describe("Rutas y barra (HACK-072)", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("landscape_832_has_no_horizontal_scroll_and_no_tall_top_bar", () => {
    render(<MenuBar menu={menu} active="cobrar" onSelect={() => undefined} />);
    const navs = screen.getAllByRole("navigation", { name: "Principal" });
    const top = navs.find((n) => !n.className.includes("fixed"))!;
    const bottom = navs.find((n) => n.className.includes("fixed"))!;
    // Top bar only from 1024 px; the bottom bar covers 768-1023 (and 832×390 landscape).
    expect(top.className).toContain("lg:block");
    expect(top.className).not.toContain("md:block");
    expect(bottom.className).toContain("lg:hidden");
    expect(bottom.className).not.toContain("md:hidden");
  });

  it("unknown_route_shows_not_found_with_links", async () => {
    window.history.replaceState(null, "", "/#rutainventada");
    render(<App />);
    expect(screen.getByRole("heading", { name: "No encontramos esa página" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "#landing");
    expect(screen.getByRole("link", { name: "Cobrar" })).toHaveAttribute("href", "#cobrar");
    expect(window.location.hash).toBe("#rutainventada");
  });

  it("gastos_alias_opens_voz_and_fixes_url", async () => {
    window.history.replaceState(null, "", "/#gastos");
    render(<App />);
    expect(screen.queryByRole("heading", { name: "No encontramos esa página" })).not.toBeInTheDocument();
    expect(window.location.hash).toBe("#voz");
  });

  it("mas_sheet_marks_only_mas", () => {
    render(<MenuBar menu={menu} active="cobrar" onSelect={() => undefined} />);
    const bottom = screen.getAllByRole("navigation", { name: "Principal" }).find((n) => n.className.includes("fixed"))!;
    expect(within(bottom).getByRole("button", { name: "Cobrar" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(within(bottom).getByRole("button", { name: "Más" }));
    const current = within(bottom).getAllByRole("button").filter((b) => b.getAttribute("aria-current") === "page");
    expect(current.map((b) => b.textContent?.trim())).toEqual(["Más"]);
    fireEvent.click(within(bottom).getByRole("button", { name: "Más" }));
    expect(within(bottom).getByRole("button", { name: "Cobrar" })).toHaveAttribute("aria-current", "page");
  });

  it("center_button_has_accessible_name_in_cobrar", () => {
    render(<MenuBar menu={menu} active="cobrar" onSelect={() => undefined} />);
    const bottom = screen.getAllByRole("navigation", { name: "Principal" }).find((n) => n.className.includes("fixed"))!;
    expect(within(bottom).getByRole("button", { name: "Cobrar" })).toHaveAttribute("aria-label", "Cobrar");
  });

  it("valid_routes_unchanged", async () => {
    window.history.replaceState(null, "", "/#cierre");
    render(<App />);
    expect(screen.queryByRole("heading", { name: "No encontramos esa página" })).not.toBeInTheDocument();
    await go("#cobrar");
    expect(window.location.hash).toBe("#cobrar");
    await go("#perfil/abc");
    expect(window.location.hash).toBe("#perfil/abc");
    expect(screen.queryByRole("heading", { name: "No encontramos esa página" })).not.toBeInTheDocument();
  });
  it("app_oculta_menu_en_pagar_perfil_y_puntos_con_token", async () => {
    for (const h of ["#pagar/abc", "#perfil/abc", "#puntos/tok123"]) {
      window.history.replaceState(null, "", "/" + h);
      const { unmount } = render(<App />);
      expect(screen.queryByRole("navigation", { name: "Principal" })).not.toBeInTheDocument();
      expect(document.querySelector("[data-active-business]")).toBeNull();
      unmount();
    }
    window.history.replaceState(null, "", "/pagar/abc");
    const { unmount } = render(<App />);
    expect(screen.queryByRole("navigation", { name: "Principal" })).not.toBeInTheDocument();
    unmount();
  });

  it("app_conserva_menu_en_puntos_y_cupones", async () => {
    window.history.replaceState(null, "", "/#puntos");
    const a = render(<App />);
    expect(screen.getAllByRole("navigation", { name: "Principal" }).length).toBeGreaterThan(0);
    a.unmount();
    window.history.replaceState(null, "", "/#cupones");
    render(<App />);
    expect(screen.getAllByRole("navigation", { name: "Principal" }).length).toBeGreaterThan(0);
    expect(document.querySelector("[data-active-business]")).toBeNull();
    expect(screen.queryByText(/Estás en el demo/)).toBeNull();
  });

  it("menu_sigue_al_hash_al_pasar_de_puntos_a_puntos_con_token_y_de_vuelta", async () => {
    window.history.replaceState(null, "", "/#puntos");
    render(<App />);
    expect(screen.getAllByRole("navigation", { name: "Principal" }).length).toBeGreaterThan(0);
    await go("#puntos/tok123");
    expect(screen.queryByRole("navigation", { name: "Principal" })).not.toBeInTheDocument();
    await go("#puntos");
    expect(screen.getAllByRole("navigation", { name: "Principal" }).length).toBeGreaterThan(0);
  });
});

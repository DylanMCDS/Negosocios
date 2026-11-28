import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { House, QrCode, MapPin } from "@phosphor-icons/react";
import { buildMenu, MenuBar, type FeatureNav } from "../../lib/ui/NavBar";
import App from "../../App";

const mod = (nav: FeatureNav) => ({ nav });
const menu = buildMenu({
  "../features/landing/nav.ts": mod({ label: "Inicio", icon: House, order: 0, group: "inicio" }),
  "../features/cobrar/nav.ts": mod({ label: "Cobrar", icon: QrCode, order: 1, group: "negocio" }),
  "../features/explorar/nav.ts": mod({ label: "Explorar", icon: MapPin, order: 1, group: "clientes" }),
});

describe("menú por rol", () => {
  it("menu_bar_puts_client_group_first_for_cliente_role", () => {
    render(<MenuBar menu={menu} active="landing" groupOrder={["clientes", "negocio"]} onSelect={() => undefined} />);
    const nav = screen.getAllByRole("navigation", { name: "Principal" })[0];
    const labels = within(nav).getAllByRole("group").map((g) => g.getAttribute("aria-label"));
    expect(labels).toEqual(["Clientes", "Mi negocio"]);
  });

  it("app_menu_follows_remembered_role", () => {
    localStorage.setItem("negosocios.role", "cliente");
    window.location.hash = "#landing";
    render(<App />);
    const nav = screen.getAllByRole("navigation", { name: "Principal" })[0];
    const labels = within(nav).getAllByRole("group").map((g) => g.getAttribute("aria-label"));
    expect(labels[0]).toBe("Clientes");
    localStorage.clear();
  });

  it("demo_banner_shows_on_cobrar_without_business", () => {
    localStorage.clear();
    window.location.hash = "#cobrar";
    render(<App />);
    expect(screen.getByText(/Estás en el demo de Tacos de Doña Rosa/)).toBeInTheDocument();
  });
});

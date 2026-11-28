import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import Landing from "./index";
import { getRole, groupOrder } from "./role";

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("Landing", () => {
  it("shows_one_line_and_cta", () => {
    render(<Landing />);
    expect(screen.getByRole("heading", { level: 1, name: /cobra con codi/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /probar la demo/i })).toBeTruthy();
    // Un dato con fuente.
    const source = screen.getByRole("link", { name: /codi\.org\.mx/i });
    expect(source.getAttribute("href")).toContain("codi.org.mx");
    // Tres pasos y la aclaración de que no es un producto oficial.
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText(/no es un producto oficial/i)).toBeTruthy();
    expect(screen.getByText(/usa codi y la api de pey/i)).toBeTruthy();
  });

  it("cta_links_to_cobrar", () => {
    render(<Landing />);
    expect(screen.getByRole("link", { name: /probar la demo/i }).getAttribute("href")).toBe("#cobrar");
  });
  it("shows_value_line_and_demo_cta", () => {
    render(<Landing />);
    expect(screen.getByRole("heading", { level: 2, name: /para el comerciante/i })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: /para el cliente/i })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /probar la demo/i }).length).toBeGreaterThanOrEqual(1);
  });

  it("shows_real_app_screens", () => {
    render(<Landing />);
    const srcs = screen.getAllByRole("img").map((i) => i.getAttribute("src") ?? "");
    for (const name of ["cobrar", "pagado", "cierre", "explorar"]) {
      expect(srcs.some((s) => s.startsWith("/landing/") && s.endsWith(".webp") && s.includes(name))).toBe(true);
    }
  });

  it("images_have_alt_text", () => {
    const { container } = render(<Landing />);
    const imgs = Array.from(container.querySelectorAll("img"));
    expect(imgs.length).toBeGreaterThanOrEqual(4);
    for (const img of imgs) expect((img.getAttribute("alt") ?? "").trim().length).toBeGreaterThan(8);
  });
});

describe("Landing: dos entradas", () => {
  it("landing_shows_business_and_client_entries", () => {
    render(<Landing />);
    const biz = screen.getByRole("link", { name: /cobrar en mi puesto/i });
    const cli = screen.getByRole("link", { name: /explorar y pagar/i });
    expect(biz).toBeTruthy();
    expect(cli).toBeTruthy();
    expect(biz.textContent).toMatch(/ganaste/i);
    expect(cli.textContent).toMatch(/cupones/i);
  });

  it("business_entry_goes_to_cobrar_and_client_entry_to_explorar", () => {
    render(<Landing />);
    expect(screen.getByRole("link", { name: /cobrar en mi puesto/i }).getAttribute("href")).toBe("#cobrar");
    expect(screen.getByRole("link", { name: /explorar y pagar/i }).getAttribute("href")).toBe("#explorar");
  });

  it("role_is_remembered_and_orders_menu_groups", async () => {
    render(<Landing />);
    expect(getRole()).toBeNull();
    expect(groupOrder(null)).toEqual(["negocio", "clientes"]);
    await userEvent.click(screen.getByRole("link", { name: /explorar y pagar/i }));
    expect(getRole()).toBe("cliente");
    expect(groupOrder(getRole())).toEqual(["clientes", "negocio"]);
    await userEvent.click(screen.getByRole("link", { name: /cobrar en mi puesto/i }));
    expect(getRole()).toBe("negocio");
    expect(groupOrder("negocio")).toEqual(["negocio", "clientes"]);
  });

  it("first_time_guide_dismisses_and_stays_dismissed", async () => {
    const { unmount } = render(<Landing />);
    expect(screen.getByText(/crea un cobro/i)).toBeTruthy();
    expect(screen.getByText(/muestra el qr a tu cliente/i)).toBeTruthy();
    expect(screen.getByText(/mira el cierre/i)).toBeTruthy();
    expect(screen.getByText(/encuentra un negocio/i)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /cerrar guía del negocio/i }));
    expect(screen.queryByText(/crea un cobro/i)).toBeNull();
    expect(screen.getByText(/encuentra un negocio/i)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /cerrar guía del cliente/i }));
    unmount();
    render(<Landing />);
    expect(screen.queryByText(/crea un cobro/i)).toBeNull();
    expect(screen.queryByText(/encuentra un negocio/i)).toBeNull();
  });

  it("demo_banner_shows_create_my_business_action", () => {
    render(<Landing />);
    expect(screen.getByText(/estás en el demo de tacos de doña rosa/i)).toBeTruthy();
    expect(screen.getByRole("link", { name: /crear mi negocio/i }).getAttribute("href")).toBe("#negocio");
  });
});

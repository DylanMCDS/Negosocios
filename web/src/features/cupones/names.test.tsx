import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { api } from "../../lib/api";
import Cupones, { COUPON_STORAGE_KEY } from "./index";
import { MenuBar, type Menu, type MenuEntry } from "../../lib/ui/NavBar";
import { unnamedControls } from "../../lib/ui/accessibleNames";

vi.mock("../../lib/api", async (original) => ({ ...await original<typeof import("../../lib/api")>(), api: vi.fn() }));
afterEach(() => { cleanup(); localStorage.clear(); vi.resetAllMocks(); });

const Icon = () => null;
const entry = (id: string, label: string, group: MenuEntry["group"], order: number): MenuEntry => ({ id, label, group, order, icon: Icon });

it("cupones_and_more_sheet_controls_have_names", async () => {
  localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(["c1"]));
  vi.mocked(api).mockResolvedValue({
    token: "c1", alliance_id: "a", status: "valid", issuer: { id: "i", name: "Pan de Ana" },
    redeem_at: { id: "c1", name: "Café Luna" }, discount_pct: 10, expires_at: "2026-12-05T18:00:00+00:00", demo_data: true,
  });
  render(<Cupones />);
  await screen.findByRole("img", { name: /QR para canjear/ });
  expect(unnamedControls()).toEqual([]);
  cleanup();

  const inicio = [entry("landing", "Inicio", "inicio", 0)];
  const negocio = [entry("cierre", "Cierre", "negocio", 1), entry("cobrar", "Cobrar", "negocio", 2), entry("puntos", "Puntos", "negocio", 3), entry("dividir", "Dividir", "negocio", 4)];
  const clientes = [entry("explorar", "Explorar", "clientes", 5), entry("cupones", "Mis cupones", "clientes", 6)];
  const menu: Menu = { all: [...inicio, ...negocio, ...clientes], inicio, negocio, clientes };
  render(<MenuBar menu={menu} active="cupones" onSelect={() => undefined} />);
  fireEvent.click(screen.getByRole("button", { name: "Más" }));
  expect(screen.getByRole("dialog", { name: "Más opciones" })).toBeInTheDocument();
  expect(unnamedControls()).toEqual([]);
});

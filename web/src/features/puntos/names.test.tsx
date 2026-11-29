import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { api } from "../../lib/api";
import Puntos from "./index";
import { unnamedControls } from "../../lib/ui/accessibleNames";

vi.mock("../../lib/api", () => ({ api: vi.fn() }));
vi.mock("../../lib/business", () => ({ resolveActiveBusiness: async () => ({ id: "rosa", name: "Tacos de Rosa" }) }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

const business = { id: "rosa", name: "Tacos de Rosa", demo_data: true };
const point = { id: "point-token", kind: "cashier", label: "Caja principal", active: true, path: "/p/point-token", demo_data: true, pending_count: 0 };

it("puntos_list_controls_have_names", async () => {
  vi.mocked(api).mockImplementation(async (path) => path.startsWith("/points/pending-orders") ? [] : { business, points: [point] });
  render(<Puntos />);
  await screen.findByRole("img", { name: "QR del punto Caja principal" });
  expect(screen.getByLabelText("Nombre del punto")).toBeInTheDocument();
  expect(unnamedControls()).toEqual([]);
  fireEvent.change(screen.getByLabelText("Nombre del punto"), { target: { value: "Otra caja" } });
  expect(unnamedControls()).toEqual([]);
});

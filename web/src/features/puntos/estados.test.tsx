import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Puntos, { PublicPoint } from "./index";

const business = { id: "rosa", name: "Tacos de Rosa", demo_data: true };
const point = { id: "point-token", kind: "table", target: "assigned", label: "Mesa 1", active: true, path: "/p/point-token", demo_data: true, pending_count: 0 };
const expiredLead = "Este QR ya no sirve. Pide al negocio su QR actual. Si ya pagaste, revisa tu app del banco.";
const owner401 = "Solo el dueño del puesto puede hacer esto, desde el celular donde lo creó. Si cambiaste de celular, toca «Crear mi negocio» y arma tu puesto otra vez.";
const owner404 = "No encontramos tu puesto: la demo se reinició y tu puesto se borró. Toca «Crear mi negocio» para armarlo otra vez (tarda un minuto).";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); });

function fakeServer({ status, mode = "profile", failLoad = false }: { status?: number; mode?: string; failLoad?: boolean } = {}) {
  const requests: string[] = [];
  vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
    requests.push(`${init?.method ?? "GET"} ${input}`);
    if ((input.endsWith("/resolve") && status) || (failLoad && input.startsWith("/api/points?")) || init?.method) {
      return new Response(JSON.stringify({ detail: "internal server detail" }), { status: status ?? 500 });
    }
    const body = input.endsWith("/resolve") ? { business, point, mode, orders: [], url: "/negocio/rosa" }
      : input.startsWith("/api/points?") ? { business, points: [point] }
      : input.includes("pending-orders") ? [{ id: "order-1", concept: "Tacos", amount_cents: 10000, url: "/pagar/order-1" }] : [];
    return new Response(JSON.stringify(body), { status: 200 });
  });
  return requests;
}

it("punto_410_no_afirma_cobro_y_sin_reintentar", async () => {
  const requests = fakeServer({ status: 410 });
  render(<PublicPoint token="point-token" />);
  expect(await screen.findByRole("heading", { name: "Este punto ya no está activo" })).toBeInTheDocument();
  expect(screen.getByText(expiredLead)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Intentar de nuevo" })).not.toBeInTheDocument();
  expect(screen.queryByText("Pagas a")).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Ver cobro/ })).not.toBeInTheDocument();
  expect(requests).toEqual(["GET /api/points/point-token/resolve"]);
});

it("punto_404_no_afirma_cobro", async () => {
  fakeServer({ status: 404 });
  render(<PublicPoint token="point-token" />);
  expect(await screen.findByRole("heading", { name: "No encontramos este punto" })).toBeInTheDocument();
  expect(screen.getByText(expiredLead)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Intentar de nuevo" })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Ver cobro/ })).not.toBeInTheDocument();
});

it("punto_error_de_red_conserva_intentar_de_nuevo", async () => {
  vi.stubGlobal("fetch", async () => { throw new TypeError("Failed to fetch"); });
  render(<PublicPoint token="point-token" />);
  expect(await screen.findByRole("heading", { name: "No pudimos abrir el punto" })).toBeInTheDocument();
  expect(screen.getByText("Pide al negocio su enlace o QR actual.")).toBeInTheDocument();
  fakeServer({ mode: "payment" });
  fireEvent.click(screen.getByRole("button", { name: "Intentar de nuevo" }));
  expect(await screen.findByRole("heading", { name: "Revisa tu cobro" })).toBeInTheDocument();
});

it("punto_modo_profile_no_dice_pagas_a", async () => {
  fakeServer();
  render(<PublicPoint token="point-token" />);
  expect(await screen.findByText("Este es el negocio. Aquí no se paga.")).toBeInTheDocument();
  expect(screen.getByText("Negocio")).toBeInTheDocument();
  expect(screen.queryByText("Pagas a")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ver perfil" })).toHaveAttribute("href", "/negocio/rosa");
});

it("punto_modo_empty_explica_que_no_hay_cobro", async () => {
  fakeServer({ mode: "empty" });
  render(<PublicPoint token="point-token" />);
  expect(await screen.findByText("Este negocio aún no te ha mandado un cobro.")).toBeInTheDocument();
  expect(screen.getByText("Avísale al negocio que ya llegaste: te mostrará un QR para pagar.")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Ver cobro/ })).not.toBeInTheDocument();
});

for (const action of ["crear", "asignar", "revocar"]) {
  async function save(status: number) {
    fakeServer({ status });
    render(<Puntos />);
    await screen.findByLabelText("Nombre del punto");
    if (action === "crear") {
      fireEvent.change(screen.getByLabelText("Nombre del punto"), { target: { value: "Caja" } });
      fireEvent.click(screen.getByRole("button", { name: "Crear punto" }));
    } else if (action === "asignar") {
      fireEvent.change(screen.getByLabelText("Cobro pendiente"), { target: { value: "order-1" } });
      fireEvent.click(screen.getByRole("button", { name: "Asignar cobro a este punto" }));
    } else {
      fireEvent.click(screen.getByRole("button", { name: "Revocar punto" }));
    }
  }
  it(`puntos_guardar_con_401_muestra_texto_de_dueno (${action})`, async () => {
    await save(401);
    expect(await screen.findByText(owner401)).toBeInTheDocument();
    expect(screen.queryByText(/Revisa tu conexión/)).not.toBeInTheDocument();
  });
  it(`puntos_guardar_con_404_muestra_texto_de_demo_reiniciada (${action})`, async () => {
    await save(404);
    expect(await screen.findByText(owner404)).toBeInTheDocument();
  });
  it(`puntos_guardar_error_generico_conserva_texto (${action})`, async () => {
    await save(500);
    expect(await screen.findByText("No se guardó el cambio. Revisa tu conexión e intenta de nuevo.")).toBeInTheDocument();
  });
}

it("puntos_cargar_con_403_en_rosa_muestra_texto_de_ejemplo", async () => {
  fakeServer({ status: 403, failLoad: true });
  render(<Puntos />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Este es el puesto de ejemplo. Aquí no se puede cambiar eso. Crea el tuyo.");
});

it("puntos_cargar_error_generico_conserva_texto_y_reintenta", async () => {
  fakeServer({ status: 500, failLoad: true });
  render(<Puntos />);
  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos cargar los puntos.");
  fakeServer();
  fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(await screen.findByLabelText("Nombre del punto")).toBeInTheDocument();
});

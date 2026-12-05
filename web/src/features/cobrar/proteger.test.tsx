import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cobrar from "./index";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const lupita = { id: "b-9", name: "Café Lupita", category: "Café", zone: "Centro", temporary_location: null, location_expires_at: null, demo_data: false };
const T401 = "Solo el dueño del puesto puede hacer esto, desde el celular donde lo creó. Si cambiaste de celular, toca «Crear mi negocio» y arma tu puesto otra vez.";
const T403 = "Este puesto es de otra persona. Abre el tuyo desde el celular donde lo creaste.";
const T409 = "Este puesto ya está protegido. Si es tuyo, ábrelo desde el celular donde lo protegiste.";
const T429 = "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar.";
const T404 = "No encontramos tu puesto: la demo se reinició y tu puesto se borró. Toca «Crear mi negocio» para armarlo otra vez (tarda un minuto).";
const DEMO = "Es una demo: si la app se actualiza o se duerme, tu puesto se borra y hay que crearlo otra vez.";

let fetchMock: ReturnType<typeof vi.fn>;
type Route = (init?: RequestInit) => Promise<Response>;
function serve(status: { protected: boolean; is_owner: boolean }, routes: Record<string, Route> = {}) {
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (routes[url]) return routes[url](init);
    if (url === "/api/businesses/b-9") return json(lupita);
    if (url === "/api/businesses/b-9/owner-status") return json(status);
    if (url === "/api/health/limits") return json({ max_charge_cents: 100000 });
    return json({ detail: "x" }, 500);
  });
}
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("negosocios.business_id", "b-9");
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

async function charge() {
  for (const d of ["1", "0", "0"]) fireEvent.click(screen.getByRole("button", { name: d }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^cobrar$/i }));
  });
}
const callTo = (url: string) => fetchMock.mock.calls.find(([u]) => u === url);

describe("Protege tu puesto", () => {
  it("muestra_protege_tu_puesto_y_llama_a_claim", async () => {
    serve({ protected: false, is_owner: false }, { "/api/businesses/b-9/claim": () => json({ protected: true, is_owner: true }) });
    render(<Cobrar />);
    const aviso = await screen.findByRole("status");
    expect(aviso).toHaveTextContent("Protege tu puesto");
    expect(aviso).toHaveTextContent("Toca el botón y solo tu celular podrá cambiar tu puesto y cobrar. No lo hagas en un celular prestado.");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText(DEMO)).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Proteger mi puesto" }));
    });
    const claim = callTo("/api/businesses/b-9/claim")!;
    expect(claim[1].method).toBe("POST");
    expect(claim[1].credentials).toBe("same-origin");
    expect(await screen.findByText("Listo. Tu puesto quedó protegido en este celular.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Proteger mi puesto" })).toBeNull();
    expect(screen.getByText(DEMO)).toBeInTheDocument();
  });

  it("no_muestra_el_aviso_si_ya_esta_protegido_pero_si_la_demo", async () => {
    serve({ protected: true, is_owner: true });
    render(<Cobrar />);
    expect(await screen.findByText(/Café Lupita/)).toBeInTheDocument();
    await act(async () => undefined);
    expect(screen.queryByText("Protege tu puesto")).toBeNull();
    expect(screen.getByText(DEMO)).toBeInTheDocument();
    expect(callTo("/api/businesses/b-9/owner-status")![1].credentials).toBe("same-origin");
  });
});

describe("Errores de dueño en español", () => {
  it("error_401_muestra_texto_de_dueno", async () => {
    serve({ protected: true, is_owner: false }, { "/api/orders": () => json({ detail: "Not authenticated" }, 401) });
    render(<Cobrar />);
    await screen.findByText(/Café Lupita/);
    await charge();
    expect(await screen.findByText(T401)).toBeInTheDocument();
    expect(screen.queryByText(/Not authenticated/)).toBeNull();
    expect(callTo("/api/orders")![1].credentials).toBe("same-origin");
  });

  it("errores_403_409_429_en_espanol", async () => {
    serve({ protected: true, is_owner: false }, { "/api/orders": () => json({ detail: "raw 403" }, 403) });
    const first = render(<Cobrar />);
    await screen.findByText(/Café Lupita/);
    await charge();
    expect(await screen.findByText(T403)).toBeInTheDocument();
    expect(screen.queryByText(/raw 403/)).toBeNull();
    first.unmount();

    for (const [status, text] of [[409, T409], [429, T429]] as const) {
      serve({ protected: false, is_owner: false }, { "/api/businesses/b-9/claim": () => json({ detail: `raw ${status}` }, status) });
      const view = render(<Cobrar />);
      const button = await screen.findByRole("button", { name: "Proteger mi puesto" });
      await act(async () => {
        fireEvent.click(button);
      });
      expect(await screen.findByText(text)).toBeInTheDocument();
      expect(screen.queryByText(new RegExp(`raw ${status}`))).toBeNull();
      view.unmount();
    }
  });

  it("error_404_de_puesto_no_cae_a_rosa", async () => {
    serve({ protected: true, is_owner: true }, { "/api/orders": () => json({ detail: "Negocio no encontrado" }, 404) });
    render(<Cobrar />);
    await screen.findByText(/Café Lupita/);
    await charge();
    expect(await screen.findByText(T404)).toBeInTheDocument();
    expect(screen.queryByText("Negocio no encontrado")).toBeNull();
    const posts = fetchMock.mock.calls.filter(([, init]) => init?.method === "POST");
    expect(posts.map(([, init]) => JSON.parse(init.body as string).business_id)).toEqual(["b-9"]);
  });
});

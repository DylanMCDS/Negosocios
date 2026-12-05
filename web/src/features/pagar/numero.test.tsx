import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Pagar from "./index";

const order = {
  id: "1234567", public_ref: "abc123def456", business_id: "rosa", amount_cents: 10000, concept: "Orden de tacos",
  currency: "MXN", status: "pending", qr_string: "000201CODI-DEMO-1234567", created_at: "2026-11-26T18:00:00Z",
  expires_at: "2099-11-26T18:10:00Z", paid_at: null, demo_data: false,
};
const business = { id: "rosa", name: "Tacos de Doña Rosa", category: "Comida", zone: "Tianguis", temporary_location: null, location_expires_at: null, demo_data: false };
const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

type Reply = { status?: number; body: unknown };
let pushCalls: Array<{ url: string; body: string }>;
function serve(push: Reply, pushEnabled = true) {
  pushCalls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, init?: RequestInit) => {
      if (url.endsWith("/health/limits")) return json({ max_charge_cents: 1, push_enabled: pushEnabled });
      if (url.endsWith("/push")) {
        pushCalls.push({ url, body: String(init?.body) });
        return json(push.body, push.status ?? 200);
      }
      return json({ order, business });
    }),
  );
}
const SENT = { body: { sent: true, transaction_id: "t1", phone_last4: "5678" } };

async function toConsent(phone = "55 1234 5678") {
  render(<Pagar />);
  await userEvent.type(await screen.findByLabelText(/celular/i), phone);
  await userEvent.click(screen.getByRole("button", { name: /continuar/i }));
  await userEvent.click(await screen.findByRole("button", { name: /sí, es mío/i }));
}
const pay = () => userEvent.click(screen.getByRole("button", { name: /pagar \$100\.00/i }));

beforeEach(() => window.history.pushState({}, "", "/pagar/abc123def456"));
afterEach(() => vi.unstubAllGlobals());

describe("Pagar con número", () => {
  it("pide el número, lo confirma y muestra el consentimiento", async () => {
    serve(SENT);
    render(<Pagar />);
    await userEvent.type(await screen.findByLabelText(/celular/i), "+52 5512345678x");
    await userEvent.click(screen.getByRole("button", { name: /continuar/i }));
    expect(screen.getByText(/escribe tu celular de 10 dígitos, por ejemplo 55 1234 5678\./i)).toBeTruthy();
    await userEvent.clear(screen.getByLabelText(/celular/i));
    await userEvent.type(screen.getByLabelText(/celular/i), "+52 55 1234 5678");
    await userEvent.click(screen.getByRole("button", { name: /continuar/i }));
    expect(screen.getByText(/¿es 55 1234 5678\?/i)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /sí, es mío/i }));
    expect(screen.getByText(/al celular que termina en 5678\. usamos tu número solo para este cobro\./i)).toBeTruthy();
  });

  it("el_numero_no_va_en_la_url", async () => {
    serve(SENT);
    await toConsent();
    await pay();
    await waitFor(() => expect(pushCalls.length).toBe(1));
    expect(pushCalls[0].url).not.toMatch(/5512345678|1234/);
    expect(JSON.parse(pushCalls[0].body)).toEqual({ phone: "5512345678" });
    expect(window.location.href).not.toMatch(/5512345678|1234/);
    expect(await screen.findByText(/abre tu app del banco y aprueba el pago de \$100\.00\. te quedan 06:00\./i)).toBeTruthy();
  });

  it("no_existe_boton_mandar_otra_vez", async () => {
    serve(SENT);
    await toConsent();
    await pay();
    await screen.findByText(/te quedan/i);
    expect(screen.queryByRole("button", { name: /otra vez|reenviar|volver a mandar|mandar de nuevo/i })).toBeNull();
    expect(screen.queryByText(/otra vez|reenviar/i)).toBeNull();
  });

  it("con_push_vivo_el_qr_esta_a_un_toque_con_aviso", async () => {
    serve(SENT);
    await toConsent();
    expect(screen.queryByRole("img", { name: /código qr/i })).toBeNull();
    await pay();
    await userEvent.click(await screen.findByRole("button", { name: /¿no te llegó\? paga con el qr desde otro celular/i }));
    expect(screen.getByRole("img", { name: /código qr/i })).toBeTruthy();
    expect(screen.getByText(/ya mandamos una solicitud al celular que termina en 5678\. si pagas con este qr, rechaza esa solicitud en tu banco\./i)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /no es mi celular/i }));
    expect(screen.queryByText(/5678/)).toBeNull();
    expect((screen.getByLabelText(/celular/i) as HTMLInputElement).value).toBe("");
  });

  it("errores_409_y_429_muestran_salida_por_qr", async () => {
    serve({ status: 429, body: { detail: "Se alcanzó el límite de solicitudes al celular. Mientras, puedes pagar con el QR." } });
    await toConsent();
    await pay();
    expect(await screen.findByText("Ya se mandaron varias solicitudes a este número. Espera un rato o paga con el QR desde otro celular.")).toBeTruthy();
    expect(screen.getByRole("img", { name: /código qr/i })).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/\b(422|429|push|token)\b/i);
  });

  it("409 muestra el texto del servidor y el QR", async () => {
    serve({ status: 409, body: { detail: "Alguien ya está pagando este cobro. Si nadie lo aprueba, se libera en 6 min. Mientras, puedes pagar con el QR." } });
    await toConsent();
    await pay();
    expect(await screen.findByText(/alguien ya está pagando este cobro/i)).toBeTruthy();
    expect(screen.getByRole("img", { name: /código qr/i })).toBeTruthy();
  });

  it("already_sent avisa y cuenta los segundos del servidor", async () => {
    serve({ body: { already_sent: true, seconds_left: 125 } });
    await toConsent();
    await pay();
    expect(await screen.findByText(/ya mandamos una solicitud a tu banco para este cobro\. ábrela y apruébala, o paga con el qr y rechaza esa solicitud\./i)).toBeTruthy();
    expect(screen.getByText(/te quedan 02:0\d/i)).toBeTruthy();
  });

  it("push_apagado_muestra_solo_el_qr", async () => {
    serve(SENT, false);
    render(<Pagar />);
    expect(await screen.findByRole("img", { name: /código qr/i })).toBeTruthy();
    expect(screen.queryByLabelText(/celular/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /pagar \$/i })).toBeNull();
  });

  it("503 deja solo el QR con su mensaje", async () => {
    serve({ status: 503, body: { detail: "x" } });
    await toConsent();
    await pay();
    expect(await screen.findByText("Por ahora no se puede pedir el pago al celular. Paga con el QR desde otro celular o con tu app del banco.")).toBeTruthy();
    expect(screen.getByRole("img", { name: /código qr/i })).toBeTruthy();
    expect(screen.queryByLabelText(/celular/i)).toBeNull();
  });

  it("ningun_texto_dice_422_429_push_ni_token", async () => {
    serve({ status: 422, body: { detail: "El celular debe tener 10 dígitos, sin espacios ni lada" } });
    await toConsent();
    await pay();
    await screen.findByRole("alert");
    expect(document.body.textContent).not.toMatch(/\b(422|429|push|token)\b/i);
    fireEvent.click(screen.getByRole("button", { name: /cambiar/i }));
  });
});

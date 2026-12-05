import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import Overpayment from "./Overpayment";

const item = { folio: "ref-example", amount_cents: 1234, status: "En revisión por el equipo", whatsapp_url: null };
afterEach(() => vi.unstubAllGlobals());

it("tarjeta_muestra_el_texto_exacto", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ items: [item] }))));
  render(<Overpayment businessId="mine" />);
  expect(await screen.findByRole("heading", { name: "Tu cliente pagó dos veces." })).toBeInTheDocument();
  expect(screen.getByText("Tu venta cuenta una sola vez ($12.34). El dinero de más no es tuyo y tú no lo devuelves: nosotros lo regresamos. Tú no tienes que hacer nada.")).toBeInTheDocument();
  expect(screen.getByText("Folio: ref-example")).toBeInTheDocument();
  expect(screen.getByText("Estado: En revisión por el equipo")).toBeInTheDocument();
});

it("sin_team_whatsapp_no_hay_boton", async () => {
  const fetcher = vi.fn(async () => new Response(JSON.stringify({ items: [item] })));
  vi.stubGlobal("fetch", fetcher);
  render(<Overpayment businessId="mine" />);
  await screen.findByText("Folio: ref-example");
  expect(screen.queryByRole("link", { name: "Avisar al equipo por WhatsApp" })).not.toBeInTheDocument();
});

it("configured_whatsapp_link_and_business_switch", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ items: [{ ...item, whatsapp_url: "https://wa.me/525500000000?text=folio" }] }))));
  const view = render(<Overpayment businessId="mine" />);
  expect(await screen.findByRole("link", { name: "Avisar al equipo por WhatsApp" })).toHaveAttribute("href", "https://wa.me/525500000000?text=folio");
  view.rerender(<Overpayment businessId="rosa" />);
  expect(screen.queryByText("Folio: ref-example")).not.toBeInTheDocument();
});

it("ignores_stale_response_after_business_switch", async () => {
  let finish!: (value: Response) => void;
  const fetcher = vi.fn(() => new Promise<Response>((resolve) => { finish = resolve; }));
  vi.stubGlobal("fetch", fetcher);
  const view = render(<Overpayment businessId="mine" />);
  await waitFor(() => expect(fetcher).toHaveBeenCalled());
  view.rerender(<Overpayment businessId="rosa" />);
  finish(new Response(JSON.stringify({ items: [item] })));
  await waitFor(() => expect(screen.queryByText("Folio: ref-example")).not.toBeInTheDocument());
});

it("shows_loading_error_and_retry_without_disclosing_notices", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 503 })));
  render(<Overpayment businessId="mine" />);
  expect(screen.queryByText("Revisando pagos adicionales…")).toBeInTheDocument();
  expect(await screen.findByText("No pudimos revisar los pagos adicionales.")).toBeInTheDocument();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ items: [item] }))));
  await userEvent.click(screen.getByRole("button", { name: "Reintentar revisión de pagos" }));
  expect(await screen.findByText("Folio: ref-example")).toBeInTheDocument();
});

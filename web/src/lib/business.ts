// The active business ("puesto activo"): the one saved by the sign-up in this browser, else the demo business.
import { api, ApiError } from "./api";
import type { Business } from "./types";

export const BUSINESS_KEY = "negosocios.business_id";
export const DEMO_BUSINESS_ID = "rosa";

export function getBusinessId(): string | null {
  try {
    return localStorage.getItem(BUSINESS_KEY);
  } catch {
    return null;
  }
}

export const MINE_KEY = "negosocios.businesses";
export const DEMO_BUSINESS_NAME = "Tacos de Doña Rosa (demo)";
export const BUSINESS_CHANGED = "negosocios:business-changed";
export interface MyBusiness { id: string; name: string }

const changed = () => window.dispatchEvent(new Event(BUSINESS_CHANGED));

// The businesses registered in this browser (the demo one is not stored: it is the fallback).
export function listMyBusinesses(): MyBusiness[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((b): b is MyBusiness => typeof b?.id === "string" && typeof b?.name === "string") : [];
  } catch {
    return [];
  }
}

// Saves a freshly registered business, remembers it in "Mis puestos" and makes it the active one.
export function saveBusinessId(id: string, name?: string): void {
  try {
    localStorage.setItem(BUSINESS_KEY, id);
    if (name !== undefined) {
      const rest = listMyBusinesses().filter((b) => b.id !== id);
      localStorage.setItem(MINE_KEY, JSON.stringify([...rest, { id, name }]));
    }
  } catch {
    /* storage blocked: the sign-up still worked for this session */
  }
  changed();
}

// null = the demo business: every screen already falls back to it when getBusinessId() is null.
export function setActiveBusiness(id: string | null): void {
  try {
    if (id === null) localStorage.removeItem(BUSINESS_KEY);
    else localStorage.setItem(BUSINESS_KEY, id);
  } catch {
    /* storage blocked */
  }
  changed();
}

// Name of the active business for the header.
export function activeBusinessName(): string {
  const id = getBusinessId();
  return (id && listMyBusinesses().find((b) => b.id === id)?.name) || DEMO_BUSINESS_NAME;
}

// Run once at start: a saved business that the server no longer knows (a redeploy resets the database) is dropped,
// so from then on getBusinessId() is either a business that exists or null (= the demo one) for every screen.
export async function validateSavedBusiness(): Promise<void> {
  const saved = getBusinessId();
  if (!saved) return;
  try {
    await api<Business>(`/businesses/${encodeURIComponent(saved)}`);
  } catch (error) {
    // Only a "not found" clears it: a network blip must not wipe the owner's puesto.
    if (!(error instanceof Error && error.message.startsWith("404"))) return;
    try {
      localStorage.removeItem(BUSINESS_KEY);
      localStorage.setItem(MINE_KEY, JSON.stringify(listMyBusinesses().filter((b) => b.id !== saved)));
    } catch {
      /* ignore */
    }
    changed();
  }
}

// Saved business if it still exists on the server (a restarted database loses it), else the demo one.
// `gone` = the server said 404: the fallback to the demo is never silent, the screen explains it.
export async function resolveActiveBusiness(): Promise<{ id: string; name: string | null; gone?: boolean }> {
  const saved = getBusinessId();
  if (saved) {
    try {
      const business = await api<Business>(`/businesses/${encodeURIComponent(saved)}`);
      return { id: business.id, name: business.name };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return { id: DEMO_BUSINESS_ID, name: null, gone: true };
    }
  }
  return { id: DEMO_BUSINESS_ID, name: null };
}

export interface OwnerStatus { protected: boolean; is_owner: boolean }

export const getOwnerStatus = (id: string) => api<OwnerStatus>(`/businesses/${encodeURIComponent(id)}/owner-status`);
export const claimBusiness = (id: string) => api<OwnerStatus>(`/businesses/${encodeURIComponent(id)}/claim`, { method: "POST" });

export const DEMO_NOTE = "Es una demo: si la app se actualiza o se duerme, tu puesto se borra y hay que crearlo otra vez.";
const OWNER_TEXTS: Record<number, string> = {
  401: "Solo el dueño del puesto puede hacer esto, desde el celular donde lo creó. Si cambiaste de celular, toca «Crear mi negocio» y arma tu puesto otra vez.",
  403: "Este puesto es de otra persona. Abre el tuyo desde el celular donde lo creaste.",
  404: "No encontramos tu puesto: la demo se reinició y tu puesto se borró. Toca «Crear mi negocio» para armarlo otra vez (tarda un minuto).",
  409: "Este puesto ya está protegido. Si es tuyo, ábrelo desde el celular donde lo protegiste.",
  429: "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar.",
};
const DEMO_FORBIDDEN = "Este es el puesto de ejemplo. Aquí no se puede cambiar eso. Crea el tuyo.";

/** The sentence the owner reads for a 401/403/404/409/429 (never the server's raw detail); null for other errors. */
export function ownerErrorText(error: unknown, businessId: string): string | null {
  if (!(error instanceof ApiError)) return null;
  if (error.status === 403 && businessId === DEMO_BUSINESS_ID) return DEMO_FORBIDDEN;
  return OWNER_TEXTS[error.status] ?? null;
}

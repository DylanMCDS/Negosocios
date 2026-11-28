// The role the person picked on the landing ("negocio" or "cliente"), remembered in this browser. No accounts.
export type Role = "negocio" | "cliente";
export const ROLE_KEY = "negosocios.role";
export const GUIDE_KEY = "negosocios.guide.";

export function getRole(): Role | null {
  try {
    const v = localStorage.getItem(ROLE_KEY);
    return v === "negocio" || v === "cliente" ? v : null;
  } catch {
    return null;
  }
}

export function setRole(role: Role): void {
  try {
    localStorage.setItem(ROLE_KEY, role);
  } catch {
    /* storage blocked: the choice only lasts this session */
  }
}

// Menu groups, the chosen role's first; the other one is kept, never hidden.
export function groupOrder(role: Role | null): Array<"negocio" | "clientes"> {
  return role === "cliente" ? ["clientes", "negocio"] : ["negocio", "clientes"];
}

export function guideDismissed(role: Role): boolean {
  try {
    return localStorage.getItem(GUIDE_KEY + role) === "1";
  } catch {
    return false;
  }
}

export function dismissGuide(role: Role): void {
  try {
    localStorage.setItem(GUIDE_KEY + role, "1");
  } catch {
    /* storage blocked */
  }
}

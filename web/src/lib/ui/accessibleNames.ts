/* Test helper: lists interactive controls with no accessible name (text, aria-label, aria-labelledby, label, alt, title).
   Written with plain DOM queries so no accessibility library is needed. */
const INTERACTIVE = 'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="slider"], [role="img"][tabindex]';
const GENERIC = /^(button|marker|link|image|img|icon|undefined|null)$/i;

function isHidden(el: Element): boolean {
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (node.hasAttribute("hidden") || node.getAttribute("aria-hidden") === "true") return true;
    if (node instanceof HTMLElement && (node.style.display === "none" || node.style.visibility === "hidden")) return true;
  }
  return false;
}

export function accessibleName(el: Element): string {
  const by = el.getAttribute("aria-labelledby");
  if (by) {
    const text = by.split(/\s+/).map((id) => el.ownerDocument.getElementById(id)?.textContent ?? "").join(" ").trim();
    if (text) return text;
  }
  const aria = el.getAttribute("aria-label")?.trim();
  if (aria) return aria;
  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
    const labels = Array.from(el.labels ?? []).map((l) => l.textContent ?? "").join(" ").trim();
    if (labels) return labels;
    if (el instanceof HTMLInputElement && ["button", "submit", "reset"].includes(el.type) && el.value) return el.value;
    return el.getAttribute("title")?.trim() ?? "";
  }
  const text = (el.textContent ?? "").trim();
  if (text) return text;
  const alt = el.querySelector("img[alt]")?.getAttribute("alt")?.trim();
  if (alt) return alt;
  const svgTitle = el.querySelector("svg title")?.textContent?.trim();
  return svgTitle || el.getAttribute("title")?.trim() || "";
}

/** Returns a description of every visible interactive control whose name is empty or generic. Empty list = pass. */
export function unnamedControls(root: ParentNode = document.body): string[] {
  return Array.from(root.querySelectorAll(INTERACTIVE))
    .filter((el) => !isHidden(el))
    .filter((el) => { const n = accessibleName(el); return !n || GENERIC.test(n); })
    .map((el) => `${el.tagName.toLowerCase()}${el.getAttribute("class") ? `.${el.getAttribute("class")!.split(/\s+/)[0]}` : ""}: "${(el.outerHTML).slice(0, 100)}"`);
}

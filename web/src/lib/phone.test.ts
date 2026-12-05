import { describe, expect, it } from "vitest";
import { formatPhone, normalizePhone } from "./phone";

describe("phone", () => {
  it("normaliza_numero_con_lada", () => {
    expect(normalizePhone("5512345678")).toBe("5512345678");
    expect(normalizePhone("55 1234 5678")).toBe("5512345678");
    expect(normalizePhone("+52 55 1234 5678")).toBe("5512345678");
    expect(normalizePhone("52 55 1234 5678")).toBe("5512345678");
    expect(normalizePhone("+52 1 55 1234 5678")).toBe("5512345678");
    expect(normalizePhone("(55) 1234-5678")).toBe("5512345678");
    expect(normalizePhone("55 1234 567")).toBeNull();
    expect(normalizePhone("55 1234 56789")).toBeNull();
    expect(normalizePhone("hola")).toBeNull();
    expect(normalizePhone("")).toBeNull();
    expect(formatPhone("5512345678")).toBe("55 1234 5678");
  });
});

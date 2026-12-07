import { describe, expect, it } from "vitest";

import { falaDaDuda } from "@/features/review/duda-fala";

const p = (text: string) => ({ type: "paragraph" as const, content: [{ type: "text" as const, text }] });

describe("falaDaDuda", () => {
  it("lê a linha Duda: do verso", () => {
    expect(falaDaDuda([p("B) sulfato"), p("Duda: “a pista estava aqui: PA 160x110”")])).toBe("A pista estava aqui: PA 160x110");
  });
  it("acha a linha dentro de parágrafo com quebras", () => {
    expect(falaDaDuda([p("B) sulfato\nDuda: olha a PA")])).toBe("Olha a PA");
  });
  it("sem linha da Duda, sem fala", () => {
    expect(falaDaDuda([p("B) sulfato"), p("Fonte: UERJ")])).toBeNull();
  });
});

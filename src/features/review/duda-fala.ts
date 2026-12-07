// Fala da Duda na revisão: só a linha "Duda: …" que já está no verso do card
// (o Mentor a coloca no card sugerido, com a pista literal da questão oficial).
// Card sem essa linha não ganha fala: nada é redigido aqui.
import type { Block } from "@/lib/content/schema";

type Inline = { type: string; text?: string; content?: { text: string }[] };

function textoDe(content: readonly Inline[]): string {
  return content.map((i) => (i.type === "text" ? (i.text ?? "") : i.type === "cloze" ? (i.content ?? []).map((c) => c.text).join("") : "")).join("");
}

function* paragrafos(blocks: readonly Block<Inline>[]): Generator<string> {
  for (const b of blocks) {
    if (b.type === "paragraph") yield textoDe(b.content);
    else if (b.type === "list") for (const it of b.items) yield* paragrafos(it.blocks);
    else if (b.type === "callout") yield* paragrafos(b.content);
  }
}

const PREFIXO = /^\s*Duda\s*:\s*/i;

export function falaDaDuda(back: readonly Block<Inline>[]): string | null {
  for (const p of paragrafos(back)) {
    for (const linha of p.split("\n")) {
      if (!PREFIXO.test(linha)) continue;
      const fala = linha.replace(PREFIXO, "").trim().replace(/^[“"]|[”"]$/g, "").trim();
      if (fala.length >= 3) return fala.charAt(0).toUpperCase() + fala.slice(1);
    }
  }
  return null;
}

"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const CSS = `
@keyframes duda-respira { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
.duda-respira { animation: duda-respira 4.5s ease-in-out infinite; }
@keyframes duda-fala { from { opacity: 0; transform: translateY(6px) scale(.97) } to { opacity: 1; transform: none } }
.duda-fala { animation: duda-fala .22s cubic-bezier(.2,.8,.2,1) .18s both; }
@media (prefers-reduced-motion: reduce) { .duda-respira { animation: none } }
`;

/**
 * A Duda (R2 do Mentor) entra pela borda quando o verso traz a fala dela,
 * fala e sai. Por cima de tudo, sem capturar toque: nunca bloqueia a avaliação.
 */
export function DudaLivre({ texto, chave }: { texto: string; chave: string }) {
  const [estado, setEstado] = useState<"fora" | "dentro">("fora");
  let h = 0;
  for (let i = 0; i < chave.length; i++) h = (h * 31 + chave.charCodeAt(i)) >>> 0;
  const direita = h % 2 === 1;
  const gesto = h % 3 === 0 ? "ouvindo" : "conversando";

  useEffect(() => {
    const entra = window.setTimeout(() => setEstado("dentro"), 250);
    const sai = window.setTimeout(() => setEstado("fora"), 250 + Math.min(7500, Math.max(4000, 2400 + texto.length * 45)));
    return () => {
      window.clearTimeout(entra);
      window.clearTimeout(sai);
    };
  }, [texto, chave]);

  const fora = estado === "fora";
  // Portal no body: o card de revisão tem transform (tilt), que viraria o
  // bloco de contenção do position: fixed e prenderia a Duda dentro dele.
  if (typeof document === "undefined") return null;
  const desloca = fora ? (direita ? "translateX(115%)" : "translateX(-115%)") : direita ? "translateX(10%)" : "translateX(-10%)";
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+120px)] z-50 mx-auto h-[190px] w-full max-w-[560px]" aria-live="polite">
      <style>{CSS}</style>
      <div
        className={`absolute bottom-0 ${direita ? "right-0" : "left-0"} transition-[transform,opacity] ${fora ? "duration-200 ease-in" : "duration-500 ease-[cubic-bezier(.2,.9,.25,1.15)]"} motion-reduce:transition-opacity`}
        style={{ transform: desloca, opacity: fora ? 0 : 1 }}
      >
        <div className="duda-respira relative h-[190px] w-[142px] [mask-image:linear-gradient(to_bottom,black_72%,transparent)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- WebP animado não passa pelo otimizador */}
          <img src={`/duda/${gesto}.webp`} alt="Duda" className="absolute inset-0 h-full w-full object-contain object-bottom motion-reduce:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element -- quadro parado para quem pede menos movimento */}
          <img src={`/duda/parado/${gesto}.webp`} alt="" className="absolute inset-0 hidden h-full w-full object-contain object-bottom motion-reduce:block" />
        </div>
      </div>
      {!fora && (
        <div
          className={`duda-fala absolute top-2 ${direita ? "right-[124px]" : "left-[124px]"} max-w-[min(260px,calc(100vw-150px))] border-2 border-divider bg-background px-3 py-2 text-left shadow-lg`}
        >
          <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-primary-text">Duda · R2</span>
          <span className="mt-0.5 block text-[14px] font-normal leading-snug">{texto}</span>
        </div>
      )}
    </div>,
    document.body,
  );
}

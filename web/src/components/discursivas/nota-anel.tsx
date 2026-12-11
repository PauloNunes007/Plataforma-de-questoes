import { faixaDaNota, formatarNota } from "@/lib/discursivas/tipos";

// Anel de nota (0–max). Tamanho fixo por prop — o anel do resultado é grande,
// o do cartão do catálogo é um selo. Cores da paleta da marca, que já passam
// AA nos dois temas (ver globals.css).
const COR = {
  verde: "var(--color-questly-green)",
  ouro: "var(--color-questly-gold)",
  vermelho: "var(--color-questly-red)",
} as const;

export function NotaAnel({
  nota,
  max,
  tamanho = 120,
  espessura,
  mostrarMax = true,
}: {
  nota: number;
  max: number;
  tamanho?: number;
  espessura?: number;
  mostrarMax?: boolean;
}) {
  const e = espessura ?? Math.max(4, Math.round(tamanho / 11));
  const r = (tamanho - e) / 2;
  const c = 2 * Math.PI * r;
  const f = max > 0 ? Math.min(1, Math.max(0, nota / max)) : 0;
  const { tom } = faixaDaNota(nota, max);
  const grande = tamanho >= 90;

  return (
    <div className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} className="-rotate-90" aria-hidden>
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" stroke="currentColor" strokeWidth={e} className="text-muted" />
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={r}
          fill="none"
          stroke={COR[tom]}
          strokeWidth={e}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - f)}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span
          className={`font-heading font-semibold tabular-nums ${grande ? "text-[30px]" : "text-[12px]"}`}
          style={{ color: COR[tom] }}
        >
          {formatarNota(nota)}
        </span>
        {mostrarMax && grande && (
          <span className="mt-1 text-[11px] font-medium text-muted-foreground">de {formatarNota(max)}</span>
        )}
      </div>
      <span className="sr-only">
        Nota {formatarNota(nota)} de {formatarNota(max)}
      </span>
    </div>
  );
}

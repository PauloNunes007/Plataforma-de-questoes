import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";
import { lerPeriodo, pct } from "@/lib/retrospectiva/calc";
import { carregarRetrospectiva } from "@/lib/retrospectiva/dados";

// Imagem da retrospectiva pra compartilhar nos stories (1080×1920). Gerada no
// servidor a partir dos MESMOS números da tela, recomputados do banco — a
// imagem nunca mostra um número que o aluno digitou. Só o próprio aluno
// consegue gerar a dele (sessão por cookie; o proxy já barra quem não logou).

export const runtime = "nodejs";

export async function GET(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Não autorizado", { status: 401 });

  const periodo = lerPeriodo(new URL(req.url).searchParams.get("periodo"));
  const r = await carregarRetrospectiva(supabase, user.id, periodo);

  const numeros: [string, string][] = [
    [r.questoes.toLocaleString("pt-BR"), "questões resolvidas"],
    [pct(r.taxa), "de acerto"],
    [String(r.diasEstudados), "dias de estudo"],
    [String(r.maiorSequencia), "dias seguidos (recorde)"],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "120px 96px",
          color: "white",
          background: "linear-gradient(160deg, #1f1546 0%, #3b2477 55%, #5b3fc4 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, letterSpacing: 6, textTransform: "uppercase", opacity: 0.75 }}>
          Retrospectiva {periodo.rotulo}
        </div>
        <div style={{ display: "flex", fontSize: 56, marginTop: 28, opacity: 0.9 }}>{r.nome}</div>
        <div style={{ display: "flex", fontSize: 112, fontWeight: 700, marginTop: 24, lineHeight: 1.05 }}>
          {r.arquetipo.nome}
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 28, opacity: 0.85, lineHeight: 1.3 }}>
          {r.arquetipo.frase}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 90, gap: 32 }}>
          {numeros.map(([v, k]) => (
            <div
              key={k}
              style={{
                display: "flex",
                flexDirection: "column",
                width: 428,
                padding: "40px 44px",
                borderRadius: 40,
                background: "rgba(255,255,255,0.1)",
              }}
            >
              <div style={{ display: "flex", fontSize: 96, fontWeight: 700, lineHeight: 1 }}>{v}</div>
              <div style={{ display: "flex", fontSize: 32, marginTop: 16, opacity: 0.8 }}>{k}</div>
            </div>
          ))}
        </div>

        {r.materias[0] && (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 64 }}>
            <div style={{ display: "flex", fontSize: 32, opacity: 0.75 }}>Matéria do semestre</div>
            <div style={{ display: "flex", fontSize: 60, fontWeight: 700, marginTop: 8 }}>{r.materias[0].nome}</div>
          </div>
        )}

        <div style={{ display: "flex", flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 36 }}>
          <div style={{ display: "flex", fontWeight: 700 }}>Expectrum</div>
          <div style={{ display: "flex", opacity: 0.75 }}>expectrum.com.br</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}

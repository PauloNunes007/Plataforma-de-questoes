import "server-only";

// Notificação da turma: Web Push pros aparelhos inscritos dos membros (a
// mesma infraestrutura do lembrete de ofensiva — push_subscriptions). Dentro
// do app, o aviso é o contador de novidades do cartão da turma, que sai de
// turma_leituras na leitura; não há tabela de notificação a manter.
//
// Nunca derruba quem chamou: publicar um aviso não pode falhar porque o
// serviço de push está fora do ar. Sem chaves VAPID vira no-op.

import { createAdminClient } from "@/lib/supabase/admin";
import { enviarPushParaAluno, pushConfigurado, type InscricaoPush } from "@/lib/push/enviar";

const MAX_DESTINOS = 300;

export async function notificarTurma(
  turmaId: string,
  autorId: string,
  msg: { titulo: string; corpo: string },
  opcoes: { soMonitores?: boolean; soUsuarios?: string[] } = {},
): Promise<void> {
  if (!pushConfigurado()) return;
  try {
    const admin = createAdminClient();
    const { data: turma } = await admin.from("turmas").select("nome, dono_id").eq("id", turmaId).maybeSingle();
    if (!turma) return;

    let destinos: string[];
    if (opcoes.soUsuarios) {
      destinos = opcoes.soUsuarios;
    } else {
      let q = admin.from("turma_membros").select("user_id").eq("turma_id", turmaId);
      if (opcoes.soMonitores) q = q.eq("papel", "monitor");
      const { data: membros } = await q;
      destinos = [turma.dono_id as string, ...((membros as { user_id: string }[] | null) ?? []).map((m) => m.user_id)];
    }
    destinos = [...new Set(destinos)].filter((id) => id && id !== autorId).slice(0, MAX_DESTINOS);
    if (destinos.length === 0) return;

    const { data: subs } = await admin
      .from("push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth")
      .in("user_id", destinos);
    const porAluno = new Map<string, InscricaoPush[]>();
    for (const s of (subs as (InscricaoPush & { user_id: string })[] | null) ?? []) {
      const arr = porAluno.get(s.user_id) ?? [];
      arr.push({ id: s.id, endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth });
      porAluno.set(s.user_id, arr);
    }
    const payload = {
      titulo: `${turma.nome} · ${msg.titulo}`.slice(0, 90),
      corpo: msg.corpo.slice(0, 160),
      url: `/turmas/${turmaId}`,
      tag: `turma-${turmaId}`,
    };
    await Promise.allSettled([...porAluno.values()].map((insc) => enviarPushParaAluno(admin, insc, payload)));
  } catch (e) {
    console.error("[turmas] notificar:", e);
  }
}

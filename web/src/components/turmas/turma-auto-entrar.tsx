"use client";

// Entrada automática na turma: /turmas/entrar/[codigo] guardou o código num
// cookie porque o aluno ainda não tinha conta. Roda no layout protegido, na
// primeira tela logada — mesmo padrão do ConviteAutoResgate do cupom. Sem
// cookie (quase sempre), não faz nada.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, X } from "lucide-react";
import { entrarTurmaAction } from "@/lib/turmas/actions";

export const COOKIE_TURMA = "expectrum_turma";

function lerCookie(nome: string): string | null {
  try {
    for (const parte of document.cookie.split(";")) {
      const p = parte.trim();
      if (p.startsWith(nome + "=")) return decodeURIComponent(p.slice(nome.length + 1));
    }
  } catch {
    /* cookies bloqueados */
  }
  return null;
}

export function TurmaAutoEntrar() {
  const jaTentou = useRef(false);
  const [turmaId, setTurmaId] = useState<string | null>(null);

  useEffect(() => {
    if (jaTentou.current) return;
    jaTentou.current = true;
    const codigo = lerCookie(COOKIE_TURMA);
    if (!codigo) return;
    // Apaga antes: uma tentativa por convite (o link continua valendo à mão).
    document.cookie = `${COOKIE_TURMA}=; path=/; max-age=0; samesite=lax`;
    (async () => {
      const r = await entrarTurmaAction(codigo);
      if (r.ok && r.id) setTurmaId(r.id);
    })();
  }, []);

  return (
    <AnimatePresence>
      {turmaId && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          role="status"
          className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-sm lg:bottom-6"
        >
          <div className="surface flex items-start gap-3 rounded-2xl px-4 py-3.5 shadow-lg">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-questly-green/15 text-questly-green-dark">
              <GraduationCap size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold">Você entrou na turma!</p>
              <Link href={`/turmas/${turmaId}`} className="text-[12.5px] font-semibold text-questly-green-dark underline-offset-2 hover:underline">
                Ver listas e avisos
              </Link>
            </div>
            <button type="button" onClick={() => setTurmaId(null)} aria-label="Fechar aviso" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
              <X size={15} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

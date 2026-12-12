"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { MoreHorizontal, X } from "lucide-react";
import { MAIS_MOBILE_ITENS, NAV_ITEMS, type NavItem } from "@/components/nav-items";
import { NavLink, NavProgresso, useAbaAtiva } from "@/components/nav-link";

// Substitui a Sidebar em telas < lg (a maioria dos alunos usa celular —
// ver web/CLAUDE.md). Barra fixa no rodapé com blur, alvo de toque de
// ~56px por aba, `env(safe-area-inset-bottom)` pra faixa de gestos do
// iPhone.
//
// 2026-12-12: 5 abas + "Mais". O "Mais" abre uma folha com o resto da
// navegação (trilha, discursivas, matérias, formulário, retrospectiva,
// ajustes) — antes a barra tinha 6 links fixos e Turmas não cabia.
export function MobileBottomNav() {
  const [maisAberto, setMaisAberto] = useState(false);
  const pathname = usePathname();
  const maisAtivo = MAIS_MOBILE_ITENS.some((i) => pathname === i.href || pathname.startsWith(i.href + "/"));

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-background/85 backdrop-blur-xl lg:hidden print:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {NAV_ITEMS.map((item) => (
          <AbaMobile key={item.href} item={item} />
        ))}
        <button
          type="button"
          onClick={() => setMaisAberto(true)}
          aria-expanded={maisAberto}
          className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            maisAtivo ? "text-questly-green" : "text-muted-foreground"
          }`}
        >
          {maisAtivo && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-questly-green" />}
          <MoreHorizontal size={21} strokeWidth={maisAtivo ? 2 : 1.75} />
          Mais
        </button>
      </nav>

      <AnimatePresence>
        {maisAberto && (
          <div className="fixed inset-0 z-50 lg:hidden print:hidden">
            <motion.button
              type="button"
              aria-label="Fechar"
              onClick={() => setMaisAberto(false)}
              className="absolute inset-0 bg-black/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              role="dialog"
              aria-label="Mais opções"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-border bg-card px-4 pt-3 shadow-2xl"
              style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom))" }}
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted-foreground/30" />
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[15px] font-semibold">Mais</p>
                <button
                  type="button"
                  onClick={() => setMaisAberto(false)}
                  aria-label="Fechar"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MAIS_MOBILE_ITENS.map((item) => {
                  const Icon = item.icon;
                  const ativo = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMaisAberto(false)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-center text-[12.5px] font-semibold transition-colors ${
                        ativo
                          ? "border-questly-green/50 bg-questly-green-light text-questly-green-dark"
                          : "border-border bg-background hover:border-questly-green/40"
                      }`}
                    >
                      <Icon size={22} strokeWidth={1.9} />
                      {item.mobileLabel}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function AbaMobile({ item }: { item: NavItem }) {
  const active = useAbaAtiva(item.href);
  const Icon = item.icon;

  return (
    <NavLink
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
        active ? "text-questly-green" : "text-muted-foreground"
      }`}
    >
      {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-questly-green" />}
      <Icon size={21} strokeWidth={active ? 2 : 1.75} />
      {item.mobileLabel}
      <NavProgresso className="text-questly-green" />
    </NavLink>
  );
}

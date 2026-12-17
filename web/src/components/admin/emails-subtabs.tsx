"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, PenLine, Sparkles, type LucideIcon } from "lucide-react";

// As três telas de e-mail do admin. A exata do /admin/emails não usa
// startsWith, senão ela acenderia junto com as outras duas.
const ABAS: { href: string; label: string; icon: LucideIcon; exata?: boolean }[] = [
  { href: "/admin/emails", label: "Campanha livre", icon: PenLine, exata: true },
  { href: "/admin/emails/retrospectiva", label: "Retrospectiva", icon: Sparkles },
  { href: "/admin/emails/acompanhamento", label: "Quem abriu", icon: BarChart3 },
];

export function EmailsSubTabs() {
  const pathname = usePathname();
  return (
    <nav className="mb-6 flex flex-wrap gap-1.5" aria-label="E-mails">
      {ABAS.map((aba) => {
        const ativo = aba.exata ? pathname === aba.href : pathname.startsWith(aba.href);
        const Icon = aba.icon;
        return (
          <Link
            key={aba.href}
            href={aba.href}
            aria-current={ativo ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
              ativo
                ? "border-questly-purple/40 bg-questly-purple/12 text-questly-purple"
                : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon size={14} strokeWidth={2.1} />
            {aba.label}
          </Link>
        );
      })}
    </nav>
  );
}

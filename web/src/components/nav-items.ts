// Compartilhado entre TopNav (desktop) e MobileBottomNav (mobile) — mesma
// navegação, duas apresentações. `mobileLabel` é mais curto pra caber nas
// abas da barra inferior sem quebrar linha. Ícones: Lucide (SVG), nunca
// emoji — regra do design system (redesign 2026-07).
import {
  LayoutDashboard,
  Layers,
  Map,
  Trophy,
  Settings,
  FileText,
  GraduationCap,
  PenLine,
  Users,
  Sigma,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  mobileLabel: string;
  icon: LucideIcon;
};

// "Minhas matérias" (faltas + notas, 2026-09-17) — definida antes de
// NAV_ITEMS porque agora entra nela também (2026-09-18: o plano de "chega
// pelo menu da conta" deixava a aba efetivamente invisível no celular/iPad —
// o aluno via a tela só no desktop, onde a barra horizontal lista tudo).
export const MATERIAS_NAV: NavItem = {
  href: "/materias",
  label: "Matérias",
  mobileLabel: "Matérias",
  icon: GraduationCap,
};

// 2026-12-12: a navegação passou a ter PRINCIPAL + "Mais". Com Discursivas e
// Turmas o header do desktop chegou a 9 links e o celular não tinha onde pôr
// Turmas. Regra: fica na barra o que o aluno abre toda semana; o resto mora
// no "Mais" (folha no celular, menu no desktop), sem sumir de lugar nenhum.

// Barra inferior do mobile: 5 abas + o botão "Mais" (desenhado à parte em
// mobile-bottom-nav.tsx, porque não é link).
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Início", mobileLabel: "Início", icon: LayoutDashboard },
  { href: "/questoes", label: "Questões", mobileLabel: "Questões", icon: Layers },
  { href: "/simulados", label: "Simulados", mobileLabel: "Simulados", icon: FileText },
  { href: "/turmas", label: "Turmas", mobileLabel: "Turmas", icon: Users },
  { href: "/ranking", label: "Ranking", mobileLabel: "Ranking", icon: Trophy },
] as const;

// Header horizontal do desktop.
export const TOP_NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Início", mobileLabel: "Início", icon: LayoutDashboard },
  { href: "/questoes", label: "Questões", mobileLabel: "Questões", icon: Layers },
  { href: "/discursivas", label: "Discursivas", mobileLabel: "Discursivas", icon: PenLine },
  { href: "/simulados", label: "Simulados", mobileLabel: "Simulados", icon: FileText },
  { href: "/turmas", label: "Turmas", mobileLabel: "Turmas", icon: Users },
  { href: "/ranking", label: "Ranking", mobileLabel: "Ranking", icon: Trophy },
] as const;

// O que mora no "Mais". No celular entra também o que o desktop já mostra
// na barra (Discursivas), porque lá a barra tem só 5 abas.
export const MAIS_NAV_ITEMS: readonly NavItem[] = [
  { href: "/trilha", label: "Minha trilha", mobileLabel: "Trilha", icon: Map },
  MATERIAS_NAV,
  { href: "/formulario", label: "Formulário", mobileLabel: "Formulário", icon: Sigma },
  { href: "/retrospectiva", label: "Retrospectiva", mobileLabel: "Retrospectiva", icon: Sparkles },
] as const;

export const MAIS_MOBILE_ITENS: readonly NavItem[] = [
  { href: "/discursivas", label: "Discursivas", mobileLabel: "Discursivas", icon: PenLine },
  ...MAIS_NAV_ITEMS,
  { href: "/configuracoes", label: "Ajustes", mobileLabel: "Ajustes", icon: Settings },
] as const;
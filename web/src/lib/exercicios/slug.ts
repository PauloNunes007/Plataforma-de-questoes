// Slugs das páginas públicas de exercícios (/exercicios/*). Puro: usado pelas
// páginas, pelo sitemap e pelos links entre elas — se cada um fizesse a própria
// conta, um acento tratado diferente viraria 404 numa URL que o Google já tem.

const UUID_FIM = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

/** "Cálculo I" → "calculo-i" */
export function slugificar(texto: string, max = 80): string {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

/** Texto do enunciado sem LaTeX, imagem nem markdown — pra slug e pra meta description. */
export function textoPlano(enunciado: string): string {
  return String(enunciado || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]/g, " ")
    .replace(/\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)/g, (_m, a, b) => ` ${limparLatex(a ?? b ?? "")} `)
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Fórmula curta e legível em texto ("x^2 + 1" fica, "\frac{a}{b}" vira "a/b"). */
const SIMBOLOS: Record<string, string> = {
  to: "→", infty: "∞", pi: "π", theta: "θ", alpha: "α", beta: "β", lambda: "λ", mu: "μ",
  omega: "ω", sigma: "σ", Delta: "Δ", delta: "δ", cdot: "·", times: "×", leq: "≤", geq: "≥",
  le: "≤", ge: "≥", neq: "≠", pm: "±", approx: "≈", int: "∫", sum: "Σ", partial: "∂", sqrt: "√",
};

function limparLatex(s: string): string {
  return s
    .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
    .replace(/\\(left|right|displaystyle|mathrm|text|operatorname|,|;|!|quad)/g, " ")
    .replace(/\\([a-zA-Z]+)/g, (_m, nome: string) => ` ${SIMBOLOS[nome] ?? nome} `)
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s([_^])\s?/g, "$1")
    .trim();
}

/** Só as palavras, sem nenhuma fórmula — fórmula vira lixo em URL ("limhto-0-sin-fracpi"). */
function textoSemFormula(enunciado: string): string {
  return String(enunciado || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Slug de uma questão: as primeiras palavras do enunciado + o id (que é o que identifica). */
export function slugDaQuestao(id: string, enunciado: string): string {
  const palavras = slugificar(textoSemFormula(enunciado), 70) || "exercicio";
  return `${palavras}-${id}`;
}

/** Inverso: o id no fim do slug. null = URL fora do formato (vira 404). */
export function idDoSlug(slug: string): string | null {
  const m = UUID_FIM.exec(String(slug || "").trim().toLowerCase());
  return m ? m[1] : null;
}

export function hrefMateria(materiaSlug: string) {
  return `/exercicios/${materiaSlug}`;
}
export function hrefTopico(materiaSlug: string, topicoSlug: string) {
  return `/exercicios/${materiaSlug}/${topicoSlug}`;
}
export function hrefQuestao(materiaSlug: string, topicoSlug: string, id: string, enunciado: string) {
  return `/exercicios/${materiaSlug}/${topicoSlug}/${slugDaQuestao(id, enunciado)}`;
}

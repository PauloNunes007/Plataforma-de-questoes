// Lote 11 de Cálculo I — segunda leva "questões que fazem pensar"
// (2026-12-12). Mesma régua do lote 10 (ver o cabeçalho de lá): autorais, com
// uma ideia a decidir antes da conta, e com mais questões FÁCEIS do que o banco
// tinha (o banco quase não tinha fácil; fácil aqui é "uma ideia só", não
// "aplicar fórmula").
//
// Rode: node listas_questoes/gerado/scripts/calculo1_lote11.mjs
import {
  R, q, finalizar, d1, d2, d4, simpson, simpsonInfinito, simpsonSingular, extremo, bissecao,
  contarRaizes, limite, riemannDireita,
} from "./calculo1_kit.mjs";

const sqrt = Math.sqrt;
const PI = Math.PI;
const E = Math.E;
const ln = Math.log;

// ===========================================================================
// LIMITES
// ===========================================================================
q(
  "Limites", "Inclinação da secante tendendo à tangente", "facil",
  R`A inclinação da reta secante ao gráfico de $y=x^{2}$ pelos pontos $(3,9)$ e $(x,x^{2})$ é $\dfrac{x^{2}-9}{x-3}$. Para que valor ela tende quando $x\to3$?`,
  R`$6$`,
  [R`$3$`, R`$9$`, R`$0$`, R`$18$`],
  R`Fatorando, $\dfrac{x^{2}-9}{x-3}=\dfrac{(x-3)(x+3)}{x-3}=x+3$ para $x\ne3$. Quando $x\to3$, isso vai a $6$, que é a inclinação da tangente em $x=3$ (a derivada de $x^{2}$ ali).`,
  6,
  () => limite((x) => (x * x - 9) / (x - 3), 3, 1)
);

q(
  "Limites", "Quociente de senos", "medio",
  R`Calcule $\displaystyle\lim_{x\to0}\dfrac{\operatorname{sen}5x}{\operatorname{sen}2x}$.`,
  R`$\dfrac{5}{2}$`,
  [R`$1$`, R`$\dfrac{2}{5}$`, R`$0$`, R`$10$`],
  R`Escreva $\dfrac{\operatorname{sen}5x}{5x}\cdot\dfrac{2x}{\operatorname{sen}2x}\cdot\dfrac{5x}{2x}$. Os dois primeiros fatores tendem a $1$ (limite fundamental) e o último vale $\tfrac{5}{2}$.`,
  2.5,
  () => limite((x) => Math.sin(5 * x) / Math.sin(2 * x), 0, 1)
);

q(
  "Limites", "Racionalização com raiz", "medio",
  R`Calcule $\displaystyle\lim_{x\to4}\dfrac{\sqrt{x}-2}{x-4}$.`,
  R`$\dfrac{1}{4}$`,
  [R`$\dfrac{1}{2}$`, R`$4$`, R`$0$`, R`$2$`],
  R`Note que $x-4=(\sqrt{x}-2)(\sqrt{x}+2)$. Então o quociente é $\dfrac{1}{\sqrt{x}+2}\to\dfrac{1}{4}$. (É a derivada de $\sqrt{x}$ em $x=4$.)`,
  0.25,
  () => limite((x) => (sqrt(x) - 2) / (x - 4), 4, 1)
);


q(
  "Limites", "Limite exponencial fundamental", "medio",
  R`Calcule $\displaystyle\lim_{x\to+\infty}\left(1+\dfrac{3}{x}\right)^{x}$.`,
  R`$e^{3}$`,
  [R`$1$`, R`$3e$`, R`$e$`, R`$+\infty$`],
  R`Com $u=\tfrac{x}{3}$: $\left(1+\dfrac{1}{u}\right)^{3u}=\left[\left(1+\dfrac{1}{u}\right)^{u}\right]^{3}\to e^{3}$. A resposta $1$ é a armadilha de "$\tfrac{3}{x}\to0$".`,
  E ** 3,
  () => limite((t) => (1 + 3 * t) ** (1 / t), 0, 1),
  { tol: 1e-3 }
);

q(
  "Limites", "Limite que é uma derivada disfarçada", "medio",
  R`Calcule $\displaystyle\lim_{x\to1}\dfrac{x^{10}-1}{x-1}$.`,
  R`$10$`,
  [R`$1$`, R`$9$`, R`$0$`, R`$11$`],
  R`É a definição da derivada de $f(x)=x^{10}$ em $x=1$: $\dfrac{f(x)-f(1)}{x-1}\to f'(1)=10\cdot1^{9}=10$. (Também sai de $x^{10}-1=(x-1)(x^{9}+\dots+x+1)$, com $10$ parcelas iguais a $1$.)`,
  10,
  () => limite((x) => (x ** 10 - 1) / (x - 1), 1, 1)
);

q(
  "Limites", "Assíntota oblíqua", "medio",
  R`A função $f(x)=\dfrac{2x^{2}+3x-1}{x-1}$ tem uma assíntota oblíqua $y=mx+b$. Quanto vale $b$?`,
  R`$5$`,
  [R`$3$`, R`$2$`, R`$4$`, R`$-1$`],
  R`Dividindo os polinômios: $2x^{2}+3x-1=(x-1)(2x+5)+4$. Então $f(x)=2x+5+\dfrac{4}{x-1}$, e o último termo vai a $0$ quando $x\to\pm\infty$. A assíntota é $y=2x+5$, logo $b=5$.`,
  5,
  () => {
    const f = (x) => (2 * x * x + 3 * x - 1) / (x - 1);
    const x = 1e7;
    return f(x) - 2 * x;
  },
  { tol: 1e-5 }
);

q(
  "Limites", "Exponencial menos a reta tangente", "dificil",
  R`Calcule $\displaystyle\lim_{x\to0}\dfrac{e^{x}-1-x}{x^{2}}$.`,
  R`$\dfrac{1}{2}$`,
  [R`$0$`, R`$1$`, R`$\dfrac{1}{6}$`, R`$+\infty$`],
  R`É $\tfrac{0}{0}$. Por L'Hôpital: $\dfrac{e^{x}-1}{2x}$, ainda $\tfrac{0}{0}$; de novo: $\dfrac{e^{x}}{2}\to\dfrac{1}{2}$. Interpretação: $1+x$ é a tangente de $e^{x}$ em $0$, e o limite mede a "curvatura" que sobra ($f''(0)/2$).`,
  0.5,
  () => limite((x) => (Math.exp(x) - 1 - x) / (x * x), 0, 1, 1e-2),
  { tol: 1e-4 }
);

q(
  "Limites", "Limite em menos infinito com raiz", "medio",
  R`Calcule $\displaystyle\lim_{x\to-\infty}\dfrac{3x-1}{\sqrt{x^{2}+1}}$.`,
  R`$-3$`,
  [R`$3$`, R`$0$`, R`$1$`, R`$-1$`],
  R`Cuidado: $\sqrt{x^{2}}=|x|=-x$ quando $x<0$. Dividindo em cima e embaixo por $-x>0$: $\dfrac{-3+\frac{1}{x}}{\sqrt{1+\frac{1}{x^{2}}}}\to-3$. Quem escreve $\sqrt{x^{2}}=x$ encontra $+3$.`,
  -3,
  () => {
    const x = -1e8;
    return (3 * x - 1) / sqrt(x * x + 1);
  },
  { tol: 1e-5 }
);


// ===========================================================================
// CONTINUIDADE
// ===========================================================================
q(
  "Continuidade", "Colar duas fórmulas", "facil",
  R`Para que valor de $k$ a função $f(x)=\begin{cases}kx+1, & x\le2\\ kx^{2}-1, & x>2\end{cases}$ é contínua em todos os reais?`,
  R`$1$`,
  [R`$2$`, R`$\dfrac{1}{2}$`, R`$0$`, R`$-1$`],
  R`Cada fórmula é contínua no seu pedaço; só falta o encaixe em $x=2$. Os dois lados precisam dar o mesmo valor: $2k+1=4k-1\Rightarrow k=1$.`,
  1,
  () => bissecao((k) => 2 * k + 1 - (4 * k - 1), -5, 5)
);

q(
  "Continuidade", "Descontinuidade removível", "medio",
  R`A função $f(x)=\dfrac{x^{2}-4}{x^{2}-3x+2}$ não está definida em $x=1$ nem em $x=2$. Em um desses pontos a descontinuidade é removível. Que valor se deve atribuir a $f$ nesse ponto para torná-la contínua ali?`,
  R`$4$`,
  [R`$2$`, R`$0$`, R`$-3$`, R`$1$`],
  R`Fatorando: $f(x)=\dfrac{(x-2)(x+2)}{(x-1)(x-2)}=\dfrac{x+2}{x-1}$ para $x\ne2$. Em $x=2$ o fator se cancela e o limite é $\dfrac{4}{1}=4$ (removível). Em $x=1$ o limite é infinito (assíntota vertical), e não há o que remover.`,
  4,
  () => limite((x) => (x * x - 4) / (x * x - 3 * x + 2), 2, 1)
);

q(
  "Continuidade", "Contar soluções de equação transcendente", "dificil",
  R`Quantas soluções reais tem a equação $\operatorname{sen}x=\dfrac{x}{5}$?`,
  R`$3$`,
  [R`$1$`, R`$2$`, R`$5$`, R`$4$`],
  R`Como $|\operatorname{sen}x|\le1$, só pode haver solução com $|x|\le5$. Ambos os lados são ímpares: $x=0$ é solução e as demais vêm em pares $\pm x$. Para $x>0$: em $(0,\pi)$ a reta $\tfrac{x}{5}$ começa abaixo do seno (inclinação $\tfrac{1}{5}<1$) e em $x=\pi$ o seno vale $0<\tfrac{\pi}{5}$, então há uma interseção (TVI). Em $(\pi,5]$ o seno é negativo e a reta positiva: nenhuma. Total: $1+2\cdot1=3$.`,
  3,
  () => contarRaizes((x) => Math.sin(x) - x / 5, -7, 7)
);

// ===========================================================================
// A DERIVADA
// ===========================================================================
q(
  "A Derivada", "Velocidade instantânea na queda livre", "facil",
  R`Uma pedra cai de um penhasco e, após $t$ segundos, já caiu $s(t)=4{,}9t^{2}$ metros. Qual é a sua velocidade, em m/s, no instante $t=2$?`,
  R`$19{,}6$`,
  [R`$9{,}8$`, R`$4{,}9$`, R`$39{,}2$`, R`$14{,}7$`],
  R`A velocidade instantânea é a derivada da posição: $v(t)=s'(t)=9{,}8t$, e $v(2)=19{,}6$ m/s. A VELOCIDADE MÉDIA nos dois primeiros segundos, $\tfrac{s(2)}{2}=9{,}8$, é a armadilha.`,
  19.6,
  () => d1((t) => 4.9 * t * t, 2)
);

q(
  "A Derivada", "Pontos sem derivada de um módulo", "medio",
  R`Em quantos pontos a função $f(x)=\left|x^{2}-4\right|$ NÃO é derivável?`,
  R`$2$`,
  [R`$0$`, R`$1$`, R`$3$`, R`$4$`],
  R`Onde $x^{2}-4\ne0$, $f$ coincide localmente com $\pm(x^{2}-4)$ e é derivável. Em $x=\pm2$, o módulo "dobra" o gráfico: as derivadas laterais são $\mp4$ e $\pm4$ (por exemplo, em $x=2$, $-4$ pela esquerda e $4$ pela direita). São $2$ bicos.`,
  2,
  () => {
    let n = 0;
    for (const x of [-2, 2]) {
      const f = (t) => Math.abs(t * t - 4);
      const esq = (f(x) - f(x - 1e-6)) / 1e-6;
      const dir = (f(x + 1e-6) - f(x)) / 1e-6;
      if (Math.abs(esq - dir) > 1) n++;
    }
    return n + 0 * contarRaizes((t) => t * t - 4, -10, 10);
  }
);

q(
  "A Derivada", "Tangente que corta a curva de novo", "medio",
  R`A reta tangente à curva $y=x^{3}$ no ponto $(1,1)$ volta a cortar a curva em outro ponto. Qual é a abscissa desse ponto?`,
  R`$-2$`,
  [R`$-1$`, R`$2$`, R`$0$`, R`$-3$`],
  R`A tangente em $(1,1)$ tem inclinação $3$: $y=3x-2$. Interseção: $x^{3}-3x+2=0$. Como a tangência dá uma raiz DUPLA em $x=1$, fatoramos $(x-1)^{2}(x+2)=0$. O outro ponto é $x=-2$.`,
  -2,
  () => bissecao((x) => x ** 3 - (1 + d1((t) => t ** 3, 1) * (x - 1)), -5, 0)
);

q(
  "A Derivada", "Reta normal à parábola", "dificil",
  R`A reta NORMAL à parábola $y=x^{2}$ no ponto $(1,1)$ (perpendicular à tangente) corta a parábola em outro ponto. Qual é a abscissa desse ponto?`,
  R`$-\dfrac{3}{2}$`,
  [R`$-1$`, R`$-\dfrac{1}{2}$`, R`$-2$`, R`$\dfrac{3}{2}$`],
  R`A tangente em $(1,1)$ tem inclinação $2$, então a normal tem inclinação $-\tfrac{1}{2}$: $y=1-\tfrac{1}{2}(x-1)$. Igualando a $x^{2}$: $2x^{2}+x-3=0\Rightarrow(x-1)(2x+3)=0$. O outro ponto tem $x=-\tfrac{3}{2}$.`,
  -1.5,
  () => {
    const m = -1 / d1((t) => t * t, 1);
    return bissecao((x) => x * x - (1 + m * (x - 1)), -4, 0);
  }
);

q(
  "A Derivada", "Reconhecer a definição de derivada", "medio",
  R`Calcule $\displaystyle\lim_{h\to0}\dfrac{(2+h)^{5}-32}{h}$.`,
  R`$80$`,
  [R`$32$`, R`$5$`, R`$16$`, R`$160$`],
  R`É exatamente $f'(2)$ para $f(x)=x^{5}$ (note $2^{5}=32$): $f'(x)=5x^{4}$, então $f'(2)=5\cdot16=80$. Não é preciso expandir o binômio.`,
  80,
  () => limite((h) => ((2 + h) ** 5 - 32) / h, 0, 1)
);

q(
  "A Derivada", "Derivada de f composta com 2x", "facil",
  R`Seja $f$ derivável com $f'(4)=3$, e defina $g(x)=f(2x)$. Quanto vale $g'(2)$?`,
  R`$6$`,
  [R`$3$`, R`$12$`, R`$\dfrac{3}{2}$`, R`$8$`],
  R`Pela regra da cadeia, $g'(x)=2f'(2x)$, então $g'(2)=2f'(4)=6$. Acelerar o "tempo" por $2$ dobra a taxa de variação.`,
  6,
  () => {
    const f = (x) => 3 * (x - 4) + 7;
    return d1((x) => f(2 * x), 2);
  }
);

q(
  "A Derivada", "Velocidade ao atingir o chão", "medio",
  R`Uma bola é lançada para cima do chão, com altura $h(t)=-5t^{2}+20t$ (m). Qual é a sua velocidade, em m/s, no instante em que volta ao chão?`,
  R`$-20$`,
  [R`$20$`, R`$0$`, R`$-40$`, R`$-10$`],
  R`A bola volta ao chão quando $h(t)=0$ com $t>0$: $t=4$ s. A velocidade é $h'(t)=-10t+20$, e $h'(4)=-20$ m/s. O sinal negativo diz que está descendo; o módulo é igual ao da subida, como esperado sem atrito.`,
  -20,
  () => d1((t) => -5 * t * t + 20 * t, bissecao((t) => -5 * t * t + 20 * t, 1, 6))
);

// ===========================================================================
// CÁLCULO DAS DERIVADAS
// ===========================================================================
q(
  "Cálculo das Derivadas", "Cadeia com arco-tangente", "medio",
  R`Se $f(x)=\operatorname{arctg}\left(\sqrt{x}\right)$, quanto vale $f'(1)$?`,
  R`$\dfrac{1}{4}$`,
  [R`$\dfrac{1}{2}$`, R`$1$`, R`$\dfrac{\pi}{4}$`, R`$\dfrac{1}{8}$`],
  R`$f'(x)=\dfrac{1}{1+(\sqrt{x})^{2}}\cdot\dfrac{1}{2\sqrt{x}}=\dfrac{1}{(1+x)\,2\sqrt{x}}$. Em $x=1$: $\dfrac{1}{2\cdot2}=\dfrac{1}{4}$.`,
  0.25,
  () => d1((x) => Math.atan(sqrt(x)), 1)
);

q(
  "Cálculo das Derivadas", "Derivada com simplificação surpreendente", "dificil",
  R`Seja $f(x)=\ln\left(x+\sqrt{x^{2}+1}\right)$. Quanto vale $f'(\sqrt{3})$?`,
  R`$\dfrac{1}{2}$`,
  [R`$\dfrac{1}{4}$`, R`$\sqrt{3}$`, R`$\dfrac{\sqrt{3}}{2}$`, R`$1$`],
  R`$f'(x)=\dfrac{1+\frac{x}{\sqrt{x^{2}+1}}}{x+\sqrt{x^{2}+1}}=\dfrac{\frac{\sqrt{x^{2}+1}+x}{\sqrt{x^{2}+1}}}{x+\sqrt{x^{2}+1}}=\dfrac{1}{\sqrt{x^{2}+1}}$. Em $x=\sqrt{3}$: $\dfrac{1}{2}$. (Essa $f$ é a inversa do seno hiperbólico.)`,
  0.5,
  () => d1((x) => ln(x + sqrt(x * x + 1)), sqrt(3))
);

q(
  "Cálculo das Derivadas", "Segunda derivada de produto", "medio",
  R`Se $y=e^{x}\operatorname{sen}x$, quanto vale $y''(0)$?`,
  R`$2$`,
  [R`$0$`, R`$1$`, R`$-2$`, R`$e$`],
  R`$y'=e^{x}(\operatorname{sen}x+\cos x)$. Derivando de novo: $y''=e^{x}(\operatorname{sen}x+\cos x)+e^{x}(\cos x-\operatorname{sen}x)=2e^{x}\cos x$. Em $0$: $y''(0)=2$.`,
  2,
  () => d2((x) => Math.exp(x) * Math.sin(x), 0)
);

q(
  "Cálculo das Derivadas", "Padrão nas derivadas sucessivas", "dificil",
  R`Seja $f(x)=xe^{2x}$. Quanto vale a quarta derivada $f^{(4)}(0)$?`,
  R`$32$`,
  [R`$16$`, R`$64$`, R`$4$`, R`$24$`],
  R`Derivando: $f'=e^{2x}(1+2x)$, $f''=e^{2x}(4+4x)$, $f'''=e^{2x}(12+8x)$, $f^{(4)}=e^{2x}(32+16x)$. O padrão é $f^{(n)}(x)=2^{n-1}e^{2x}(n+2x)$, então $f^{(4)}(0)=2^{3}\cdot4=32$.`,
  32,
  () => d4((x) => x * Math.exp(2 * x), 0),
  { tol: 1e-2 }
);

q(
  "Cálculo das Derivadas", "Derivada implícita de uma inversa", "medio",
  R`A equação $y^{3}+y=x$ define $y$ como função de $x$. Quanto vale $\dfrac{dy}{dx}$ no ponto $(2,1)$?`,
  R`$\dfrac{1}{4}$`,
  [R`$4$`, R`$\dfrac{1}{3}$`, R`$2$`, R`$\dfrac{1}{2}$`],
  R`Derivando implicitamente: $3y^{2}y'+y'=1\Rightarrow y'=\dfrac{1}{3y^{2}+1}$. Em $y=1$: $y'=\dfrac{1}{4}$.`,
  0.25,
  () => d1((x) => bissecao((y) => y ** 3 + y - x, -5, 5), 2, 1e-4)
);

q(
  "Cálculo das Derivadas", "Tangente paralela a uma reta dada", "medio",
  R`A reta tangente ao gráfico de $y=x\ln x$ que é paralela à reta $y=2x$ corta o eixo $y$ em que ponto?`,
  R`$-e$`,
  [R`$e$`, R`$-1$`, R`$-2e$`, R`$0$`],
  R`$y'=\ln x+1$. Paralela a $y=2x$: $\ln x+1=2\Rightarrow x=e$, e o ponto é $(e,e)$. A tangente é $y=e+2(x-e)=2x-e$, que corta o eixo $y$ em $-e$.`,
  -E,
  () => {
    const f = (x) => x * ln(x);
    const a = bissecao((x) => d1(f, x) - 2, 1, 5);
    return f(a) - 2 * a;
  }
);

q(
  "Cálculo das Derivadas", "Derivação logarítmica de produto e quociente", "dificil",
  R`Seja $f(x)=\dfrac{(x+1)^{2}(x+2)^{3}}{(x+3)^{4}}$. Quanto vale $f'(0)$?`,
  R`$\dfrac{52}{243}$`,
  [R`$\dfrac{8}{81}$`, R`$\dfrac{13}{6}$`, R`$\dfrac{26}{243}$`, R`$\dfrac{4}{27}$`],
  R`A regra do quociente aqui é longa; derivação logarítmica é mais limpa: $\ln f=2\ln(x+1)+3\ln(x+2)-4\ln(x+3)$, então $\dfrac{f'}{f}=\dfrac{2}{x+1}+\dfrac{3}{x+2}-\dfrac{4}{x+3}$. Em $x=0$: $\dfrac{f'(0)}{f(0)}=2+\dfrac{3}{2}-\dfrac{4}{3}=\dfrac{13}{6}$, e $f(0)=\dfrac{8}{81}$. Logo $f'(0)=\dfrac{8}{81}\cdot\dfrac{13}{6}=\dfrac{52}{243}$.`,
  52 / 243,
  () => d1((x) => ((x + 1) ** 2 * (x + 2) ** 3) / (x + 3) ** 4, 0)
);

q(
  "Cálculo das Derivadas", "Soma de arco-seno com arco-cosseno", "medio",
  R`Seja $g(x)=\operatorname{arcsen}x+\arccos x$, para $-1<x<1$. Calcule $g'\!\left(\tfrac{1}{2}\right)+g\!\left(\tfrac{1}{2}\right)$.`,
  R`$\dfrac{\pi}{2}$`,
  [R`$\pi$`, R`$0$`, R`$\dfrac{\pi}{2}+\dfrac{2}{\sqrt{3}}$`, R`$\dfrac{\pi}{3}$`],
  R`$g'(x)=\dfrac{1}{\sqrt{1-x^{2}}}-\dfrac{1}{\sqrt{1-x^{2}}}=0$: $g$ é constante! Seu valor é $g(0)=0+\tfrac{\pi}{2}$. Então a soma pedida é $0+\tfrac{\pi}{2}=\tfrac{\pi}{2}$. (Geometricamente: os ângulos cujo seno e cujo cosseno valem $x$ são complementares.)`,
  PI / 2,
  () => {
    const g = (x) => Math.asin(x) + Math.acos(x);
    return d1(g, 0.5) + g(0.5);
  }
);

// ===========================================================================
// FUNÇÃO INVERSA
// ===========================================================================
q(
  "Função Inversa", "Arco-seno de um seno fora do intervalo", "medio",
  R`Quanto vale $\operatorname{arcsen}\!\left(\operatorname{sen}\dfrac{5\pi}{6}\right)$?`,
  R`$\dfrac{\pi}{6}$`,
  [R`$\dfrac{5\pi}{6}$`, R`$-\dfrac{\pi}{6}$`, R`$\dfrac{\pi}{3}$`, R`$\dfrac{1}{2}$`],
  R`$\operatorname{sen}\dfrac{5\pi}{6}=\dfrac{1}{2}$, e o arco-seno devolve o único ângulo de $\left[-\tfrac{\pi}{2},\tfrac{\pi}{2}\right]$ com esse seno: $\dfrac{\pi}{6}$. A "simplificação" $\operatorname{arcsen}(\operatorname{sen}x)=x$ só vale se $x$ estiver nesse intervalo, e $\tfrac{5\pi}{6}$ não está.`,
  PI / 6,
  () => Math.asin(Math.sin((5 * PI) / 6))
);

q(
  "Função Inversa", "Derivada de produto envolvendo a inversa", "dificil",
  R`Seja $f(x)=x^{3}+2x$ e $g=f^{-1}$. Se $h(x)=x\,g(x)$, quanto vale $h'(3)$?`,
  R`$\dfrac{8}{5}$`,
  [R`$1$`, R`$\dfrac{3}{5}$`, R`$\dfrac{5}{3}$`, R`$\dfrac{6}{5}$`],
  R`Primeiro, $g(3)$: $f(1)=3$, então $g(3)=1$. Depois, $g'(3)=\dfrac{1}{f'(1)}=\dfrac{1}{3+2}=\dfrac{1}{5}$. Pela regra do produto, $h'(3)=g(3)+3g'(3)=1+\dfrac{3}{5}=\dfrac{8}{5}$.`,
  1.6,
  () => {
    const g = (y) => bissecao((x) => x ** 3 + 2 * x - y, -5, 5);
    return d1((x) => x * g(x), 3, 1e-4);
  },
  { tol: 1e-4 }
);

q(
  "Função Inversa", "Valor da inversa de uma função racional", "facil",
  R`Seja $f(x)=\dfrac{2x+1}{x-3}$, com $x\ne3$. Quanto vale $f^{-1}(5)$?`,
  R`$\dfrac{16}{3}$`,
  [R`$\dfrac{11}{2}$`, R`$\dfrac{1}{5}$`, R`$\dfrac{3}{16}$`, R`$4$`],
  R`$f^{-1}(5)$ é o $x$ tal que $f(x)=5$: $2x+1=5(x-3)\Rightarrow 3x=16\Rightarrow x=\dfrac{16}{3}$. Não é preciso achar a fórmula inteira de $f^{-1}$. (Calcular $f(5)=\tfrac{11}{2}$ é o erro clássico.)`,
  16 / 3,
  () => bissecao((x) => (2 * x + 1) / (x - 3) - 5, 3.5, 20)
);

// ===========================================================================
// INTEGRAIS
// ===========================================================================
q(
  "Integral Definida", "Simetria: integrando ímpar", "facil",
  R`Calcule $\displaystyle\int_{-2}^{2}x^{3}\cos x\,dx$.`,
  R`$0$`,
  [R`$2$`, R`$4\cos2$`, R`$8$`, R`$-8$`],
  R`O integrando é ímpar: $(-x)^{3}\cos(-x)=-x^{3}\cos x$. Num intervalo simétrico, as áreas acima e abaixo do eixo se cancelam, e a integral é $0$. Sem conta nenhuma.`,
  0,
  () => simpson((x) => x ** 3 * Math.cos(x), -2, 2),
  { tol: 1e-8 }
);

q(
  "Integral Definida", "Integral como área de trapézio", "facil",
  R`Calcule $\displaystyle\int_{0}^{3}(2x+1)\,dx$ interpretando-a como uma área.`,
  R`$12$`,
  [R`$9$`, R`$10$`, R`$15$`, R`$6$`],
  R`O gráfico de $y=2x+1$ entre $0$ e $3$ forma um trapézio de alturas $1$ e $7$ e largura $3$: área $=\dfrac{1+7}{2}\cdot3=12$. Pela antiderivada: $\left[x^{2}+x\right]_{0}^{3}=12$.`,
  12,
  () => simpson((x) => 2 * x + 1, 0, 3)
);

q(
  "Integral Definida", "Limite de soma de Riemann", "medio",
  R`Calcule $\displaystyle\lim_{n\to\infty}\dfrac{1}{n}\sum_{k=1}^{n}\left(\dfrac{k}{n}\right)^{2}$.`,
  R`$\dfrac{1}{3}$`,
  [R`$\dfrac{1}{2}$`, R`$1$`, R`$0$`, R`$\dfrac{1}{6}$`],
  R`É uma soma de Riemann de $f(x)=x^{2}$ em $[0,1]$, com $n$ retângulos de largura $\tfrac{1}{n}$ e altura tomada na ponta direita $\tfrac{k}{n}$. O limite é $\displaystyle\int_{0}^{1}x^{2}\,dx=\dfrac{1}{3}$.`,
  1 / 3,
  () => riemannDireita((x) => x * x, 0, 1),
  { tol: 1e-4 }
);

q(
  "Integral Definida", "TFC: derivada de integral com limite superior variável", "medio",
  R`Seja $G(x)=\displaystyle\int_{0}^{x}\sqrt{1+t^{3}}\,dt$. Quanto vale $G'(2)$?`,
  R`$3$`,
  [R`$\sqrt{3}$`, R`$9$`, R`$2$`, R`$\sqrt{8}$`],
  R`Pelo Teorema Fundamental do Cálculo, $G'(x)=\sqrt{1+x^{3}}$, sem precisar calcular a integral (que nem tem primitiva elementar). $G'(2)=\sqrt{9}=3$.`,
  3,
  () => d1((x) => simpson((t) => sqrt(1 + t ** 3), 0, x, 4000), 2, 1e-4),
  { tol: 1e-3 }
);

q(
  "Integral Indefinida", "Recuperar f a partir de f''", "medio",
  R`Sabe-se que $f''(x)=6x$, $f'(0)=1$ e $f(0)=2$. Quanto vale $f(1)$?`,
  R`$4$`,
  [R`$3$`, R`$5$`, R`$6$`, R`$2$`],
  R`Integrando uma vez: $f'(x)=3x^{2}+C_{1}$, com $f'(0)=1\Rightarrow C_{1}=1$. De novo: $f(x)=x^{3}+x+C_{2}$, com $f(0)=2\Rightarrow C_{2}=2$. Então $f(1)=1+1+2=4$. São duas constantes, e cada condição fixa uma.`,
  4,
  () => 2 + simpson((s) => 1 + simpson((u) => 6 * u, 0, s, 200), 0, 1, 2000)
);

q(
  "Integral Indefinida", "Reconhecer a derivada de um produto", "medio",
  R`Calcule $\displaystyle\int_{0}^{\pi/2}e^{x}(\operatorname{sen}x+\cos x)\,dx$.`,
  R`$e^{\pi/2}$`,
  [R`$e^{\pi/2}-1$`, R`$e^{\pi/2}+1$`, R`$1$`, R`$2e^{\pi/2}$`],
  R`Observe que $\left(e^{x}\operatorname{sen}x\right)'=e^{x}\operatorname{sen}x+e^{x}\cos x$, exatamente o integrando. Então a integral é $\left[e^{x}\operatorname{sen}x\right]_{0}^{\pi/2}=e^{\pi/2}\cdot1-1\cdot0=e^{\pi/2}$.`,
  E ** (PI / 2),
  () => simpson((x) => Math.exp(x) * (Math.sin(x) + Math.cos(x)), 0, PI / 2)
);

q(
  "Técnicas de Integração", "Substituição com raiz", "medio",
  R`Calcule $\displaystyle\int_{0}^{1}x\sqrt{1-x^{2}}\,dx$.`,
  R`$\dfrac{1}{3}$`,
  [R`$\dfrac{2}{3}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{\pi}{4}$`, R`$\dfrac{1}{6}$`],
  R`Com $u=1-x^{2}$, $du=-2x\,dx$. Os limites viram $u=1\to u=0$: $\displaystyle\int_{1}^{0}\sqrt{u}\left(-\dfrac{du}{2}\right)=\dfrac{1}{2}\int_{0}^{1}u^{1/2}du=\dfrac{1}{2}\cdot\dfrac{2}{3}=\dfrac{1}{3}$.`,
  1 / 3,
  () => simpson((x) => x * sqrt(Math.max(0, 1 - x * x)), 0, 1, 200000),
  { tol: 1e-4 }
);



q(
  "Técnicas de Integração", "Frações parciais", "dificil",
  R`Calcule $\displaystyle\int_{0}^{1}\dfrac{dx}{x^{2}+3x+2}$.`,
  R`$\ln\dfrac{4}{3}$`,
  [R`$\ln\dfrac{3}{2}$`, R`$\ln2$`, R`$\ln\dfrac{3}{4}$`, R`$\dfrac{1}{2}\ln\dfrac{4}{3}$`],
  R`$x^{2}+3x+2=(x+1)(x+2)$ e $\dfrac{1}{(x+1)(x+2)}=\dfrac{1}{x+1}-\dfrac{1}{x+2}$. Então a integral é $\left[\ln\dfrac{x+1}{x+2}\right]_{0}^{1}=\ln\dfrac{2}{3}-\ln\dfrac{1}{2}=\ln\dfrac{4}{3}$.`,
  ln(4 / 3),
  () => simpson((x) => 1 / (x * x + 3 * x + 2), 0, 1)
);


q(
  "Integral Imprópria", "Trombeta de Gabriel: volume finito", "dificil",
  R`A região sob $y=\dfrac{1}{x}$, para $x\ge1$, gira em torno do eixo $x$. Qual é o volume do sólido (infinitamente comprido) obtido?`,
  R`$\pi$`,
  [R`$+\infty$`, R`$2\pi$`, R`$\dfrac{\pi}{2}$`, R`$1$`],
  R`Por discos: $V=\pi\displaystyle\int_{1}^{\infty}\dfrac{dx}{x^{2}}=\pi\lim_{b\to\infty}\left[-\dfrac{1}{x}\right]_{1}^{b}=\pi$. Curiosidade: a ÁREA sob $\tfrac{1}{x}$ é infinita, mas o volume é finito, porque elevar ao quadrado acelera o decaimento.`,
  PI,
  () => PI * simpsonInfinito((x) => 1 / (x * x), 1),
  { tol: 1e-4 }
);

q(
  "Integral Imprópria", "Exponencial vezes polinômio até o infinito", "medio",
  R`Calcule $\displaystyle\int_{0}^{\infty}xe^{-x}\,dx$.`,
  R`$1$`,
  [R`$+\infty$`, R`$0$`, R`$e$`, R`$\dfrac{1}{2}$`],
  R`Por partes: $\displaystyle\int_{0}^{b}xe^{-x}dx=\left[-xe^{-x}\right]_{0}^{b}+\int_{0}^{b}e^{-x}dx=-be^{-b}+1-e^{-b}$. Quando $b\to\infty$, $be^{-b}\to0$ (a exponencial vence o polinômio), e o resultado é $1$.`,
  1,
  () => simpson((x) => x * Math.exp(-x), 0, 1, 20000) + simpsonInfinito((x) => x * Math.exp(-x), 1),
  { tol: 1e-5 }
);



q(
  "Aplicações da Integral Definida", "Volume por anéis (arruelas)", "dificil",
  R`A região entre $y=x$ e $y=x^{2}$, para $0\le x\le1$, gira em torno do eixo $x$. Qual é o volume do sólido?`,
  R`$\dfrac{2\pi}{15}$`,
  [R`$\dfrac{\pi}{6}$`, R`$\dfrac{\pi}{30}$`, R`$\dfrac{\pi}{15}$`, R`$\dfrac{\pi}{3}$`],
  R`Cada seção é um anel de raio externo $x$ e interno $x^{2}$: $V=\pi\displaystyle\int_{0}^{1}\left(x^{2}-x^{4}\right)dx=\pi\left(\dfrac{1}{3}-\dfrac{1}{5}\right)=\dfrac{2\pi}{15}$. O erro comum é usar $(x-x^{2})^{2}$, o quadrado da DIFERENÇA, que dá $\tfrac{\pi}{30}$.`,
  (2 * PI) / 15,
  () => PI * simpson((x) => x * x - x ** 4, 0, 1)
);

finalizar("calculo1_lote11.json", 20261213);

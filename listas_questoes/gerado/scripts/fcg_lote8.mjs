// Lote 8 de Fundamentos de Cálculo e Geometria — "questões que fazem pensar"
// (2026-12-12). Mesma régua do calculo1_lote10: autorais, com contexto ou com
// uma ideia a decidir antes da conta (modelar a situação, usar simetria,
// enxergar o gráfico), sem conta bizarra. A auditoria do banco de FCG mostrou
// ~53% de enunciados curtos do tipo "Calcule/Determine".
//
// Rode: node listas_questoes/gerado/scripts/fcg_lote8.mjs
import {
  R, q, finalizar, bissecao, contarRaizes, raizesComTangencia, extremo, periodo,
  V, distPontoReta, distPontoPlano, distRetasReversas, anguloDirecoes, projRetaPonto,
  areaTriangulo, volumeTetraedro,
} from "./fcg_kit.mjs";

const FR = "Funções em R";
const EL = "Funções Exponenciais e Logarítmicas";
const FI = "Função Inversa";
const CF = "Classes de Funções e seus Gráficos";
const VP = "Vetores e Retas no Plano";
const VE = "Vetores no Espaço e Geometria Sólida";
const PI = Math.PI;
const E = Math.E;
const sqrt = Math.sqrt;

// ===========================================================================
// FUNÇÕES EM R
// ===========================================================================
q(
  FR, "Função afim: modelar uma tarifa", "facil",
  R`Uma corrida de aplicativo custa uma taxa fixa de R\$ $5{,}00$ mais R\$ $2{,}50$ por quilômetro. Uma corrida saiu por R\$ $42{,}50$. Quantos quilômetros ela teve?`,
  R`$15$`,
  [R`$17$`, R`$13$`, R`$12$`, R`$19$`],
  R`O preço é $P(x)=5+2{,}5x$, com $x$ em km. De $5+2{,}5x=42{,}5$ vem $2{,}5x=37{,}5$, logo $x=15$ km. O erro comum é dividir $42{,}5$ por $2{,}5$ (dá $17$) esquecendo a taxa fixa.`,
  15,
  () => bissecao((x) => 5 + 2.5 * x - 42.5, 0, 100)
);

q(
  FR, "Função afim a partir de dois valores", "facil",
  R`Uma função afim $f$ satisfaz $f(1)=5$ e $f(3)=11$. Quanto vale $f(10)$?`,
  R`$32$`,
  [R`$50$`, R`$30$`, R`$35$`, R`$26$`],
  R`A taxa de variação é $\dfrac{11-5}{3-1}=3$, então $f(x)=5+3(x-1)=3x+2$ e $f(10)=32$. A resposta $50$ vem de supor proporcionalidade ($f(10)=10\cdot f(1)$), o que só vale se a reta passasse pela origem.`,
  32,
  () => {
    const m = (11 - 5) / (3 - 1);
    return 5 + m * (10 - 1);
  }
);

q(
  FR, "Composição: quando a ordem não importa", "medio",
  R`Sejam $f(x)=x+2$ e $g(x)=x^{2}$. Para que valor de $x$ vale $f(g(x))=g(f(x))$?`,
  R`$-\dfrac{1}{2}$`,
  [R`$\dfrac{1}{2}$`, R`$0$`, R`$-2$`, R`$2$`],
  R`$f(g(x))=x^{2}+2$ e $g(f(x))=(x+2)^{2}=x^{2}+4x+4$. Igualando: $2=4x+4$, ou seja, $x=-\tfrac{1}{2}$. Em geral a composição NÃO é comutativa; aqui elas só coincidem nesse ponto.`,
  -0.5,
  () => bissecao((x) => x * x + 2 - (x + 2) ** 2, -3, 3)
);

q(
  FR, "Quadrática: receita máxima pelo vértice", "medio",
  R`Um cinema cobra R\$ $20$ por ingresso e vende $300$ ingressos por sessão. Uma pesquisa indica que, a cada R\$ $1$ de aumento no preço, vendem-se $10$ ingressos a menos. Qual é a maior receita possível por sessão, em reais?`,
  R`$6250$`,
  [R`$6000$`, R`$7500$`, R`$6400$`, R`$5000$`],
  R`Com preço $p$, vendem-se $300-10(p-20)=500-10p$ ingressos, e a receita é $R(p)=p(500-10p)=-10p^{2}+500p$. É uma parábola voltada para baixo, com vértice em $p=\dfrac{-500}{2\cdot(-10)}=25$. Então $R(25)=25\cdot250=6250$. Não precisa de derivada: o vértice da parábola resolve.`,
  6250,
  () => extremo((p) => p * (500 - 10 * p), 0, 50).valor
);

q(
  FR, "Equação modular: contar soluções pelo gráfico", "medio",
  R`Quantas soluções reais tem a equação $\left|x^{2}-6x\right|=5$?`,
  R`$4$`,
  [R`$2$`, R`$3$`, R`$1$`, R`$0$`],
  R`Ou $x^{2}-6x=5$, que dá $x=3\pm\sqrt{14}$ (duas raízes), ou $x^{2}-6x=-5$, que dá $x=1$ e $x=5$. Total: $4$. Pelo gráfico: $|x^{2}-6x|$ é a parábola com a parte negativa refletida para cima (um "M" com pico $9$ em $x=3$), e a reta $y=5$ fica abaixo do pico, cortando os quatro ramos. Quem esquece o caso negativo do módulo fica com só $2$.`,
  4,
  () => contarRaizes((x) => Math.abs(x * x - 6 * x) - 5, -5, 11)
);

q(
  FR, "Equação modular com parâmetro", "dificil",
  R`Para qual valor de $k$ a equação $\left|x^{2}-4x\right|=k$ tem EXATAMENTE três soluções reais?`,
  R`$4$`,
  [R`$0$`, R`$2$`, R`$3$`, R`$8$`],
  R`O gráfico de $|x^{2}-4x|$ toca o zero em $x=0$ e $x=4$ e tem um pico local de altura $4$ em $x=2$ (é onde a parábola original tinha o vértice $-4$). Uma reta horizontal $y=k$ corta esse "M" em: $2$ pontos se $k=0$ ou $k>4$; $4$ pontos se $0<k<4$; e $3$ pontos exatamente quando passa pelo pico, $k=4$ (as duas raízes de dentro se fundem em $x=2$).`,
  4,
  () => {
    for (const k of [0, 1, 2, 3, 4, 5, 8]) {
      if (raizesComTangencia((x) => Math.abs(x * x - 4 * x) - k, -5, 9).length === 3) return k;
    }
    return NaN;
  }
);

q(
  FR, "Equação trigonométrica via identidade do arco duplo", "dificil",
  R`Quantas soluções a equação $\operatorname{sen}x=\cos 2x$ tem no intervalo $[0,2\pi)$?`,
  R`$3$`,
  [R`$2$`, R`$4$`, R`$6$`, R`$1$`],
  R`Use $\cos2x=1-2\operatorname{sen}^{2}x$: $2\operatorname{sen}^{2}x+\operatorname{sen}x-1=0$, que dá $\operatorname{sen}x=\tfrac{1}{2}$ ou $\operatorname{sen}x=-1$. A primeira tem duas soluções ($\tfrac{\pi}{6}$ e $\tfrac{5\pi}{6}$) e a segunda só uma ($\tfrac{3\pi}{2}$). Total: $3$. Quem conta "duas por valor do seno" erra para $4$.`,
  3,
  () => raizesComTangencia((x) => Math.sin(x) - Math.cos(2 * x), 0, 2 * PI - 1e-6).length
);

// ===========================================================================
// EXPONENCIAIS E LOGARÍTMICAS
// ===========================================================================
q(
  EL, "Crescimento exponencial: dobrar a cada período", "facil",
  R`Uma cultura começa com $500$ bactérias e dobra de tamanho a cada $3$ horas. Quantas bactérias haverá depois de $12$ horas?`,
  R`$8000$`,
  [R`$2000$`, R`$4000$`, R`$6000$`, R`$16000$`],
  R`Em $12$ horas há $\tfrac{12}{3}=4$ duplicações: $N=500\cdot2^{4}=8000$. A resposta $2000$ vem de somar ($500\cdot4$) em vez de multiplicar: crescimento exponencial multiplica pelo mesmo fator a cada período.`,
  8000,
  () => 500 * 2 ** (12 / 3)
);

q(
  EL, "Meia-vida", "medio",
  R`Um medicamento é eliminado do corpo com meia-vida de $8$ horas. Quanto tempo depois de uma dose resta apenas $\tfrac{1}{32}$ dela no organismo?`,
  R`$40$ horas`,
  [R`$32$ horas`, R`$256$ horas`, R`$24$ horas`, R`$48$ horas`],
  R`Cada meia-vida divide a quantidade por $2$, e $\tfrac{1}{32}=\left(\tfrac{1}{2}\right)^{5}$. São $5$ meias-vidas: $5\cdot8=40$ horas.`,
  40,
  () => bissecao((t) => 0.5 ** (t / 8) - 1 / 32, 0, 200),
  { semLatex: true }
);

q(
  EL, "Juros compostos: tempo para dobrar", "medio",
  R`Um investimento rende $10\%$ ao ano, com juros compostos. Em quantos anos o capital dobra?`,
  R`$\dfrac{\ln2}{\ln1{,}1}\approx7{,}3$ anos`,
  [R`$10$ anos`, R`$5$ anos`, R`$\dfrac{\ln2}{0{,}1}\approx6{,}9$ anos`, R`$\dfrac{2}{1{,}1}\approx1{,}8$ anos`],
  R`O capital após $t$ anos é $C\cdot1{,}1^{t}$. Dobrar significa $1{,}1^{t}=2$, e tomando logaritmo: $t=\dfrac{\ln2}{\ln1{,}1}\approx7{,}27$. Os "$10$ anos" vêm de pensar em juros simples ($10\%\cdot10=100\%$): com juros compostos, o rendimento também rende, e dobra antes.`,
  Math.log(2) / Math.log(1.1),
  () => bissecao((t) => 1.1 ** t - 2, 0, 50),
  { semLatex: true }
);

q(
  EL, "Escala logarítmica: pH", "medio",
  R`O pH de uma solução é $-\log_{10}[\mathrm{H^{+}}]$. Uma solução A tem pH $3$ e uma solução B tem pH $5$. A concentração de $\mathrm{H^{+}}$ em A é quantas vezes a de B?`,
  R`$100$`,
  [R`$2$`, R`$\dfrac{1}{100}$`, R`$\dfrac{5}{3}$`, R`$20$`],
  R`$[\mathrm{H^{+}}]_A=10^{-3}$ e $[\mathrm{H^{+}}]_B=10^{-5}$, então a razão é $10^{2}=100$. Numa escala logarítmica, cada unidade a menos multiplica por $10$. A diferença "$2$" é dos logaritmos, não das concentrações. E A é a MAIS ácida (pH menor), por isso a razão é maior que $1$.`,
  100,
  () => 10 ** -3 / 10 ** -5
);

q(
  EL, "Equação exponencial por substituição", "dificil",
  R`Qual é a soma das soluções reais da equação $4^{x}-6\cdot2^{x}+8=0$?`,
  R`$3$`,
  [R`$6$`, R`$2$`, R`$8$`, R`$1$`],
  R`Como $4^{x}=(2^{x})^{2}$, chame $y=2^{x}>0$: $y^{2}-6y+8=0$, que dá $y=2$ ou $y=4$. Então $2^{x}=2\Rightarrow x=1$ e $2^{x}=4\Rightarrow x=2$. A soma é $3$. O $6$ é a soma dos valores de $y$, não de $x$.`,
  3,
  () => {
    const f = (x) => 4 ** x - 6 * 2 ** x + 8;
    return bissecao(f, 0, 1.5) + bissecao(f, 1.5, 3);
  }
);

q(
  EL, "Equação logarítmica: conferir o domínio", "dificil",
  R`Resolva $\log_{2}x+\log_{2}(x-2)=3$.`,
  R`$x=4$`,
  [R`$x=-2$ ou $x=4$`, R`$x=-2$`, R`$x=5$`, R`$x=\dfrac{11}{2}$`],
  R`Pela propriedade do produto, $\log_{2}[x(x-2)]=3$, então $x(x-2)=8$, ou seja, $x^{2}-2x-8=0$, com raízes $x=4$ e $x=-2$. Mas os logaritmos originais exigem $x>0$ e $x-2>0$, isto é, $x>2$. Só $x=4$ serve. A alternativa com as duas raízes é a armadilha de não voltar ao domínio.`,
  4,
  () => bissecao((x) => Math.log2(x) + Math.log2(x - 2) - 3, 2.0001, 10),
  { semLatex: true }
);

q(
  EL, "Resfriamento: modelo exponencial com duas medidas", "dificil",
  R`Um café a $90\,^{\circ}\mathrm{C}$ é deixado numa sala a $20\,^{\circ}\mathrm{C}$. Pela lei de resfriamento, a diferença entre a temperatura do café e a da sala decai exponencialmente. Depois de $10$ minutos o café está a $55\,^{\circ}\mathrm{C}$. Qual será a temperatura dele depois de $20$ minutos?`,
  R`$37{,}5\,^{\circ}\mathrm{C}$`,
  [R`$20\,^{\circ}\mathrm{C}$`, R`$27{,}5\,^{\circ}\mathrm{C}$`, R`$45\,^{\circ}\mathrm{C}$`, R`$40\,^{\circ}\mathrm{C}$`],
  R`Seja $D(t)=T(t)-20$. Começa em $D(0)=70$ e em $10$ min vale $35$: caiu à metade. Como o decaimento é exponencial, em mais $10$ min cai à metade de novo: $D(20)=17{,}5$. Logo $T(20)=37{,}5\,^{\circ}\mathrm{C}$. Quem extrapola linearmente (mais $35$ graus de queda) chega a $20\,^{\circ}\mathrm{C}$, como se o café atingisse a temperatura da sala.`,
  37.5,
  () => {
    const k = Math.log(70 / 35) / 10;
    return 20 + 70 * Math.exp(-k * 20);
  },
  { semLatex: true }
);

q(
  EL, "Comparar crescimentos: quando um ultrapassa o outro", "medio",
  R`A cidade A tem $40$ mil habitantes e cresce $5\%$ ao ano. A cidade B tem $90$ mil habitantes e não cresce. Depois de quantos anos, aproximadamente, A passa a ter mais habitantes que B?`,
  R`$\dfrac{\ln2{,}25}{\ln1{,}05}\approx16{,}6$ anos`,
  [R`$25$ anos`, R`$\dfrac{\ln2{,}25}{0{,}5}\approx1{,}6$ anos`, R`$10$ anos`, R`$\dfrac{2{,}25}{1{,}05}\approx2{,}1$ anos`],
  R`Precisamos de $40\cdot1{,}05^{t}=90$, isto é, $1{,}05^{t}=2{,}25$. Logo $t=\dfrac{\ln2{,}25}{\ln1{,}05}\approx16{,}6$ anos. Os "$25$ anos" vêm de juros simples ($50$ mil a mais a $2$ mil por ano).`,
  Math.log(2.25) / Math.log(1.05),
  () => bissecao((t) => 40 * 1.05 ** t - 90, 0, 100),
  { semLatex: true }
);

// ===========================================================================
// FUNÇÃO INVERSA
// ===========================================================================
q(
  FI, "Inversa de uma conversão de unidades", "facil",
  R`A temperatura em Fahrenheit é dada por $F(C)=1{,}8\,C+32$, com $C$ em graus Celsius. Quanto vale $F^{-1}(212)$, e o que esse número representa?`,
  R`$100$: a temperatura em Celsius que corresponde a $212\,^{\circ}\mathrm{F}$`,
  [R`$413{,}6$: a temperatura em Fahrenheit de $212\,^{\circ}\mathrm{C}$`, R`$117{,}8$: a temperatura em Celsius que corresponde a $212\,^{\circ}\mathrm{F}$`, R`$\dfrac{1}{413{,}6}$: o inverso de $F(212)$`, R`$180$: a temperatura em Celsius que corresponde a $212\,^{\circ}\mathrm{F}$`],
  R`A inversa desfaz a conversão: $F^{-1}(212)$ é o $C$ tal que $1{,}8C+32=212$, ou seja, $C=\dfrac{180}{1{,}8}=100$. (É a água fervendo nas duas escalas.) Note que $F^{-1}(212)$ não é $\dfrac{1}{F(212)}$: o expoente $-1$ indica função inversa, não inverso multiplicativo.`,
  100,
  () => bissecao((c) => 1.8 * c + 32 - 212, -100, 300),
  { semLatex: true }
);

q(
  FI, "Inversa de exponencial deslocada", "medio",
  R`Seja $f(x)=2^{x}+1$. Quanto vale $f^{-1}(9)$?`,
  R`$3$`,
  [R`$\dfrac{1}{513}$`, R`$\log_{2}9$`, R`$4$`, R`$8$`],
  R`Procuramos $x$ com $2^{x}+1=9$: $2^{x}=8$, então $x=3$. A inversa é $f^{-1}(y)=\log_{2}(y-1)$, e $\log_{2}8=3$. Esquecer de subtrair o $1$ leva a $\log_{2}9$.`,
  3,
  () => bissecao((x) => 2 ** x + 1 - 9, -5, 10)
);

q(
  FI, "Inversa num ramo da parábola", "medio",
  R`A função $f(x)=x^{2}-4x+7$, restrita a $x\ge2$, é inversível. Quanto vale $f^{-1}(12)$?`,
  R`$5$`,
  [R`$-1$`, R`$103$`, R`$2+\sqrt{12}$`, R`$\dfrac{1}{103}$`],
  R`Resolvemos $x^{2}-4x+7=12$: $x^{2}-4x-5=0$, com raízes $x=5$ e $x=-1$. A restrição $x\ge2$ (o ramo à direita do vértice, onde $f$ é injetora) escolhe $x=5$. Sem restringir o domínio, $f$ não teria inversa, porque $f(5)=f(-1)$.`,
  5,
  () => bissecao((x) => x * x - 4 * x + 7 - 12, 2, 20)
);

q(
  FI, "Inversa de função racional", "dificil",
  R`Seja $f(x)=\dfrac{2x+1}{x-3}$, para $x\ne3$. Quanto vale $f^{-1}(4)$?`,
  R`$\dfrac{13}{2}$`,
  [R`$9$`, R`$\dfrac{1}{9}$`, R`$\dfrac{13}{6}$`, R`$\dfrac{7}{2}$`],
  R`$f^{-1}(4)$ é o $x$ com $f(x)=4$: $2x+1=4(x-3)\Rightarrow2x=13\Rightarrow x=\tfrac{13}{2}$. Em geral, isolando $x$ em $y=\dfrac{2x+1}{x-3}$, obtém-se $f^{-1}(y)=\dfrac{3y+1}{y-2}$, e $\dfrac{13}{2}$ confere. Calcular $f(4)=9$ é o erro clássico.`,
  6.5,
  () => bissecao((x) => (2 * x + 1) / (x - 3) - 4, 3.01, 100)
);

q(
  FI, "Seno hiperbólico inverso", "dificil",
  R`Qual é o número real $x$ tal que $\operatorname{senh}x=\dfrac{3}{4}$? (Lembre: $\operatorname{senh}x=\dfrac{e^{x}-e^{-x}}{2}$.)`,
  R`$\ln2$`,
  [R`$\ln\dfrac{3}{4}$`, R`$\ln3$`, R`$\dfrac{3}{4}$`, R`$\ln\dfrac{3}{2}$`],
  R`Com $u=e^{x}>0$: $\dfrac{u-u^{-1}}{2}=\dfrac{3}{4}\Rightarrow2u^{2}-3u-2=0\Rightarrow u=2$ (a raiz $-\tfrac{1}{2}$ é descartada, pois $e^{x}>0$). Então $x=\ln2$. Na fórmula geral, $\operatorname{arcsenh}y=\ln\left(y+\sqrt{y^{2}+1}\right)=\ln\left(\tfrac{3}{4}+\tfrac{5}{4}\right)=\ln2$.`,
  Math.log(2),
  () => bissecao((x) => Math.sinh(x) - 0.75, -5, 5)
);

q(
  FI, "Soma de arcos-tangente", "dificil",
  R`Quanto vale $\operatorname{arctg}1+\operatorname{arctg}2+\operatorname{arctg}3$?`,
  R`$\pi$`,
  [R`$\dfrac{\pi}{2}$`, R`$\dfrac{3\pi}{4}$`, R`$\operatorname{arctg}6$`, R`$\dfrac{5\pi}{4}$`],
  R`Pela fórmula da tangente da soma, $\operatorname{tg}(\operatorname{arctg}2+\operatorname{arctg}3)=\dfrac{2+3}{1-6}=-1$. Como cada arco está entre $\tfrac{\pi}{4}$ e $\tfrac{\pi}{2}$, a soma está entre $\tfrac{\pi}{2}$ e $\pi$, então ela é $\tfrac{3\pi}{4}$. Somando $\operatorname{arctg}1=\tfrac{\pi}{4}$: total $\pi$. A armadilha é tomar $\operatorname{arctg}(-1)=-\tfrac{\pi}{4}$ sem olhar em que quadrante a soma está.`,
  PI,
  () => Math.atan(1) + Math.atan(2) + Math.atan(3)
);

// ===========================================================================
// CLASSES DE FUNÇÕES E GRÁFICOS
// ===========================================================================
q(
  CF, "Função ímpar", "facil",
  R`Sabe-se que $f:\mathbb{R}\to\mathbb{R}$ é uma função ímpar e que $f(2)=5$. Quanto vale $f(-2)+f(0)$?`,
  R`$-5$`,
  [R`$5$`, R`$0$`, R`$-10$`, R`$10$`],
  R`Ímpar significa $f(-x)=-f(x)$. Então $f(-2)=-5$. Em $x=0$: $f(0)=-f(0)$, o que força $f(0)=0$. Soma: $-5$.`,
  -5,
  () => {
    const f = (x) => 2.5 * x;
    return f(-2) + f(0);
  }
);

q(
  CF, "Translação de gráfico e área", "medio",
  R`Qual é a área da região limitada pelo gráfico de $y=2-|x-1|$ e pelo eixo $x$?`,
  R`$4$`,
  [R`$2$`, R`$8$`, R`$1$`, R`$6$`],
  R`O gráfico de $y=-|x|$ é um "V" invertido com vértice na origem. Deslocando $1$ para a direita e $2$ para cima, o vértice vai para $(1,2)$, e o gráfico corta o eixo $x$ em $x=-1$ e $x=3$. A região é um triângulo de base $4$ e altura $2$: área $=\dfrac{4\cdot2}{2}=4$.`,
  4,
  () => {
    const n = 200000;
    let s = 0;
    for (let i = 0; i < n; i++) {
      const x = -1 + (4 * (i + 0.5)) / n;
      s += Math.max(0, 2 - Math.abs(x - 1)) * (4 / n);
    }
    return s;
  },
  { tol: 1e-6 }
);

q(
  CF, "Período de uma soma de funções periódicas", "medio",
  R`Qual é o menor período positivo de $f(x)=\operatorname{sen}2x+\cos3x$?`,
  R`$2\pi$`,
  [R`$\pi$`, R`$\dfrac{2\pi}{3}$`, R`$6\pi$`, R`$\dfrac{\pi}{6}$`],
  R`$\operatorname{sen}2x$ tem período $\pi$ e $\cos3x$ tem período $\tfrac{2\pi}{3}$. A soma se repete quando AMBAS se repetem, ou seja, no menor múltiplo comum dos dois períodos: $2\pi$ (que é $2$ períodos da primeira e $3$ da segunda).`,
  2 * PI,
  () => periodo((x) => Math.sin(2 * x) + Math.cos(3 * x), Array.from({ length: 24 }, (_, i) => ((i + 1) * PI) / 6))
);

q(
  CF, "Parte par e parte ímpar", "dificil",
  R`Sejam $f$ uma função par e $g$ uma função ímpar, definidas em $\mathbb{R}$, com $f(x)+g(x)=e^{x}$ para todo $x$. Quanto vale $f(1)$?`,
  R`$\dfrac{e+e^{-1}}{2}$`,
  [R`$e$`, R`$\dfrac{e-e^{-1}}{2}$`, R`$\dfrac{e}{2}$`, R`$1$`],
  R`Troque $x$ por $-x$: $f(-x)+g(-x)=e^{-x}$, ou seja, $f(x)-g(x)=e^{-x}$. Somando com a equação original: $2f(x)=e^{x}+e^{-x}$, então $f(x)=\cosh x$ e $f(1)=\dfrac{e+e^{-1}}{2}$. Toda função se decompõe assim, em parte par e parte ímpar.`,
  Math.cosh(1),
  () => (E ** 1 + E ** -1) / 2
);

q(
  CF, "Função limitada: amplitude de uma combinação", "medio",
  R`Qual é o maior valor que $f(x)=3\operatorname{sen}x+4\cos x$ atinge?`,
  R`$5$`,
  [R`$7$`, R`$4$`, R`$1$`, R`$\sqrt{7}$`],
  R`Escreva $3\operatorname{sen}x+4\cos x=5\left(\tfrac{3}{5}\operatorname{sen}x+\tfrac{4}{5}\cos x\right)=5\operatorname{sen}(x+\varphi)$, com $\cos\varphi=\tfrac{3}{5}$ e $\operatorname{sen}\varphi=\tfrac{4}{5}$. O seno vai até $1$, então o máximo é $5=\sqrt{3^{2}+4^{2}}$. A resposta $7$ supõe que seno e cosseno valem $1$ ao mesmo tempo, o que nunca acontece.`,
  5,
  () => extremo((x) => 3 * Math.sin(x) + 4 * Math.cos(x), 0, 2 * PI).valor
);

q(
  CF, "Imagem de função racional limitada", "dificil",
  R`Qual é o maior valor que $f(x)=\dfrac{1}{x^{2}-2x+5}$ assume?`,
  R`$\dfrac{1}{4}$`,
  [R`$\dfrac{1}{5}$`, R`$1$`, R`$4$`, R`$\dfrac{1}{2}$`],
  R`Completando quadrado, $x^{2}-2x+5=(x-1)^{2}+4\ge4$, com igualdade em $x=1$. A fração é máxima quando o denominador é mínimo: $f(1)=\tfrac{1}{4}$. A imagem é $\left(0,\tfrac{1}{4}\right]$, então $f$ é limitada. O $\tfrac{1}{5}$ é $f(0)$, que não é o máximo.`,
  0.25,
  () => extremo((x) => 1 / (x * x - 2 * x + 5), -10, 10).valor
);

// ===========================================================================
// VETORES E RETAS NO PLANO
// ===========================================================================
q(
  VP, "Distância entre pontos", "facil",
  R`Num mapa com coordenadas em km, uma escola fica em $(1,2)$ e uma biblioteca em $(7,10)$. Qual é a distância em linha reta entre elas?`,
  R`$10$ km`,
  [R`$14$ km`, R`$\sqrt{14}$ km`, R`$8$ km`, R`$100$ km`],
  R`$d=\sqrt{(7-1)^{2}+(10-2)^{2}}=\sqrt{36+64}=10$ km. Os $14$ km seriam andando "em L" ($6+8$), pelas ruas de uma grade.`,
  10,
  () => V.norma(V.sub([7, 10], [1, 2])),
  { semLatex: true }
);

q(
  VP, "Distância de ponto a reta", "medio",
  R`Qual é a distância do ponto $(3,4)$ à reta $3x+4y-5=0$?`,
  R`$4$`,
  [R`$5$`, R`$20$`, R`$\dfrac{4}{5}$`, R`$\dfrac{20}{\sqrt{7}}$`],
  R`$d=\dfrac{|3\cdot3+4\cdot4-5|}{\sqrt{3^{2}+4^{2}}}=\dfrac{20}{5}=4$. O $5$ é a distância do ponto à ORIGEM, que não está nessa reta.`,
  4,
  () => distPontoReta([3, 4], [0, 1.25], [4, -3])
);

q(
  VP, "Área de triângulo por coordenadas", "medio",
  R`Qual é a área do triângulo de vértices $(0,0)$, $(4,1)$ e $(1,3)$?`,
  R`$\dfrac{11}{2}$`,
  [R`$11$`, R`$6$`, R`$\dfrac{13}{2}$`, R`$\dfrac{7}{2}$`],
  R`Com $\vec u=(4,1)$ e $\vec v=(1,3)$ partindo da origem, a área é metade do módulo do determinante: $\dfrac{|4\cdot3-1\cdot1|}{2}=\dfrac{11}{2}$. O determinante dá a área do PARALELOGRAMO; o triângulo é a metade.`,
  5.5,
  () => areaTriangulo([0, 0], [4, 1], [1, 3])
);

q(
  VP, "Reflexão de um ponto numa reta", "dificil",
  R`O ponto $P=(5,0)$ é refletido na reta $y=x+1$, gerando o ponto $P'$. Qual é a soma das coordenadas de $P'$?`,
  R`$5$`,
  [R`$6$`, R`$1$`, R`$4$`, R`$-5$`],
  R`O pé da perpendicular de $P$ à reta é o ponto médio $M$ entre $P$ e $P'$. A reta passa por $(0,1)$ com direção $(1,1)$; projetando, $M=(2,3)$. Então $P'=2M-P=(-1,6)$, e a soma é $5$. Confira: o ponto médio de $(5,0)$ e $(-1,6)$ é $(2,3)$, que está na reta, e $\overrightarrow{PP'}=(-6,6)$ é perpendicular a $(1,1)$.`,
  5,
  () => {
    const M = projRetaPonto([5, 0], [0, 1], [1, 1]);
    const P2 = V.sub(V.esc(2, M), [5, 0]);
    return P2[0] + P2[1];
  }
);

q(
  VP, "Circunferência tangente a uma reta", "dificil",
  R`Uma circunferência tem centro $(2,1)$ e é tangente à reta $3x-4y+8=0$. Qual é a área do círculo que ela delimita?`,
  R`$4\pi$`,
  [R`$2\pi$`, R`$16\pi$`, R`$8\pi$`, R`$\pi$`],
  R`Tangência significa que a distância do centro à reta é o raio: $r=\dfrac{|3\cdot2-4\cdot1+8|}{\sqrt{9+16}}=\dfrac{10}{5}=2$. A área é $\pi r^{2}=4\pi$.`,
  4 * PI,
  () => PI * distPontoReta([2, 1], [0, 2], [4, 3]) ** 2
);

q(
  VP, "Ângulo entre duas retas", "dificil",
  R`Qual é o ângulo agudo entre as retas $y=2x$ e $y=-3x$?`,
  R`$\dfrac{\pi}{4}$`,
  [R`$\dfrac{\pi}{3}$`, R`$\dfrac{\pi}{6}$`, R`$\dfrac{\pi}{2}$`, R`$\dfrac{3\pi}{4}$`],
  R`Pelas inclinações: $\operatorname{tg}\theta=\left|\dfrac{m_1-m_2}{1+m_1m_2}\right|=\left|\dfrac{2-(-3)}{1-6}\right|=1$, então $\theta=\tfrac{\pi}{4}$. Pelos vetores diretores $(1,2)$ e $(1,-3)$: $\cos\theta=\dfrac{|1-6|}{\sqrt5\sqrt{10}}=\dfrac{1}{\sqrt2}$, o mesmo resultado. O $\tfrac{3\pi}{4}$ é o ângulo obtuso entre elas, e a pergunta pede o agudo.`,
  PI / 4,
  () => anguloDirecoes([1, 2], [1, -3])
);

q(
  VP, "Componente de um vetor numa direção", "medio",
  R`Uma força $\vec F=(2,3)$ (em newtons) puxa um carrinho que só pode andar ao longo da direção $\vec v=(4,-1)$. Qual é a componente escalar de $\vec F$ nessa direção?`,
  R`$\dfrac{5}{\sqrt{17}}$`,
  [R`$5$`, R`$\dfrac{5}{17}$`, R`$\sqrt{13}$`, R`$\dfrac{11}{\sqrt{17}}$`],
  R`A componente é $\dfrac{\vec F\cdot\vec v}{\|\vec v\|}=\dfrac{2\cdot4+3\cdot(-1)}{\sqrt{17}}=\dfrac{5}{\sqrt{17}}\approx1{,}21$ N. O produto escalar sozinho ($5$) depende do tamanho de $\vec v$; é preciso dividir pela norma para medir só a direção.`,
  5 / sqrt(17),
  () => V.interno([2, 3], V.unit([4, -1]))
);

q(
  VP, "Ponto de uma reta mais próximo de outro ponto", "medio",
  R`Uma estrada segue a reta $y=2x$. Uma casa fica no ponto $(5,0)$. Qual é a menor distância da casa até a estrada?`,
  R`$2\sqrt{5}$`,
  [R`$5$`, R`$\sqrt{5}$`, R`$10$`, R`$\dfrac{5}{2}$`],
  R`O ponto mais próximo é o pé da perpendicular: projetando $(5,0)$ sobre a direção $(1,2)$, obtemos $\dfrac{5}{5}(1,2)=(1,2)$. A distância é $\sqrt{(5-1)^{2}+(0-2)^{2}}=\sqrt{20}=2\sqrt{5}$. Pela fórmula, com a reta $2x-y=0$: $\dfrac{|10|}{\sqrt5}=2\sqrt5$.`,
  2 * sqrt(5),
  () => distPontoReta([5, 0], [0, 0], [1, 2])
);

// ===========================================================================
// VETORES NO ESPAÇO E GEOMETRIA SÓLIDA
// ===========================================================================
q(
  VE, "Esfera: completar quadrados", "facil",
  R`Qual é o raio da esfera $x^{2}+y^{2}+z^{2}-2x+4y-4=0$?`,
  R`$3$`,
  [R`$2$`, R`$9$`, R`$\sqrt{5}$`, R`$4$`],
  R`Completando quadrados: $(x-1)^{2}+(y+2)^{2}+z^{2}=4+1+4=9$. Centro $(1,-2,0)$ e raio $3$. O $9$ é o QUADRADO do raio.`,
  3,
  () => sqrt(4 + 1 + 4)
);

q(
  VE, "Distância de ponto a plano", "medio",
  R`Qual é a distância do ponto $(1,2,3)$ ao plano $2x-y+2z=1$?`,
  R`$\dfrac{5}{3}$`,
  [R`$5$`, R`$\dfrac{5}{9}$`, R`$\dfrac{7}{3}$`, R`$\dfrac{6}{3}$`],
  R`$d=\dfrac{|2\cdot1-2+2\cdot3-1|}{\sqrt{4+1+4}}=\dfrac{5}{3}$. Esquecer de dividir pela norma do vetor normal dá $5$.`,
  5 / 3,
  () => distPontoPlano([1, 2, 3], [2, -1, 2], 1)
);

q(
  VE, "Volume de tetraedro pelo produto misto", "medio",
  R`Qual é o volume do tetraedro de vértices $(0,0,0)$, $(1,0,0)$, $(0,2,0)$ e $(0,0,3)$?`,
  R`$1$`,
  [R`$6$`, R`$3$`, R`$2$`, R`$\dfrac{1}{2}$`],
  R`O produto misto das arestas que saem da origem é $\det\begin{pmatrix}1&0&0\\0&2&0\\0&0&3\end{pmatrix}=6$, que é o volume do PARALELEPÍPEDO. O tetraedro ocupa $\tfrac{1}{6}$ dele: volume $1$. (Também: base $\tfrac{1\cdot2}{2}=1$ e altura $3$, logo $\tfrac{1}{3}\cdot1\cdot3=1$.)`,
  1,
  () => volumeTetraedro([0, 0, 0], [1, 0, 0], [0, 2, 0], [0, 0, 3])
);

q(
  VE, "Área de triângulo no espaço", "dificil",
  R`O plano $x+y+z=1$ corta os eixos coordenados em três pontos. Qual é a área do triângulo que eles formam?`,
  R`$\dfrac{\sqrt{3}}{2}$`,
  [R`$\dfrac{1}{2}$`, R`$\sqrt{3}$`, R`$\dfrac{3}{2}$`, R`$\dfrac{\sqrt{2}}{2}$`],
  R`Os pontos são $A=(1,0,0)$, $B=(0,1,0)$ e $C=(0,0,1)$. Com $\overrightarrow{AB}=(-1,1,0)$ e $\overrightarrow{AC}=(-1,0,1)$, o produto vetorial é $(1,1,1)$, de norma $\sqrt3$. A área é $\dfrac{\sqrt3}{2}$. Conferência: é um triângulo equilátero de lado $\sqrt2$, cuja área é $\dfrac{\sqrt3}{4}\cdot2$.`,
  sqrt(3) / 2,
  () => areaTriangulo([1, 0, 0], [0, 1, 0], [0, 0, 1])
);

q(
  VE, "Distância entre retas reversas", "dificil",
  R`Qual é a distância entre as retas $r:\ (x,y,z)=t(1,1,0)$ e $s:\ (x,y,z)=(0,0,2)+u(1,-1,1)$, com $t,u\in\mathbb{R}$?`,
  R`$\dfrac{2\sqrt{6}}{3}$`,
  [R`$2$`, R`$\dfrac{4}{\sqrt{3}}$`, R`$\sqrt{6}$`, R`$\dfrac{\sqrt{6}}{3}$`],
  R`O vetor $\vec n=(1,1,0)\times(1,-1,1)=(1,-1,-2)$ é perpendicular às duas retas. A distância é a projeção de $\overrightarrow{AB}=(0,0,2)$ (de um ponto de $r$ a um de $s$) sobre $\vec n$: $\dfrac{|(0,0,2)\cdot(1,-1,-2)|}{\sqrt6}=\dfrac{4}{\sqrt6}=\dfrac{2\sqrt6}{3}$. O $2$ é só a distância entre os pontos escolhidos, não a menor.`,
  (2 * sqrt(6)) / 3,
  () => distRetasReversas([0, 0, 0], [1, 1, 0], [0, 0, 2], [1, -1, 1])
);

q(
  VE, "Ângulo entre reta e plano", "medio",
  R`Uma reta tem direção $\vec d=(1,1,\sqrt{6})$. Qual é o ângulo que ela forma com o plano $z=0$?`,
  R`$\dfrac{\pi}{3}$`,
  [R`$\dfrac{\pi}{6}$`, R`$\dfrac{\pi}{4}$`, R`$\dfrac{\pi}{2}$`, R`$0$`],
  R`O normal ao plano é $\vec n=(0,0,1)$. O ângulo entre reta e plano é o COMPLEMENTO do ângulo entre a reta e o normal: $\operatorname{sen}\varphi=\dfrac{|\vec d\cdot\vec n|}{\|\vec d\|\,\|\vec n\|}=\dfrac{\sqrt6}{\sqrt8}=\dfrac{\sqrt3}{2}$, então $\varphi=\tfrac{\pi}{3}$. Quem usa o cosseno (ângulo com o NORMAL) acha $\tfrac{\pi}{6}$, que é o complemento.`,
  PI / 3,
  () => PI / 2 - anguloDirecoes([1, 1, sqrt(6)], [0, 0, 1])
);

finalizar("fcg_lote8.json", 20261214);

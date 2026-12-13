// Física I — lote 4 (2026-12-12): só médio/difícil, mirando os tópicos que
// ainda tinham pouca ou nenhuma questão difícil no banco (Vetores, Oscilações,
// Gravitação, Grandezas, Conceitos de Movimento, Força e Movimento, Terceira
// Lei, Trabalho). Autorais.
//
// Unidade no enunciado, número puro na alternativa, para o kit conferir a
// alternativa correta contra o recálculo. A conferência resolve o problema por
// outro caminho: integração numérica do movimento, varredura de ângulo,
// sistema de equações das forças.
//
// Rode: node listas_questoes/gerado/scripts/fisica1_lote4.mjs
import { q, finalizar, R, bissecao, otimizar, rk4Sistema, cross, norma, dot } from "./calculo23_kit.mjs";

const F1 = "Física I";
const TV = "Vetores e Sistemas de Coordenadas";
const TO = "Oscilações";
const TGR = "Gravitação";
const TN = "Grandezas e Notação Científica";
const TC = "Conceitos de Movimento";
const TF = "Força e Movimento";
const T3 = "A Terceira Lei de Newton";
const TT = "Trabalho";
const { sqrt, sin, cos, PI } = Math;

// resolve sistema linear pequeno (para as conferências de dinâmica)
function resolver(A, b) {
  const n = A.length;
  const M = A.map((l, i) => [...l, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    [M[p], M[c]] = [M[c], M[p]];
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      const f = M[i][c] / M[c][c];
      for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j];
    }
  }
  return M.map((l, i) => l[n] / l[i]);
}

// ===========================================================================
// Vetores
// ===========================================================================
q(
  F1, TV, "Área de triângulo pelo produto vetorial", "medio",
  R`Dois lados de um triângulo são os vetores $\vec A=(2,-1,2)$ m e $\vec B=(1,2,2)$ m, com origem comum. Qual a área do triângulo, em $\mathrm{m}^2$?`,
  R`$\dfrac{\sqrt{65}}{2}$`,
  [R`$\sqrt{65}$`, R`$2$`, R`$\dfrac{9}{2}$`, R`$\dfrac{\sqrt{65}}{4}$`],
  R`$\vec A\times\vec B=\big((-1)(2)-(2)(2),\ (2)(1)-(2)(2),\ (2)(2)-(-1)(1)\big)=(-6,-2,5)$, de módulo $\sqrt{36+4+25}=\sqrt{65}$. Esse módulo é a área do PARALELOGRAMO; o triângulo é metade: $\tfrac{\sqrt{65}}{2}\approx4{,}0\ \mathrm{m}^2$. A alternativa $2$ vem de usar o produto escalar ($\vec A\cdot\vec B=4$), que mede outra coisa.`,
  sqrt(65) / 2,
  () => norma(cross([2, -1, 2], [1, 2, 2])) / 2
);

q(
  F1, TV, "Ângulo entre vetores a partir da resultante", "medio",
  R`Dois vetores de módulos $6$ e $8$ têm resultante de módulo $12$. Qual o cosseno do ângulo entre eles?`,
  R`$\dfrac{11}{24}$`,
  [R`$\dfrac{11}{12}$`, R`$\dfrac{1}{2}$`, R`$0$`, R`$-\dfrac{11}{24}$`],
  R`Pela lei dos cossenos para a soma, $|\vec R|^{2}=a^{2}+b^{2}+2ab\cos\theta$: $144=36+64+96\cos\theta$, então $\cos\theta=\tfrac{44}{96}=\tfrac{11}{24}$. Quem usa o sinal de menos (a forma do triângulo, com o ângulo OPOSTO) obtém $-\tfrac{11}{24}$; quem esquece o fator $2$ chega em $\tfrac{11}{12}$. Note que $12>10$: o ângulo tem de ser menor que $90^\circ$, e o cosseno, positivo.`,
  11 / 24,
  () => {
    const t = bissecao((th) => norma([6 + 8 * cos(th), 8 * sin(th)]) - 12, 0, PI / 2);
    return cos(t);
  }
);

q(
  F1, TV, "Volume pelo produto misto", "medio",
  R`Qual o volume, em $\mathrm{m}^3$, do paralelepípedo determinado pelos vetores $\vec u=(1,2,0)$ m, $\vec v=(0,1,3)$ m e $\vec w=(2,0,1)$ m?`,
  R`$13$`,
  [R`$11$`, R`$7$`, R`$\dfrac{13}{6}$`, R`$26$`],
  R`O volume é $|\vec u\cdot(\vec v\times\vec w)|$. $\vec v\times\vec w=(1\cdot1-3\cdot0,\ 3\cdot2-0\cdot1,\ 0\cdot0-1\cdot2)=(1,6,-2)$, e $\vec u\cdot(1,6,-2)=1+12+0=13$. A alternativa $\tfrac{13}{6}$ é o volume do TETRAEDRO com essas arestas, não do paralelepípedo.`,
  13,
  () => Math.abs(dot([1, 2, 0], cross([0, 1, 3], [2, 0, 1])))
);

// ===========================================================================
// Oscilações
// ===========================================================================
q(
  F1, TO, "Velocidade num ponto qualquer do MHS", "medio",
  R`Um bloco de $0{,}50$ kg preso a uma mola de constante $200$ N/m oscila sem atrito com amplitude $0{,}10$ m. Qual a sua velocidade, em m/s, quando ele passa por $x=0{,}06$ m?`,
  R`$1{,}6$`,
  [R`$2{,}0$`, R`$1{,}2$`, R`$0{,}8$`, R`$1{,}0$`],
  R`$\omega=\sqrt{k/m}=20$ rad/s. Por energia, $\tfrac12kA^{2}=\tfrac12kx^{2}+\tfrac12mv^{2}$, então $v=\omega\sqrt{A^{2}-x^{2}}=20\sqrt{0{,}01-0{,}0036}=20\cdot0{,}08=1{,}6$ m/s. $2{,}0$ é a velocidade MÁXIMA (no centro); $1{,}2=\omega x$ confunde velocidade com a elongação.`,
  1.6,
  () => {
    // integra o MHS a partir do extremo até cruzar x = 0,06
    const tCruz = bissecao((t) => rk4Sistema((s, [x, v]) => [v, -400 * x], 0, [0.1, 0], t)[0] - 0.06, 0, PI / 40);
    return Math.abs(rk4Sistema((s, [x, v]) => [v, -400 * x], 0, [0.1, 0], tCruz)[1]);
  },
  { tol: 1e-4 }
);

q(
  F1, TO, "Pêndulo num elevador acelerado", "medio",
  R`Um pêndulo simples tem período de $2{,}0$ s em repouso no solo. Qual será o seu período, em segundos, dentro de um elevador que SOBE com aceleração constante de módulo $g/3$?`,
  R`$\sqrt{3}$`,
  [R`$\dfrac{4}{\sqrt{3}}$`, R`$1{,}5$`, R`$2{,}0$`, R`$\dfrac{8}{3}$`],
  R`No referencial do elevador, a gravidade efetiva é $g_{ef}=g+a=\tfrac{4g}{3}$. Como $T\propto1/\sqrt{g_{ef}}$, $T'=2{,}0\sqrt{\tfrac34}=\sqrt3\approx1{,}73$ s: o pêndulo fica MAIS rápido. A alternativa $\tfrac{4}{\sqrt3}$ vem de inverter a razão (como se a gravidade maior deixasse o pêndulo mais lento).`,
  sqrt(3),
  () => 2 * sqrt(1 / (4 / 3))
);

q(
  F1, TO, "Molas em série", "dificil",
  R`Um bloco de $2{,}0$ kg está preso a duas molas ligadas EM SÉRIE, de constantes $300$ N/m e $600$ N/m. Qual o período de oscilação, em segundos?`,
  R`$\dfrac{\pi}{5}$`,
  [R`$\dfrac{\sqrt{2}\,\pi}{15}$`, R`$\dfrac{\pi}{10}$`, R`$\dfrac{2\pi}{5}$`, R`$10\pi$`],
  R`Em série, a força é a mesma nas duas molas e as elongações se somam: $\dfrac{1}{k_{eq}}=\dfrac{1}{300}+\dfrac{1}{600}$, logo $k_{eq}=200$ N/m. Então $\omega=\sqrt{200/2}=10$ rad/s e $T=\tfrac{2\pi}{10}=\tfrac{\pi}{5}\approx0{,}63$ s. Somar as constantes ($900$ N/m, como em paralelo) dá $\tfrac{\sqrt2\,\pi}{15}$.`,
  PI / 5,
  () => {
    const keq = 1 / (1 / 300 + 1 / 600);
    // mede o período integrando: tempo até a 1ª passagem por x=0 vezes 4
    const t = bissecao((s) => rk4Sistema((u, [x, v]) => [v, -(keq / 2) * x], 0, [1, 0], s)[0], 0.05, 0.3);
    return 4 * t;
  },
  { tol: 1e-4 }
);

q(
  F1, TO, "Onde a cinética é o triplo da potencial", "medio",
  R`Num oscilador harmônico simples de amplitude $A$, em que posição $|x|$, como fração de $A$, a energia cinética é o TRIPLO da energia potencial elástica?`,
  R`$\dfrac{1}{2}$`,
  [R`$\dfrac{1}{\sqrt{3}}$`, R`$\dfrac{1}{3}$`, R`$\dfrac{\sqrt{3}}{2}$`, R`$\dfrac{1}{4}$`],
  R`A energia total é $E=\tfrac12kA^{2}$. Se $K=3U$, então $E=4U$ e $U=\tfrac{E}{4}$: $\tfrac12kx^{2}=\tfrac14\cdot\tfrac12kA^{2}$, ou seja, $x^{2}=\tfrac{A^{2}}{4}$ e $|x|=\tfrac{A}{2}$. A armadilha é achar $U=\tfrac{E}{3}$ ou dividir a amplitude (em vez da energia) em partes.`,
  0.5,
  () => bissecao((x) => (1 - x * x) - 3 * x * x, 0.01, 1)
);

q(
  F1, TO, "Pivô que minimiza o período de um pêndulo físico", "dificil",
  R`Uma barra fina e uniforme de comprimento $1{,}2$ m oscila em pequenas amplitudes em torno de um pivô horizontal que passa por ela a uma distância $d$ do seu centro. Para qual $d$, em metros, o período é MÍNIMO?`,
  R`$\dfrac{\sqrt{3}}{5}$`,
  [R`$0{,}6$`, R`$0{,}3$`, R`$\dfrac{\sqrt{3}}{10}$`, R`$0{,}4$`],
  R`Pelo teorema dos eixos paralelos, $I=\tfrac{mL^{2}}{12}+md^{2}$, e o período do pêndulo físico é $T=2\pi\sqrt{\dfrac{I}{mgd}}=2\pi\sqrt{\dfrac{L^{2}/12+d^{2}}{g\,d}}$. Minimizar $\dfrac{L^{2}/12}{d}+d$ dá $d=\dfrac{L}{\sqrt{12}}=\dfrac{1{,}2}{2\sqrt3}=\dfrac{\sqrt3}{5}\approx0{,}35$ m. Pivotar na ponta ($d=0{,}6$) NÃO é o mais rápido; perto do centro ($d\to0$) o período explode.`,
  sqrt(3) / 5,
  () => otimizar((d) => 2 * PI * sqrt((1.44 / 12 + d * d) / (9.8 * d)), [[0.01, 0.6]], "min").p[0],
  { tol: 1e-3 }
);

// ===========================================================================
// Gravitação
// ===========================================================================
q(
  F1, TGR, "Energia para tirar um satélite de órbita", "medio",
  R`Um satélite de massa $m$ está em órbita circular de raio $2R$ em torno de um planeta de massa $M$ e raio $R$. Qual a energia mínima que se deve fornecer para levá-lo ao infinito, em unidades de $\dfrac{GMm}{R}$?`,
  R`$\dfrac{1}{4}$`,
  [R`$\dfrac{1}{2}$`, R`$1$`, R`$\dfrac{3}{4}$`, R`$\dfrac{1}{8}$`],
  R`Em órbita circular, a energia mecânica é $E=-\dfrac{GMm}{2r}$ (a cinética é metade do módulo da potencial). Com $r=2R$: $E=-\dfrac{GMm}{4R}$. Para chegar ao infinito com energia zero basta fornecer $\tfrac14\,\dfrac{GMm}{R}$. Quem cancela só a energia POTENCIAL ($\tfrac{GMm}{2R}$) esquece que o satélite já tem cinética.`,
  0.25,
  () => {
    const r = 2;
    const v2 = 1 / r; // GM = 1, R = 1, m = 1
    return -(0.5 * v2 - 1 / r);
  }
);

q(
  F1, TGR, "Terceira lei de Kepler", "medio",
  R`Um satélite geoestacionário tem período de $24$ h. Qual o período, em horas, de outro satélite da Terra cujo raio orbital é a QUARTA parte do raio geoestacionário?`,
  R`$3$`,
  [R`$6$`, R`$12$`, R`$1{,}5$`, R`$4$`],
  R`Pela terceira lei de Kepler, $T^{2}\propto r^{3}$, então $T'=24\left(\tfrac14\right)^{3/2}=\tfrac{24}{8}=3$ h. Dividir por $4$ (proporção linear) dá $6$ h; usar $T\propto r^{2}$ dá $1{,}5$ h.`,
  3,
  () => {
    // período a partir de v = sqrt(GM/r), T = 2πr/v, com GM escolhido para T(1) = 24
    const GM = (2 * PI) ** 2 / 24 ** 2;
    const r = 0.25;
    return (2 * PI * r) / sqrt(GM / r);
  }
);

q(
  F1, TGR, "Ponto de gravidade nula entre Terra e Lua", "dificil",
  R`A massa da Terra é $81$ vezes a da Lua, e a distância entre os centros é $D$. A que distância do centro da TERRA, como fração de $D$, fica o ponto do segmento em que as duas atrações se anulam?`,
  R`$0{,}9$`,
  [R`$0{,}81$`, R`$0{,}5$`, R`$\dfrac{81}{82}$`, R`$0{,}1$`],
  R`Igualando as atrações: $\dfrac{81M_L}{x^{2}}=\dfrac{M_L}{(D-x)^{2}}$, ou seja, $\dfrac{x}{D-x}=9$ e $x=0{,}9D$. A razão das DISTÂNCIAS é a raiz da razão das massas, porque a força cai com o quadrado; quem usa a razão das massas direto encontra $\tfrac{81}{82}D$.`,
  0.9,
  () => bissecao((x) => 81 / (x * x) - 1 / ((1 - x) ** 2), 0.5, 0.99)
);

q(
  F1, TGR, "Mesma gravidade acima e abaixo da superfície", "dificil",
  R`Modele a Terra como esfera homogênea de raio $R$. A uma profundidade $R/2$, a aceleração da gravidade tem certo valor. A que ALTURA acima da superfície, como múltiplo de $R$, a gravidade tem esse mesmo valor?`,
  R`$\sqrt{2}-1$`,
  [R`$1$`, R`$\dfrac{1}{2}$`, R`$\sqrt{2}$`, R`$2-\sqrt{2}$`],
  R`Dentro de uma esfera homogênea, só a massa interna atrai, e ela cresce com $r^{3}$: $g(r)=g_0\,\dfrac{r}{R}$. A $R/2$ de profundidade, $r=\tfrac R2$ e $g=\tfrac{g_0}{2}$. Fora, $g=g_0\dfrac{R^{2}}{(R+h)^{2}}=\tfrac{g_0}{2}$ dá $R+h=\sqrt2\,R$, ou seja, $h=(\sqrt2-1)R\approx0{,}41R$. Quem supõe a gravidade caindo igual dos dois lados responde $\tfrac12$.`,
  sqrt(2) - 1,
  () => {
    const gDentro = 0.5; // g0 · r/R com r = R/2
    return bissecao((h) => 1 / (1 + h) ** 2 - gDentro, 0, 2);
  }
);

// ===========================================================================
// Grandezas e notação científica
// ===========================================================================
q(
  F1, TN, "Análise dimensional: gota que oscila", "dificil",
  R`O período $T$ de oscilação de uma gota esférica depende só da densidade $\rho$ do líquido, do raio $r$ da gota e da tensão superficial $\sigma$ (unidade N/m). Por análise dimensional, $T\propto\rho^{a}\,r^{b}\,\sigma^{c}$. Quanto vale $b$?`,
  R`$\dfrac{3}{2}$`,
  [R`$\dfrac{1}{2}$`, R`$1$`, R`$2$`, R`$-\dfrac{3}{2}$`],
  R`Dimensões: $[\rho]=\mathrm{kg\,m^{-3}}$, $[r]=\mathrm{m}$ e $[\sigma]=\mathrm{N/m}=\mathrm{kg\,s^{-2}}$. Para dar segundos: kg: $a+c=0$; s: $-2c=1$, então $c=-\tfrac12$ e $a=\tfrac12$; m: $-3a+b=0$, logo $b=\tfrac32$. Resultado: $T\propto\sqrt{\rho r^{3}/\sigma}$; gotas maiores oscilam mais devagar.`,
  1.5,
  () => {
    // kg: a + c = 0 ; m: -3a + b = 0 ; s: -2c = 1
    const [, b] = resolver([[1, 0, 1], [-3, 1, 0], [0, 0, -2]], [0, 0, 1]);
    return b;
  }
);

q(
  F1, TN, "Tempo de Planck por dimensões", "dificil",
  R`O tempo de Planck é a única combinação $t_P=\hbar^{a}G^{b}c^{d}$ com dimensão de tempo, onde $[\hbar]=\mathrm{kg\,m^{2}\,s^{-1}}$, $[G]=\mathrm{m^{3}\,kg^{-1}\,s^{-2}}$ e $[c]=\mathrm{m\,s^{-1}}$. Quanto vale $d$?`,
  R`$-\dfrac{5}{2}$`,
  [R`$-\dfrac{3}{2}$`, R`$\dfrac{5}{2}$`, R`$-\dfrac{1}{2}$`, R`$-5$`],
  R`Igualando expoentes. kg: $a-b=0$. m: $2a+3b+d=0$. s: $-a-2b-d=1$. Com $a=b$: $5a+d=0$ e $-3a-d=1$; somando, $2a=1$, $a=b=\tfrac12$ e $d=-\tfrac52$. Ou seja, $t_P=\sqrt{\hbar G/c^{5}}\approx5\times10^{-44}$ s.`,
  -2.5,
  () => resolver([[1, -1, 0], [2, 3, 1], [-1, -2, -1]], [0, 0, 1])[2]
);

q(
  F1, TN, "Moléculas numa gota", "medio",
  R`Uma gota de água tem volume de $0{,}050$ mL. Usando densidade $1{,}0$ g/mL, massa molar $18$ g/mol e $N_A=6{,}0\times10^{23}\ \mathrm{mol^{-1}}$, quantas moléculas há na gota, aproximadamente?`,
  R`$1{,}7\times10^{21}$`,
  [R`$3{,}0\times10^{22}$`, R`$1{,}7\times10^{18}$`, R`$5{,}4\times10^{23}$`, R`$1{,}7\times10^{24}$`],
  R`Massa: $0{,}050$ g. Mols: $\tfrac{0{,}050}{18}\approx2{,}8\times10^{-3}$ mol. Moléculas: $2{,}8\times10^{-3}\cdot6{,}0\times10^{23}\approx1{,}7\times10^{21}$. Quem esquece de dividir pela massa molar chega em $3{,}0\times10^{22}$; quem converte mL para L sem necessidade perde três ordens de grandeza.`,
  1.6667e21,
  () => (0.05 / 18) * 6.0e23,
  { tol: 1e17, semLatex: true }
);

// ===========================================================================
// Conceitos de movimento
// ===========================================================================
q(
  F1, TC, "Média de velocidades em terços da distância", "medio",
  R`Um carro percorre uma estrada em três trechos de MESMO comprimento, com velocidades constantes de $30$, $60$ e $90$ km/h, nessa ordem. Qual a velocidade escalar média na viagem toda, em km/h?`,
  R`$\dfrac{540}{11}$`,
  [R`$60$`, R`$50$`, R`$45$`, R`$55$`],
  R`Com cada trecho de comprimento $L$, os tempos são $\tfrac{L}{30}+\tfrac{L}{60}+\tfrac{L}{90}=\tfrac{11L}{180}$. A média é $\dfrac{3L}{11L/180}=\dfrac{540}{11}\approx49$ km/h, a média HARMÔNICA. A média aritmética ($60$) só valeria se cada velocidade durasse o mesmo TEMPO; aqui o trecho lento dura mais e pesa mais.`,
  540 / 11,
  () => {
    const L = 7.3;
    return (3 * L) / (L / 30 + L / 60 + L / 90);
  }
);

q(
  F1, TC, "Velocidade escalar média e vetorial média", "medio",
  R`Um corredor percorre meia volta de uma pista circular de raio $50$ m em $20$ s. Qual a razão entre a sua velocidade escalar média e o módulo da sua velocidade vetorial média?`,
  R`$\dfrac{\pi}{2}$`,
  [R`$\pi$`, R`$\dfrac{2}{\pi}$`, R`$1$`, R`$2$`],
  R`A distância percorrida é o arco, $\pi R=50\pi$ m; o deslocamento é o diâmetro, $2R=100$ m. Como o tempo é o mesmo, a razão é $\dfrac{50\pi}{100}=\dfrac{\pi}{2}\approx1{,}57$. A escalar média nunca é menor que o módulo da vetorial média: só são iguais em movimento retilíneo sem volta.`,
  PI / 2,
  () => {
    const n = 2000;
    let s = 0;
    for (let i = 0; i < n; i++) {
      const a = (PI * i) / n;
      const b = (PI * (i + 1)) / n;
      s += norma([50 * cos(b) - 50 * cos(a), 50 * sin(b) - 50 * sin(a)]);
    }
    return s / 100;
  },
  { tol: 1e-5 }
);

// ===========================================================================
// Força e movimento
// ===========================================================================
q(
  F1, TF, "Força horizontal num plano inclinado liso", "medio",
  R`Um bloco de $2{,}0$ kg está sobre um plano inclinado de $30^\circ$, sem atrito. Que força HORIZONTAL, em newtons, mantém o bloco em repouso? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$\dfrac{20\sqrt{3}}{3}$`,
  [R`$10$`, R`$10\sqrt{3}$`, R`$20$`, R`$\dfrac{40\sqrt{3}}{3}$`],
  R`Na direção do plano: $F\cos30^\circ=mg\operatorname{sen}30^\circ$, então $F=mg\tan30^\circ=\dfrac{20}{\sqrt3}=\dfrac{20\sqrt3}{3}\approx11{,}5$ N. A resposta $10$ N é a força PARALELA ao plano ($mg\operatorname{sen}30^\circ$); como a força é horizontal, só uma componente dela ajuda, e é preciso mais. $\tfrac{40\sqrt3}{3}$ é a normal nesse caso.`,
  (20 * sqrt(3)) / 3,
  () => {
    // incógnitas F e N; eixos x (horizontal) e y (vertical)
    const t = PI / 6;
    const [F] = resolver([[1, -sin(t)], [0, cos(t)]], [0, 20]);
    return F;
  }
);

q(
  F1, TF, "Ângulo ótimo para arrastar com atrito", "dificil",
  R`Um caixote de $10$ kg é arrastado sobre o chão, com coeficiente de atrito cinético $0{,}75$, por uma corda que pode ser puxada em qualquer ângulo acima da horizontal. Qual a MENOR força na corda, em newtons, que o mantém em velocidade constante? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$60$`,
  [R`$75$`, R`$45$`, R`$80$`, R`$100$`],
  R`Com a corda a um ângulo $\theta$: $F\cos\theta=\mu N$ e $N=mg-F\operatorname{sen}\theta$, logo $F=\dfrac{\mu mg}{\cos\theta+\mu\operatorname{sen}\theta}$. O denominador é máximo quando $\tan\theta=\mu$, e vale $\sqrt{1+\mu^{2}}=1{,}25$. Então $F_{min}=\tfrac{75}{1{,}25}=60$ N, com a corda a cerca de $37^\circ$. Puxar na horizontal exige $75$ N: inclinar a corda alivia a normal e o atrito.`,
  60,
  () => otimizar((t) => (0.75 * 100) / (cos(t) + 0.75 * sin(t)), [[0, PI / 2]], "min").valor,
  { tol: 1e-4 }
);

q(
  F1, TF, "Bloco sobre bloco: maior força sem escorregar", "medio",
  R`Um bloco de $2{,}0$ kg está sobre outro de $3{,}0$ kg, que se apoia num chão sem atrito. O coeficiente de atrito ESTÁTICO entre os blocos é $0{,}40$. Uma força horizontal é aplicada no bloco DE BAIXO. Qual o maior valor dela, em newtons, para os dois se moverem juntos? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$20$`,
  [R`$8$`, R`$12$`, R`$50$`, R`$13{,}3$`],
  R`Quem acelera o bloco de cima é só o atrito, que vale no máximo $\mu_s m_1g=8$ N; então a maior aceleração comum é $\tfrac{8}{2}=4\ \mathrm{m/s^2}$. Para o conjunto, $F=(m_1+m_2)a=5\cdot4=20$ N. A resposta $8$ N confunde a força aplicada com o atrito máximo; $12$ N usaria a massa do bloco de baixo.`,
  20,
  () => bissecao((F) => (2 * F) / 5 - 0.4 * 2 * 10, 0, 100)
);

// ===========================================================================
// A terceira lei de Newton
// ===========================================================================
q(
  F1, T3, "Força no suporte de uma máquina de Atwood", "dificil",
  R`Numa máquina de Atwood ideal, blocos de $3{,}0$ kg e $5{,}0$ kg pendem de um fio que passa por uma polia leve presa ao teto. Com os blocos em movimento, qual a força, em newtons, que o suporte da polia faz? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$75$`,
  [R`$80$`, R`$37{,}5$`, R`$20$`, R`$60$`],
  R`A aceleração é $a=\dfrac{(5-3)g}{8}=2{,}5\ \mathrm{m/s^2}$ e a tração $T=m_1(g+a)=3\cdot12{,}5=37{,}5$ N. A polia é puxada para baixo pelos DOIS ramos do fio, então o suporte faz $2T=75$ N. É menos que o peso total ($80$ N) porque o centro de massa do sistema está acelerando para baixo.`,
  75,
  () => {
    // incógnitas a e T: 5g - T = 5a ; T - 3g = 3a
    const [a, T] = resolver([[5, 1], [-3, 1]], [50, 30]);
    return a > 0 ? 2 * T : NaN;
  }
);

q(
  F1, T3, "Homem que se içou na cadeirinha", "dificil",
  R`Um pintor de $70$ kg está numa cadeirinha de $10$ kg presa a uma corda que passa por uma polia fixa no alto; ele puxa a outra ponta da corda com as mãos e sobe com velocidade constante. Qual a força, em newtons, que a cadeirinha exerce sobre ele? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$300$`,
  [R`$400$`, R`$700$`, R`$800$`, R`$0$`],
  R`Tomando pintor + cadeirinha como sistema, a corda puxa para cima DUAS vezes (pela cadeirinha e pelas mãos dele): $2T=800$ N, logo $T=400$ N. Isolando o pintor: a corda puxa as mãos para cima com $T$ (terceira lei: ele puxa a corda para baixo), e $N+T=mg$, então $N=700-400=300$ N. Quem esquece que ele também é puxado pela corda responde $700$ N.`,
  300,
  () => {
    // incógnitas T e N: pintor N + T = 700 ; cadeirinha T - N = 100
    const [T, N] = resolver([[1, 1], [1, -1]], [700, 100]);
    return T > 0 ? N : NaN;
  }
);

// ===========================================================================
// Trabalho
// ===========================================================================
q(
  F1, TT, "Teorema trabalho-energia com atrito no plano", "medio",
  R`Um bloco de $2{,}0$ kg parte do repouso no topo de uma rampa de $5{,}0$ m inclinada de $37^\circ$ ($\operatorname{sen}37^\circ=0{,}6$, $\cos37^\circ=0{,}8$), com coeficiente de atrito cinético $0{,}25$. Qual a sua velocidade, em m/s, ao chegar na base? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$2\sqrt{10}$`,
  [R`$2\sqrt{15}$`, R`$2\sqrt{5}$`, R`$\sqrt{10}$`, R`$8$`],
  R`Trabalho do peso: $mg\,L\operatorname{sen}37^\circ=20\cdot5\cdot0{,}6=60$ J. Trabalho do atrito: $-\mu mg\cos37^\circ\,L=-0{,}25\cdot16\cdot5=-20$ J (a normal na rampa é $mg\cos37^\circ$, não $mg$). Pelo teorema, $\tfrac12mv^{2}=40$ J e $v=\sqrt{40}=2\sqrt{10}\approx6{,}3$ m/s. Sem atrito seria $2\sqrt{15}$.`,
  2 * sqrt(10),
  () => {
    const a = 10 * 0.6 - 0.25 * 10 * 0.8;
    const t = bissecao((s) => 0.5 * a * s * s - 5, 0, 10);
    return a * t;
  }
);

q(
  F1, TT, "Compressão máxima de mola após queda", "dificil",
  R`Um bloco de $2{,}0$ kg é solto do repouso $0{,}40$ m acima do topo de uma mola vertical de constante $1000$ N/m. Qual a compressão máxima da mola, em metros? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$\dfrac{1+\sqrt{41}}{50}$`,
  [R`$\dfrac{2\sqrt{10}}{50}$`, R`$\dfrac{\sqrt{41}-1}{50}$`, R`$\dfrac{1+\sqrt{41}}{25}$`, R`$\dfrac{1}{50}$`],
  R`Do ponto de largada ao de compressão máxima $x$ (velocidade nula nos dois), o peso trabalha ao longo de $0{,}40+x$, não só dos $0{,}40$ m: $mg(0{,}40+x)=\tfrac12kx^{2}$, ou $500x^{2}-20x-8=0$. A raiz positiva é $x=\dfrac{20+\sqrt{400+16000}}{1000}=\dfrac{1+\sqrt{41}}{50}\approx0{,}148$ m. Esquecer o trabalho do peso DURANTE a compressão dá $\tfrac{2\sqrt{10}}{50}\approx0{,}126$ m; $\tfrac{1}{50}$ é só o ponto de equilíbrio.`,
  (1 + sqrt(41)) / 50,
  () => {
    // cai livre 0,40 m e depois integra com a mola até a velocidade zerar
    const v0 = sqrt(2 * 10 * 0.4);
    const f = (t, [x, v]) => [v, 10 - (1000 / 2) * x];
    const tPar = bissecao((t) => rk4Sistema(f, 0, [0, v0], t)[1], 0.001, 0.1);
    return rk4Sistema(f, 0, [0, v0], tPar)[0];
  },
  { tol: 1e-5 }
);

q(
  F1, TT, "Potência para subir uma ladeira", "medio",
  R`Um carro de $1000$ kg sobe uma ladeira com velocidade constante de $20$ m/s. A inclinação é tal que $\operatorname{sen}\theta=0{,}05$ e as forças de resistência (ar e rolamento) somam $500$ N. Qual a potência, em kW, que o motor entrega às rodas? Use $g=10\ \mathrm{m/s^2}$.`,
  R`$20$`,
  [R`$10$`, R`$30$`, R`$200$`, R`$15$`],
  R`Velocidade constante: a força motriz equilibra a componente do peso ao longo da ladeira, $mg\operatorname{sen}\theta=500$ N, mais a resistência, $500$ N. Então $P=Fv=1000\cdot20=20\,000$ W $=20$ kW. Quem esquece a componente do peso responde $10$ kW.`,
  20,
  () => ((1000 * 10 * 0.05 + 500) * 20) / 1000
);

finalizar("fisica1_lote4.json", 20261223);

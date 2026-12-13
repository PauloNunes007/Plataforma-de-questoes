// Cálculo II — lote 6 (2026-12-12): só médio/difícil, "questão que exige
// raciocínio". Foco nos tópicos com menos questão difícil no banco (EDO de 1ª e
// 2ª ordem, curvas, várias variáveis). Autorais.
//
// Cada resposta é conferida por um caminho numérico independente da álgebra
// da resolução: EDO por Runge-Kutta direto na equação do enunciado, máximos por
// varredura sobre a restrição, derivadas por diferença central.
//
// Rode: node listas_questoes/gerado/scripts/calculo2_lote6.mjs
import {
  q, finalizar, R,
  simpson, bissecao, rk4, rk4Sistema, tempoEm, dvec, d2vec, cross, norma,
  curvatura, parcial, gradiente, otimizar,
} from "./calculo23_kit.mjs";

const C2 = "Cálculo II";
const E1 = "Equações Diferenciais de Primeira Ordem";
const E2 = "Equações Diferenciais de Segunda Ordem";
const TC = "Funções Vetoriais e Curvas";
const TS = "Superfícies";
const TF = "Funções de Duas e Três Variáveis";
const TM = "Máximos e Mínimos";
const { exp, log, sqrt, sin, cos, PI } = Math;

// ===========================================================================
// EDO de primeira ordem
// ===========================================================================
q(
  C2, E1, "Resfriamento de Newton: achar a constante e usar", "medio",
  R`Um café a $90\,^\circ\mathrm{C}$ é deixado numa sala a $20\,^\circ\mathrm{C}$. Depois de $5$ minutos ele está a $60\,^\circ\mathrm{C}$. Supondo a lei de resfriamento de Newton, $T'=-k\,(T-20)$, quantos minutos depois de servido o café chega a $40\,^\circ\mathrm{C}$?`,
  R`$\dfrac{5\ln(7/2)}{\ln(7/4)}$`,
  [R`$\dfrac{5\ln 7}{\ln(7/4)}$`, R`$\dfrac{5\ln(7/4)}{\ln(7/2)}$`, R`$10$`, R`$\dfrac{5\ln 2}{\ln(7/4)}$`],
  R`A diferença para o ambiente decai exponencialmente: $T-20=70\,e^{-kt}$. De $T(5)=60$: $40=70e^{-5k}$, logo $k=\tfrac15\ln\tfrac74$. Para $T=40$: $20=70e^{-kt}$, ou seja, $kt=\ln\tfrac72$ e $t=\dfrac{5\ln(7/2)}{\ln(7/4)}\approx 11{,}2$ min. Quem responde $10$ supõe queda LINEAR ($20\,^\circ$C a cada $5$ min); mas o café esfria cada vez mais devagar, porque a diferença para a sala diminui.`,
  (5 * log(7 / 2)) / log(7 / 4),
  () => {
    const k = log(7 / 4) / 5;
    return tempoEm((t, T) => -k * (T - 20), 0, 90, 40, 60);
  }
);

q(
  C2, E1, "Logística: tempo até metade da capacidade", "medio",
  R`Uma população segue $P'=0{,}5\,P\left(1-\dfrac{P}{1000}\right)$, com $P(0)=100$ e $t$ em anos. Em quantos anos ela atinge $500$ indivíduos?`,
  R`$4\ln 3$`,
  [R`$2\ln 3$`, R`$8\ln 3$`, R`$4\ln 2$`, R`$\ln 3$`],
  R`A solução logística é $P(t)=\dfrac{1000}{1+A\,e^{-0{,}5t}}$, com $A=\dfrac{1000-100}{100}=9$. Para $P=500$: $1+9e^{-0{,}5t}=2$, ou seja, $e^{-0{,}5t}=\tfrac19$ e $t=2\ln 9=4\ln 3\approx4{,}4$ anos. Note que $500$ é metade da capacidade: é o ponto de inflexão, onde a população cresce mais rápido.`,
  4 * log(3),
  () => tempoEm((t, P) => 0.5 * P * (1 - P / 1000), 0, 100, 500, 20)
);

q(
  C2, E1, "Tanque com volume variável (fator integrante)", "dificil",
  R`Um tanque tem $100$ L de água pura. Entra salmoura com $0{,}2$ kg de sal por litro a $5$ L/min, e a mistura (homogênea) sai a $3$ L/min. Quantos kg de sal há no tanque depois de $50$ min?`,
  R`$40-5\sqrt{2}$`,
  [R`$40$`, R`$50-5\sqrt{2}$`, R`$40-10\sqrt{2}$`, R`$20-5\sqrt{2}$`],
  R`O volume cresce: $V(t)=100+2t$. O sal $Q$ obedece $Q'=\underbrace{0{,}2\cdot5}_{\text{entra}}-\underbrace{3\,\dfrac{Q}{100+2t}}_{\text{sai}}$, linear. Fator integrante $(100+2t)^{3/2}$:
$$\big[(100+2t)^{3/2}Q\big]'=(100+2t)^{3/2}\ \Rightarrow\ (100+2t)^{3/2}Q=\frac{(100+2t)^{5/2}-100^{5/2}}{5}.$$
Em $t=50$, $V=200$: $Q=\dfrac{200}{5}-\dfrac{10^{5}}{5\cdot200^{3/2}}=40-\dfrac{10^5}{10^4\sqrt2}=40-5\sqrt2\approx32{,}9$ kg. O erro mais comum é tratar o volume como fixo em $100$ L.`,
  40 - 5 * sqrt(2),
  () => rk4((t, Q) => 1 - (3 * Q) / (100 + 2 * t), 0, 0, 50)
);

q(
  C2, E1, "Bernoulli: trocar a variável", "dificil",
  R`Seja $y$ a solução de $y'-y=-e^{x}y^{2}$ com $y(0)=1$. Quanto vale $y(\ln 2)$?`,
  R`$\dfrac{4}{5}$`,
  [R`$\dfrac{2}{3}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{3}{5}$`, R`$\dfrac{5}{4}$`],
  R`É de Bernoulli com $n=2$: faça $v=1/y$, então $v'=-y'/y^{2}$ e a equação vira $v'+v=e^{x}$, linear. Com fator $e^{x}$: $(e^{x}v)'=e^{2x}$, logo $v=\tfrac12e^{x}+Ce^{-x}$; $v(0)=1$ dá $C=\tfrac12$. Então $y=\dfrac{2}{e^{x}+e^{-x}}$ e $y(\ln2)=\dfrac{2}{2+\frac12}=\dfrac45$.`,
  4 / 5,
  () => rk4((x, y) => y - exp(x) * y * y, 0, 1, log(2))
);

q(
  C2, E1, "Equação exata: seguir a curva de nível", "medio",
  R`A solução de $(2xy+3)\,dx+(x^{2}+4y)\,dy=0$ com $y(1)=1$ está definida até $x=0$. Quanto vale $y(0)$?`,
  R`$\sqrt{3}$`,
  [R`$\sqrt{6}$`, R`$\dfrac{3}{2}$`, R`$\sqrt{2}$`, R`$2$`],
  R`É exata, pois $\partial_y(2xy+3)=2x=\partial_x(x^{2}+4y)$. Um potencial é $F(x,y)=x^{2}y+3x+2y^{2}$, e a solução fica na curva de nível que passa por $(1,1)$: $F=1+3+2=6$. Em $x=0$: $2y^{2}=6$, então $y=\sqrt3$ (o ramo positivo, que é o que sai de $y(1)=1$).`,
  sqrt(3),
  () => rk4((x, y) => -(2 * x * y + 3) / (x * x + 4 * y), 1, 1, 0)
);

q(
  C2, E1, "Linear: a única condição inicial que fica limitada", "medio",
  R`Considere $y'=y-2e^{-x}$. Para qual valor de $y(0)$ a solução permanece limitada quando $x\to+\infty$?`,
  R`$1$`,
  [R`$0$`, R`$2$`, R`$-1$`, R`$\dfrac{1}{2}$`],
  R`A solução geral é $y=e^{-x}+Ce^{x}$ (a particular $Ae^{-x}$ dá $-A=A-2$, $A=1$). O termo $Ce^{x}$ explode a menos que $C=0$; então só $y=e^{-x}$ fica limitada, e ela tem $y(0)=1$. Qualquer outro valor, por menor que seja a diferença, acaba indo para $\pm\infty$.`,
  1,
  () => bissecao((y0) => rk4((x, y) => y - 2 * exp(-x), 0, y0, 6) - exp(-6), 0, 2)
);

// ===========================================================================
// EDO de segunda ordem
// ===========================================================================
q(
  C2, E2, "Subamortecido com condições iniciais", "medio",
  R`Um circuito RLC sem fonte tem a carga $q(t)$ regida por $q''+2q'+10q=0$, com $q(0)=0$ e $q'(0)=6$. Quanto vale $q\!\left(\dfrac{\pi}{6}\right)$?`,
  R`$2e^{-\pi/6}$`,
  [R`$2e^{-\pi/3}$`, R`$3e^{-\pi/6}$`, R`$e^{-\pi/6}$`, R`$2e^{\pi/6}$`],
  R`A característica $r^{2}+2r+10=0$ dá $r=-1\pm3i$, então $q=e^{-t}(A\cos3t+B\operatorname{sen}3t)$. $q(0)=A=0$ e $q'(0)=-A+3B=6$, logo $B=2$. Em $t=\tfrac{\pi}{6}$: $q=2e^{-\pi/6}\operatorname{sen}\tfrac{\pi}{2}=2e^{-\pi/6}$. Quem esquece que a derivada de $e^{-t}\operatorname{sen}3t$ em $0$ é só $3$ (o termo $-e^{-t}\operatorname{sen}3t$ zera ali) costuma errar $B$.`,
  2 * exp(-PI / 6),
  () => rk4Sistema((t, [y, v]) => [v, -2 * v - 10 * y], 0, [0, 6], PI / 6)[0]
);

q(
  C2, E2, "Ressonância: forçamento na frequência natural", "dificil",
  R`Seja $y$ a solução de $y''+9y=6\cos3t$ com $y(0)=0$ e $y'(0)=0$. Quanto vale $y\!\left(\dfrac{\pi}{6}\right)$?`,
  R`$\dfrac{\pi}{6}$`,
  [R`$\dfrac{\pi}{3}$`, R`$\dfrac{\pi}{2}$`, R`$\dfrac{1}{3}$`, R`$\dfrac{\pi}{18}$`],
  R`O forçamento $\cos3t$ já é solução da homogênea, então a tentativa $A\cos3t$ falha; tente $y_p=t(A\cos3t+B\operatorname{sen}3t)$. Substituindo, só sobra $6B\cos3t-6A\operatorname{sen}3t=6\cos3t$: $B=1$, $A=0$. Logo $y_p=t\operatorname{sen}3t$, que já satisfaz $y(0)=0$ e $y'(0)=0$, então $y=t\operatorname{sen}3t$. Em $\tfrac{\pi}{6}$: $y=\tfrac{\pi}{6}$. A amplitude cresce linearmente com $t$: é a ressonância.`,
  PI / 6,
  () => rk4Sistema((t, [y, v]) => [v, 6 * cos(3 * t) - 9 * y], 0, [0, 0], PI / 6)[0]
);

q(
  C2, E2, "Coeficientes a determinar com raiz repetida no forçamento", "dificil",
  R`Seja $y$ a solução de $y''-4y'+3y=2e^{3x}$ com $y(0)=0$ e $y'(0)=0$. Quanto vale $y(1)$?`,
  R`$\dfrac{e^{3}+e}{2}$`,
  [R`$\dfrac{e^{3}-e}{2}$`, R`$e^{3}$`, R`$\dfrac{e^{3}+e}{4}$`, R`$e^{3}+e$`],
  R`As raízes de $r^{2}-4r+3$ são $1$ e $3$; como $e^{3x}$ já é solução da homogênea, a tentativa $Ae^{3x}$ dá $0=2e^{3x}$ e falha. Tente $y_p=Axe^{3x}$: $y_p'=Ae^{3x}(1+3x)$, $y_p''=Ae^{3x}(6+9x)$, e a equação vira $2Ae^{3x}=2e^{3x}$, então $A=1$. Geral: $y=c_1e^{x}+c_2e^{3x}+xe^{3x}$. As condições dão $c_1+c_2=0$ e $c_1+3c_2+1=0$, logo $c_2=-\tfrac12$, $c_1=\tfrac12$. Em $x=1$: $y=\tfrac{e}{2}-\tfrac{e^{3}}{2}+e^{3}=\dfrac{e^{3}+e}{2}$.`,
  (exp(3) + exp(1)) / 2,
  () => rk4Sistema((x, [y, v]) => [v, 2 * exp(3 * x) + 4 * v - 3 * y], 0, [0, 0], 1)[0]
);

q(
  C2, E2, "Massa-mola: amortecimento crítico", "medio",
  R`Um sistema massa-mola obedece $x''+c\,x'+16x=0$. Escolha $c>0$ de modo que o amortecimento seja CRÍTICO. Com esse $c$, $x(0)=1$ e $x'(0)=0$, quanto vale $x\!\left(\tfrac12\right)$?`,
  R`$3e^{-2}$`,
  [R`$e^{-2}$`, R`$2e^{-2}$`, R`$3e^{-1}$`, R`$5e^{-2}$`],
  R`Crítico é quando a característica $r^{2}+cr+16$ tem raiz dupla: $c^{2}=64$, $c=8$, raiz $r=-4$. Então $x=(A+Bt)e^{-4t}$; $x(0)=A=1$ e $x'(0)=B-4A=0$, logo $B=4$. Em $t=\tfrac12$: $x=(1+2)e^{-2}=3e^{-2}$. Quem esquece o termo $Bt$ (achando que raiz dupla dá só uma exponencial) não consegue satisfazer as duas condições.`,
  3 * exp(-2),
  () => rk4Sistema((t, [x, v]) => [v, -8 * v - 16 * x], 0, [1, 0], 0.5)[0]
);

q(
  C2, E2, "Euler-Cauchy com raiz dupla", "dificil",
  R`Seja $y$ a solução de $x^{2}y''-3xy'+4y=0$, para $x>0$, com $y(1)=1$ e $y'(1)=0$. Quanto vale $y(e)$?`,
  R`$-e^{2}$`,
  [R`$e^{2}$`, R`$-2e^{2}$`, R`$-e$`, R`$0$`],
  R`Tentando $y=x^{r}$: $r(r-1)-3r+4=r^{2}-4r+4=0$, raiz dupla $r=2$. Com raiz dupla, a segunda solução ganha um $\ln x$: $y=x^{2}(A+B\ln x)$. $y(1)=A=1$; $y'=2x(A+B\ln x)+Bx$, então $y'(1)=2A+B=0$ e $B=-2$. Em $x=e$: $y=e^{2}(1-2)=-e^{2}$.`,
  -exp(2),
  () => rk4Sistema((x, [y, v]) => [v, (3 * x * v - 4 * y) / (x * x)], 1, [1, 0], Math.E)[0]
);

// ===========================================================================
// Funções vetoriais e curvas
// ===========================================================================
q(
  C2, TC, "Comprimento de uma espiral cônica", "medio",
  R`Qual o comprimento da curva $\vec r(t)=\left(e^{t}\cos t,\ e^{t}\operatorname{sen}t,\ e^{t}\right)$ para $0\le t\le\ln2$?`,
  R`$\sqrt{3}$`,
  [R`$\sqrt{2}$`, R`$2\sqrt{3}$`, R`$\sqrt{3}\ln2$`, R`$3$`],
  R`$\vec r'(t)=e^{t}\left(\cos t-\operatorname{sen}t,\ \operatorname{sen}t+\cos t,\ 1\right)$. As duas primeiras componentes ao quadrado somam $2$ (os termos cruzados se cancelam), então $|\vec r'|=e^{t}\sqrt{3}$. Logo $L=\sqrt3\int_0^{\ln2}e^{t}\,dt=\sqrt3\,(2-1)=\sqrt3$.`,
  sqrt(3),
  () => simpson((t) => norma(dvec((s) => [exp(s) * cos(s), exp(s) * sin(s), exp(s)], t)), 0, log(2))
);

q(
  C2, TC, "Componente normal da aceleração", "dificil",
  R`Uma partícula se move por $\vec r(t)=\left(t,\ t^{2},\ \tfrac{2}{3}t^{3}\right)$. Qual é a componente NORMAL da aceleração em $t=1$?`,
  R`$2$`,
  [R`$4$`, R`$2\sqrt{5}$`, R`$1$`, R`$\sqrt{2}$`],
  R`$\vec v=(1,2t,2t^{2})$ e $|\vec v|^{2}=1+4t^{2}+4t^{4}=(1+2t^{2})^{2}$, então $|\vec v|=1+2t^{2}$ e a componente tangencial é $a_T=\tfrac{d}{dt}|\vec v|=4t=4$. Como $\vec a=(0,2,4t)$, $|\vec a|^{2}=20$ em $t=1$, e $a_N=\sqrt{|\vec a|^{2}-a_T^{2}}=\sqrt{20-16}=2$. Quem responde $2\sqrt5$ deu o módulo da aceleração inteira.`,
  2,
  () => {
    const r = (s) => [s, s * s, (2 / 3) * s ** 3];
    const v = dvec(r, 1);
    const a = d2vec(r, 1, 1e-3);
    return norma(cross(v, a)) / norma(v);
  },
  { tol: 1e-3 }
);

q(
  C2, TC, "Onde a curvatura de y = ln x é máxima", "dificil",
  R`Qual é a MAIOR curvatura que o gráfico de $y=\ln x$ atinge?`,
  R`$\dfrac{2\sqrt{3}}{9}$`,
  [R`$\dfrac{\sqrt{3}}{9}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{2\sqrt{2}}{9}$`, R`$\dfrac{\sqrt{2}}{4}$`],
  R`Para um gráfico, $\kappa=\dfrac{|y''|}{(1+y'^{2})^{3/2}}=\dfrac{1/x^{2}}{(1+1/x^{2})^{3/2}}=\dfrac{x}{(x^{2}+1)^{3/2}}$. Derivando, o numerador fica $(x^{2}+1)-3x^{2}$, que zera em $x=\tfrac{1}{\sqrt2}$. Lá, $\kappa=\dfrac{1/\sqrt2}{(3/2)^{3/2}}=\dfrac{2}{3\sqrt3}=\dfrac{2\sqrt3}{9}\approx0{,}385$. A curva é quase reta perto de $x=0$ (vertical) e para $x$ grande (horizontal); a curva mais "dobra" no meio.`,
  (2 * sqrt(3)) / 9,
  () => otimizar((t) => curvatura((s) => [s, log(s)], t), [[0.05, 5]], "max").valor,
  { tol: 1e-3 }
);

// ===========================================================================
// Superfícies
// ===========================================================================
q(
  C2, TS, "Plano tangente a um elipsoide e distância à origem", "medio",
  R`Qual a distância da origem ao plano tangente ao elipsoide $x^{2}+2y^{2}+3z^{2}=6$ no ponto $(1,1,1)$?`,
  R`$\dfrac{6}{\sqrt{14}}$`,
  [R`$\dfrac{6}{\sqrt{6}}$`, R`$\dfrac{3}{\sqrt{14}}$`, R`$\sqrt{3}$`, R`$\dfrac{6}{14}$`],
  R`O gradiente de $F=x^{2}+2y^{2}+3z^{2}$ em $(1,1,1)$ é $(2,4,6)$, normal à superfície. O plano tangente é $2(x-1)+4(y-1)+6(z-1)=0$, ou $x+2y+3z=6$. A distância da origem é $\dfrac{|0-6|}{\sqrt{1+4+9}}=\dfrac{6}{\sqrt{14}}\approx1{,}60$, menor que $|(1,1,1)|=\sqrt3$, como deve ser.`,
  6 / sqrt(14),
  () => otimizar((x, y) => norma([x, y, (6 - x - 2 * y) / 3]), [[-3, 3], [-3, 3]], "min").valor,
  { tol: 1e-3 }
);

q(
  C2, TS, "Projeção da interseção de paraboloide e plano", "medio",
  R`O paraboloide $z=x^{2}+y^{2}$ e o plano $z=2x+3$ se cortam numa curva. A projeção dessa curva no plano $xy$ delimita uma região de que área?`,
  R`$4\pi$`,
  [R`$2\pi$`, R`$3\pi$`, R`$9\pi$`, R`$\pi$`],
  R`Igualando: $x^{2}+y^{2}=2x+3$, ou seja, $(x-1)^{2}+y^{2}=4$. A projeção é uma circunferência de centro $(1,0)$ e raio $2$, que delimita área $4\pi$. A curva no espaço é uma elipse inclinada, mas a pergunta é sobre a sombra dela no plano $xy$.`,
  4 * PI,
  () => simpson((x) => 2 * sqrt(Math.max(0, 3 + 2 * x - x * x)), -1, 3)
);

// ===========================================================================
// Funções de duas e três variáveis
// ===========================================================================
q(
  C2, TF, "Taxa máxima de variação", "medio",
  R`Seja $f(x,y,z)=x^{2}y+e^{yz}$. Qual é a maior taxa de variação de $f$ no ponto $(1,2,0)$?`,
  R`$\sqrt{21}$`,
  [R`$\sqrt{17}$`, R`$7$`, R`$\sqrt{5}$`, R`$2\sqrt{5}$`],
  R`$\nabla f=\left(2xy,\ x^{2}+ze^{yz},\ ye^{yz}\right)=(4,1,2)$ no ponto. A taxa máxima é o módulo do gradiente, atingida na direção dele: $\sqrt{16+1+4}=\sqrt{21}$. Quem soma as componentes ($7$) confunde o módulo com a derivada na direção $(1,1,1)$ sem normalizar.`,
  sqrt(21),
  () => norma(gradiente((x, y, z) => x * x * y + exp(y * z), [1, 2, 0]))
);

q(
  C2, TF, "Derivação implícita em três variáveis", "medio",
  R`A equação $x^{2}+yz+z^{3}=3$ define $z=z(x,y)$ perto de $(1,1,1)$. Quanto vale $\dfrac{\partial z}{\partial x}+\dfrac{\partial z}{\partial y}$ nesse ponto?`,
  R`$-\dfrac{3}{4}$`,
  [R`$\dfrac{3}{4}$`, R`$-\dfrac{1}{2}$`, R`$-1$`, R`$-\dfrac{1}{4}$`],
  R`Com $F=x^{2}+yz+z^{3}$: $z_x=-\dfrac{F_x}{F_z}=-\dfrac{2x}{y+3z^{2}}=-\dfrac{2}{4}$ e $z_y=-\dfrac{F_y}{F_z}=-\dfrac{z}{y+3z^{2}}=-\dfrac14$. Soma: $-\tfrac34$. O sinal de menos é o que mais se esquece: a fórmula vem de derivar $F(x,y,z(x,y))=3$ e isolar $z_x$.`,
  -3 / 4,
  () => {
    const z = (x, y) => bissecao((t) => x * x + y * t + t ** 3 - 3, 0, 2);
    return parcial(z, [1, 1], 0, 1e-4) + parcial(z, [1, 1], 1, 1e-4);
  },
  { tol: 1e-4 }
);

q(
  C2, TF, "Limite que depende do caminho parabólico", "dificil",
  R`Considere $f(x,y)=\dfrac{x^{2}y}{x^{4}+y^{2}}$. Ao longo de retas pela origem, $f\to0$. Ao longo das parábolas $y=mx^{2}$, porém, o limite em $(0,0)$ depende de $m$. Qual é o MAIOR valor que esse limite pode assumir?`,
  R`$\dfrac{1}{2}$`,
  [R`$1$`, R`$0$`, R`$\dfrac{1}{4}$`, R`$2$`],
  R`Em $y=mx^{2}$: $f=\dfrac{mx^{4}}{x^{4}+m^{2}x^{4}}=\dfrac{m}{1+m^{2}}$, constante ao longo da parábola. Esse valor é máximo em $m=1$ (pois $1+m^{2}\ge2m$), e vale $\tfrac12$. Como caminhos diferentes dão limites diferentes, o limite em $(0,0)$ não existe, mesmo com todas as retas dando $0$.`,
  0.5,
  () => otimizar((m) => {
    const x = 1e-3;
    const y = m * x * x;
    return (x * x * y) / (x ** 4 + y * y);
  }, [[-5, 5]], "max").valor,
  { tol: 1e-4 }
);

q(
  C2, TF, "Aproximação linear (diferencial)", "medio",
  R`Use a aproximação linear de $f(x,y)=\sqrt{x^{2}+y^{2}}$ em $(3,4)$ para estimar $f(3{,}06;\ 3{,}92)$.`,
  R`$4{,}972$`,
  [R`$5{,}028$`, R`$4{,}964$`, R`$4{,}986$`, R`$5$`],
  R`$f(3,4)=5$ e $\nabla f=\left(\tfrac{x}{f},\tfrac{y}{f}\right)=\left(\tfrac35,\tfrac45\right)$. Então $f\approx5+\tfrac35(0{,}06)+\tfrac45(-0{,}08)=5+0{,}036-0{,}064=4{,}972$. O valor exato é $4{,}9725\ldots$; o erro da aproximação é de ordem $10^{-4}$.`,
  4.972,
  () => {
    const f = (x, y) => sqrt(x * x + y * y);
    const g = gradiente(f, [3, 4]);
    return f(3, 4) + g[0] * 0.06 + g[1] * -0.08;
  },
  { tol: 1e-6 }
);

// ===========================================================================
// Máximos e mínimos
// ===========================================================================
q(
  C2, TM, "Caixa fechada com fundo mais caro", "dificil",
  R`Uma caixa retangular FECHADA deve ter volume $12\ \mathrm{m}^{3}$. O fundo custa $\text{R\$}\,4$ por $\mathrm{m}^{2}$; a tampa e as quatro laterais, $\text{R\$}\,2$ por $\mathrm{m}^{2}$. Qual o menor custo possível, em reais?`,
  R`$72$`,
  [R`$48$`, R`$96$`, R`$64$`, R`$84$`],
  R`Com base $x\times y$ e altura $z=\dfrac{12}{xy}$: fundo $4xy$, tampa $2xy$, laterais $2(2xz+2yz)$. Então $C=6xy+4z(x+y)=6xy+\dfrac{48}{y}+\dfrac{48}{x}$. Zerando as derivadas: $6y=\dfrac{48}{x^{2}}$ e $6x=\dfrac{48}{y^{2}}$, que forçam $x=y$ e $x^{3}=8$: $x=y=2$, $z=3$. Custo: $C=24+24+24=72$ reais. A caixa ótima é mais alta que larga, porque a área da base (cara) é a que mais pesa.`,
  72,
  () => otimizar((x, y) => 6 * x * y + 48 / y + 48 / x, [[0.5, 6], [0.5, 6]], "min").valor,
  { tol: 1e-3 }
);

q(
  C2, TM, "Contar pontos de sela", "medio",
  R`Quantos pontos de sela tem $f(x,y)=x^{3}-3x+y^{3}-12y$?`,
  R`$2$`,
  [R`$0$`, R`$1$`, R`$3$`, R`$4$`],
  R`Os críticos vêm de $3x^{2}-3=0$ e $3y^{2}-12=0$: $x=\pm1$, $y=\pm2$, quatro pontos. A hessiana é diagonal, $\operatorname{diag}(6x,6y)$, com $D=36xy$. Há sela onde $D<0$, isto é, $x$ e $y$ com sinais opostos: $(1,-2)$ e $(-1,2)$. Os outros dois são mínimo $(1,2)$ e máximo $(-1,-2)$.`,
  2,
  () => {
    let n = 0;
    for (const x of [-1, 1]) for (const y of [-2, 2]) {
      const f = (a, b) => a ** 3 - 3 * a + b ** 3 - 12 * b;
      const fxx = parcial((a, b) => parcial(f, [a, b], 0), [x, y], 0, 1e-3);
      const fyy = parcial((a, b) => parcial(f, [a, b], 1), [x, y], 1, 1e-3);
      if (fxx * fyy < 0) n++;
    }
    return n;
  }
);

q(
  C2, TM, "Máximo absoluto num disco (interior e fronteira)", "dificil",
  R`Qual o valor MÁXIMO de $f(x,y)=x^{2}+2y^{2}-x$ no disco $x^{2}+y^{2}\le1$?`,
  R`$\dfrac{9}{4}$`,
  [R`$2$`, R`$3$`, R`$\dfrac{5}{2}$`, R`$\dfrac{1}{4}$`],
  R`Dentro do disco, o único crítico é $\left(\tfrac12,0\right)$, onde $f=-\tfrac14$: é o mínimo. O máximo está na fronteira. Lá $y^{2}=1-x^{2}$ e $f=x^{2}+2-2x^{2}-x=2-x^{2}-x$, com $x\in[-1,1]$; esse polinômio é máximo em $x=-\tfrac12$: $f=2-\tfrac14+\tfrac12=\tfrac94$. Quem só testa os "cantos" $x=\pm1$ (onde $f=0$ e $f=2$) erra para $2$.`,
  9 / 4,
  () => otimizar((t) => {
    const x = cos(t);
    const y = sin(t);
    return x * x + 2 * y * y - x;
  }, [[0, 2 * PI]], "max").valor,
  { tol: 1e-4 }
);

finalizar("calculo2_lote6.json", 20261220);

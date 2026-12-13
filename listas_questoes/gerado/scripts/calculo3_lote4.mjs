// Cálculo III — lote 4 (2026-12-12): só médio/difícil. Inverter a ordem para
// conseguir integrar, região bem escolhida, teorema que poupa a conta (e a
// armadilha de aplicar o teorema sem fechar a superfície). Autorais.
//
// Toda resposta é conferida integrando DIRETO o objeto do enunciado (a
// curva/superfície parametrizada, a ordem original), nunca repetindo a conta
// da resolução: se o teorema foi aplicado errado, os dois lados discordam.
//
// Rode: node listas_questoes/gerado/scripts/calculo3_lote4.mjs
import {
  q, finalizar, R,
  simpson, dupla, duplaPolar, triplaEsferica, linhaEscalar, linhaVetorial, superficieEscalar, fluxo,
} from "./calculo23_kit.mjs";

const C3 = "Cálculo III";
const TD = "Integrais Duplas";
const TT = "Integrais Triplas";
const TL = "Integral de Linha";
const TS = "Integrais de Superfície";
const TK = "Teorema de Stokes";
const TG = "Teorema de Gauss";
const { exp, sqrt, sin, cos, PI } = Math;

// ===========================================================================
// Integrais duplas
// ===========================================================================
q(
  C3, TD, "Inverter a ordem para integrar", "dificil",
  R`Calcule $\displaystyle\int_{0}^{1}\int_{\sqrt{y}}^{1}\sqrt{x^{3}+1}\;dx\,dy$.`,
  R`$\dfrac{2\left(2\sqrt{2}-1\right)}{9}$`,
  [R`$\dfrac{2\sqrt{2}-1}{9}$`, R`$\dfrac{2\left(2\sqrt{2}-1\right)}{3}$`, R`$\dfrac{4\sqrt{2}}{9}$`, R`$\dfrac{2\sqrt{2}-1}{3}$`],
  R`Na ordem dada não há primitiva elementar de $\sqrt{x^{3}+1}$. A região é $0\le y\le1$, $\sqrt y\le x\le1$, ou seja, $0\le x\le1$ e $0\le y\le x^{2}$. Invertendo:
$$\int_0^1\!\int_0^{x^{2}}\sqrt{x^{3}+1}\,dy\,dx=\int_0^1x^{2}\sqrt{x^{3}+1}\,dx=\frac{2}{9}\Big[(x^{3}+1)^{3/2}\Big]_0^1=\frac{2(2\sqrt2-1)}{9}.$$
O $x^{2}$ que aparece ao integrar em $y$ é exatamente o que faltava para a substituição $u=x^{3}+1$.`,
  (2 * (2 * sqrt(2) - 1)) / 9,
  () => dupla((y, x) => sqrt(x ** 3 + 1), 0, 1, (y) => sqrt(y), 1, 400),
  { tol: 1e-4 }
);

q(
  C3, TD, "Área em polares entre duas curvas", "dificil",
  R`Qual a área da região que está DENTRO da cardioide $r=1+\cos\theta$ e FORA da circunferência $r=1$?`,
  R`$2+\dfrac{\pi}{4}$`,
  [R`$2+\dfrac{\pi}{2}$`, R`$\dfrac{3\pi}{2}-1$`, R`$2-\dfrac{\pi}{4}$`, R`$\dfrac{\pi}{4}$`],
  R`As curvas se cruzam onde $1+\cos\theta=1$, isto é, $\theta=\pm\tfrac{\pi}{2}$; entre esses ângulos a cardioide está por fora. Então
$$A=\frac12\int_{-\pi/2}^{\pi/2}\left[(1+\cos\theta)^{2}-1\right]d\theta=\frac12\int_{-\pi/2}^{\pi/2}\left(2\cos\theta+\cos^{2}\theta\right)d\theta=\frac12\left(4+\frac{\pi}{2}\right)=2+\frac{\pi}{4}.$$
O erro comum é integrar de $0$ a $2\pi$: para $\theta$ além de $\tfrac{\pi}{2}$ a cardioide fica DENTRO do círculo e não há região.`,
  2 + PI / 4,
  () => duplaPolar(() => 1, -PI / 2, PI / 2, 1, (t) => 1 + cos(t), 300),
  { tol: 1e-5 }
);

q(
  C3, TD, "Centro de massa de lâmina com densidade variável", "dificil",
  R`Uma lâmina ocupa o semidisco $x^{2}+y^{2}\le1$, $y\ge0$, e tem densidade $\rho(x,y)=y$. Qual a coordenada $\bar y$ do seu centro de massa?`,
  R`$\dfrac{3\pi}{16}$`,
  [R`$\dfrac{4}{3\pi}$`, R`$\dfrac{3\pi}{8}$`, R`$\dfrac{\pi}{8}$`, R`$\dfrac{2}{3}$`],
  R`Massa: $M=\iint y\,dA=\int_0^{\pi}\!\int_0^1 r\operatorname{sen}\theta\,r\,dr\,d\theta=\tfrac23$. Momento: $\iint y^{2}\,dA=\int_0^{\pi}\operatorname{sen}^{2}\theta\,d\theta\int_0^1r^{3}dr=\tfrac{\pi}{2}\cdot\tfrac14=\tfrac{\pi}{8}$. Então $\bar y=\dfrac{\pi/8}{2/3}=\dfrac{3\pi}{16}\approx0{,}59$. Com densidade constante seria $\tfrac{4}{3\pi}\approx0{,}42$; a densidade que cresce com $y$ puxa o centro para cima.`,
  (3 * PI) / 16,
  () => duplaPolar((x, y) => y * y, 0, PI, 0, 1) / duplaPolar((x, y) => y, 0, PI, 0, 1),
  { tol: 1e-5 }
);

// ===========================================================================
// Integrais triplas
// ===========================================================================
q(
  C3, TT, "Volume entre dois paraboloides", "medio",
  R`Qual o volume do sólido limitado pelos paraboloides $z=x^{2}+y^{2}$ e $z=8-x^{2}-y^{2}$?`,
  R`$16\pi$`,
  [R`$8\pi$`, R`$32\pi$`, R`$12\pi$`, R`$\dfrac{64\pi}{3}$`],
  R`Eles se encontram onde $x^{2}+y^{2}=8-x^{2}-y^{2}$, ou seja, $r=2$. Em cilíndricas, a altura em cada ponto é $(8-r^{2})-r^{2}=8-2r^{2}$:
$$V=\int_0^{2\pi}\!\int_0^{2}(8-2r^{2})\,r\,dr\,d\theta=2\pi\left[4r^{2}-\frac{r^{4}}{2}\right]_0^{2}=2\pi(16-8)=16\pi.$$`,
  16 * PI,
  () => duplaPolar((x, y) => 8 - 2 * (x * x + y * y), 0, 2 * PI, 0, 2)
);

q(
  C3, TT, "Casquinha de sorvete em esféricas", "medio",
  R`Qual o volume do sólido que está dentro da esfera $x^{2}+y^{2}+z^{2}=4$ e acima do cone $z=\sqrt{\dfrac{x^{2}+y^{2}}{3}}$?`,
  R`$\dfrac{8\pi}{3}$`,
  [R`$\dfrac{16\pi}{3}$`, R`$\dfrac{4\pi}{3}$`, R`$\dfrac{8\pi\left(2-\sqrt{3}\right)}{3}$`, R`$\dfrac{32\pi}{3}$`],
  R`O cone $z=\tfrac{r}{\sqrt3}$ faz $\tan\varphi=\tfrac{r}{z}=\sqrt3$ com o eixo $z$: $\varphi=\tfrac{\pi}{3}$. Em esféricas,
$$V=\int_0^{2\pi}\!\int_0^{\pi/3}\!\int_0^{2}\rho^{2}\operatorname{sen}\varphi\,d\rho\,d\varphi\,d\theta=2\pi\left(1-\cos\tfrac{\pi}{3}\right)\frac{8}{3}=\frac{8\pi}{3}.$$
Cuidado com o ângulo: o cone $z=\sqrt{3(x^{2}+y^{2})}$ (mais fechado) daria $\varphi=\tfrac{\pi}{6}$.`,
  (8 * PI) / 3,
  () => triplaEsferica(() => 1, 0, 2 * PI, 0, PI / 3, 0, 2)
);

q(
  C3, TT, "Integral de z sobre o hemisfério", "medio",
  R`Calcule $\displaystyle\iiint_E z\,dV$, onde $E$ é o hemisfério sólido $x^{2}+y^{2}+z^{2}\le4$, $z\ge0$.`,
  R`$4\pi$`,
  [R`$2\pi$`, R`$8\pi$`, R`$\dfrac{16\pi}{3}$`, R`$\dfrac{4\pi}{3}$`],
  R`Em esféricas, $z=\rho\cos\varphi$:
$$\int_0^{2\pi}\!\int_0^{\pi/2}\!\int_0^{2}\rho\cos\varphi\,\rho^{2}\operatorname{sen}\varphi\,d\rho\,d\varphi\,d\theta=2\pi\cdot\frac12\cdot\frac{2^{4}}{4}=4\pi.$$
Dividindo pelo volume $\tfrac{16\pi}{3}$ vem $\bar z=\tfrac34$, o centroide do hemisfério ($\tfrac38$ do raio).`,
  4 * PI,
  () => triplaEsferica((x, y, z) => z, 0, 2 * PI, 0, PI / 2, 0, 2)
);

// ===========================================================================
// Integral de linha
// ===========================================================================
q(
  C3, TL, "Campo conservativo: o caminho não importa", "medio",
  R`Seja $\vec F=\left(y^{2},\ 2xy+e^{y}\right)$ e $C$ a curva $\vec r(t)=\left(t^{3},\ 2\operatorname{sen}\tfrac{\pi t}{2}\right)$, $0\le t\le1$. Calcule $\displaystyle\int_C\vec F\cdot d\vec r$.`,
  R`$3+e^{2}$`,
  [R`$4+e^{2}$`, R`$e^{2}$`, R`$3+e$`, R`$4$`],
  R`$\partial_y(y^{2})=2y=\partial_x(2xy+e^{y})$, então $\vec F$ é conservativo, com potencial $\varphi=xy^{2}+e^{y}$. A curva vai de $(0,0)$ a $(1,2)$, e a integral é $\varphi(1,2)-\varphi(0,0)=4+e^{2}-1=3+e^{2}$. A parametrização complicada é isca: não precisa usá-la. Quem esquece o $-1$ de $e^{0}$ marca $4+e^{2}$.`,
  3 + exp(2),
  () => linhaVetorial((x, y) => [y * y, 2 * x * y + exp(y)], (t) => [t ** 3, 2 * sin((PI * t) / 2)], 0, 1)
);

q(
  C3, TL, "Massa de um arame helicoidal", "medio",
  R`Um arame tem a forma da hélice $\vec r(t)=(\cos t,\ \operatorname{sen}t,\ t)$, $0\le t\le2\pi$, e densidade $\delta(x,y,z)=z$. Qual a sua massa?`,
  R`$2\sqrt{2}\,\pi^{2}$`,
  [R`$2\pi^{2}$`, R`$\sqrt{2}\,\pi^{2}$`, R`$4\sqrt{2}\,\pi^{2}$`, R`$2\sqrt{2}\,\pi$`],
  R`$|\vec r'(t)|=|(-\operatorname{sen}t,\cos t,1)|=\sqrt2$. Então $M=\int_C z\,ds=\int_0^{2\pi}t\sqrt2\,dt=\sqrt2\cdot\dfrac{(2\pi)^{2}}{2}=2\sqrt2\,\pi^{2}$. Quem esquece o fator $|\vec r'|$ (integra em $dt$ em vez de $ds$) acha $2\pi^{2}$.`,
  2 * sqrt(2) * PI * PI,
  () => linhaEscalar((x, y, z) => z, (t) => [cos(t), sin(t), t], 0, 2 * PI)
);

q(
  C3, TL, "Circulação no quadrado que dá zero", "dificil",
  R`Calcule a circulação $\displaystyle\oint_C\vec F\cdot d\vec r$ do campo $\vec F=\left(x^{2}y,\ xy^{2}\right)$ ao longo da fronteira do quadrado $[0,1]\times[0,1]$, percorrida no sentido anti-horário.`,
  R`$0$`,
  [R`$\dfrac{1}{3}$`, R`$\dfrac{2}{3}$`, R`$-\dfrac{1}{3}$`, R`$1$`],
  R`O campo NÃO é conservativo ($\partial_xQ-\partial_yP=y^{2}-x^{2}\neq0$), e mesmo assim a circulação é nula. Pelo teorema de Green, $\oint=\iint_{[0,1]^{2}}(y^{2}-x^{2})\,dA=\tfrac13-\tfrac13=0$: a simetria do quadrado em relação a $y=x$ cancela tudo. Lado a lado: só os lados $x=1$ (contribui $\tfrac13$) e $y=1$ (contribui $-\tfrac13$) são não nulos. Circulação zero num caminho NÃO prova que o campo é conservativo.`,
  0,
  () => {
    const F = (x, y) => [x * x * y, x * y * y];
    return (
      linhaVetorial(F, (t) => [t, 0], 0, 1) +
      linhaVetorial(F, (t) => [1, t], 0, 1) +
      linhaVetorial(F, (t) => [1 - t, 1], 0, 1) +
      linhaVetorial(F, (t) => [0, 1 - t], 0, 1)
    );
  }
);

// ===========================================================================
// Integrais de superfície
// ===========================================================================
q(
  C3, TS, "Área de um paraboloide", "medio",
  R`Qual a área da parte do paraboloide $z=x^{2}+y^{2}$ que fica abaixo do plano $z=2$?`,
  R`$\dfrac{13\pi}{3}$`,
  [R`$4\pi$`, R`$\dfrac{26\pi}{3}$`, R`$2\pi$`, R`$\dfrac{13\pi}{6}$`],
  R`$dS=\sqrt{1+z_x^{2}+z_y^{2}}\,dA=\sqrt{1+4r^{2}}\,dA$, sobre o disco $r\le\sqrt2$:
$$A=\int_0^{2\pi}\!\int_0^{\sqrt2}\sqrt{1+4r^{2}}\,r\,dr\,d\theta=2\pi\cdot\frac{1}{12}\Big[(1+4r^{2})^{3/2}\Big]_0^{\sqrt2}=\frac{\pi}{6}(27-1)=\frac{13\pi}{3}.$$
Compare: o disco da base tem área $2\pi$; o paraboloide, por ser curvo, tem mais que o dobro.`,
  (13 * PI) / 3,
  () => superficieEscalar(() => 1, (r, t) => [r * cos(t), r * sin(t), r * r], 0, sqrt(2), 0, 2 * PI)
);

q(
  C3, TS, "Fluxo do campo radial por um hemisfério", "medio",
  R`Calcule o fluxo de $\vec F=(x,y,z)$ através do hemisfério $x^{2}+y^{2}+z^{2}=4$, $z\ge0$, com normal apontando para fora.`,
  R`$16\pi$`,
  [R`$8\pi$`, R`$32\pi$`, R`$\dfrac{16\pi}{3}$`, R`$4\pi$`],
  R`Na esfera, a normal unitária para fora é $\hat n=\tfrac{(x,y,z)}{2}$, então $\vec F\cdot\hat n=\tfrac{x^{2}+y^{2}+z^{2}}{2}=2$, constante. O fluxo é $2\cdot\text{área}=2\cdot\tfrac{4\pi\cdot4}{2}=16\pi$. Não precisa parametrizar nada.`,
  16 * PI,
  () => fluxo((x, y, z) => [x, y, z], (p, t) => [2 * sin(p) * cos(t), 2 * sin(p) * sin(t), 2 * cos(p)], 0, PI / 2, 0, 2 * PI)
);

// ===========================================================================
// Teorema de Stokes
// ===========================================================================
q(
  C3, TK, "Stokes com a superfície mais simples", "dificil",
  R`Seja $C$ a curva de interseção do cilindro $x^{2}+y^{2}=1$ com o plano $x+y+z=1$, percorrida no sentido anti-horário visto de cima. Calcule $\displaystyle\oint_C\vec F\cdot d\vec r$ para $\vec F=\left(-y^{3},\ x^{3},\ -z^{3}\right)$.`,
  R`$\dfrac{3\pi}{2}$`,
  [R`$3\pi$`, R`$\dfrac{3\pi}{4}$`, R`$\pi$`, R`$0$`],
  R`$\nabla\times\vec F=\left(0,0,3x^{2}+3y^{2}\right)$. Por Stokes, use a parte do PLANO dentro do cilindro: com $z=1-x-y$ e normal para cima, $d\vec S=(1,1,1)\,dA$, então
$$\oint_C\vec F\cdot d\vec r=\iint_{x^{2}+y^{2}\le1}3(x^{2}+y^{2})\,dA=3\int_0^{2\pi}\!\int_0^1r^{3}\,dr\,d\theta=\frac{3\pi}{2}.$$
A elipse inclinada some da conta: só a projeção no disco importa, porque o rotacional só tem componente $z$.`,
  (3 * PI) / 2,
  () => linhaVetorial((x, y, z) => [-(y ** 3), x ** 3, -(z ** 3)], (t) => [cos(t), sin(t), 1 - cos(t) - sin(t)], 0, 2 * PI)
);

// ===========================================================================
// Teorema de Gauss
// ===========================================================================
q(
  C3, TG, "Divergência em esféricas", "medio",
  R`Calcule o fluxo de $\vec F=\left(x^{3},\ y^{3},\ z^{3}\right)$ para fora da esfera $x^{2}+y^{2}+z^{2}=1$.`,
  R`$\dfrac{12\pi}{5}$`,
  [R`$\dfrac{4\pi}{5}$`, R`$4\pi$`, R`$\dfrac{12\pi}{3}$`, R`$\dfrac{3\pi}{5}$`],
  R`$\nabla\cdot\vec F=3(x^{2}+y^{2}+z^{2})=3\rho^{2}$. Pelo teorema de Gauss,
$$\iiint_B3\rho^{2}\,dV=3\int_0^{2\pi}\!\int_0^{\pi}\!\int_0^1\rho^{4}\operatorname{sen}\varphi\,d\rho\,d\varphi\,d\theta=3\cdot2\pi\cdot2\cdot\frac15=\frac{12\pi}{5}.$$`,
  (12 * PI) / 5,
  () => fluxo((x, y, z) => [x ** 3, y ** 3, z ** 3], (p, t) => [sin(p) * cos(t), sin(p) * sin(t), cos(p)], 0, PI, 0, 2 * PI)
);

q(
  C3, TG, "Fechar a superfície e descontar a tampa", "dificil",
  R`Seja $S$ o paraboloide $z=4-x^{2}-y^{2}$, $z\ge0$, com normal apontando para cima (para fora). Calcule o fluxo de $\vec F=(x,\ y,\ 1)$ através de $S$.`,
  R`$20\pi$`,
  [R`$16\pi$`, R`$12\pi$`, R`$8\pi$`, R`$24\pi$`],
  R`$S$ não é fechada, então feche com o disco $D$: $z=0$, $x^{2}+y^{2}\le4$, normal para baixo. Pelo teorema de Gauss, com $\nabla\cdot\vec F=2$:
$$\iint_S+\iint_D=\iiint 2\,dV=2\int_0^{2\pi}\!\int_0^{2}(4-r^{2})\,r\,dr\,d\theta=2\cdot8\pi=16\pi.$$
No disco, $\vec F\cdot(-\hat k)=-1$, então $\iint_D=-4\pi$. Logo $\iint_S=16\pi+4\pi=20\pi$. Quem aplica Gauss direto na superfície aberta responde $16\pi$.`,
  20 * PI,
  () => fluxo((x, y, z) => [x, y, 1], (r, t) => [r * cos(t), r * sin(t), 4 - r * r], 0, 2, 0, 2 * PI)
);

finalizar("calculo3_lote4.json", 20261221);

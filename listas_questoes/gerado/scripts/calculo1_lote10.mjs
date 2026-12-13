// Lote 10 de Cálculo I — "questões que fazem pensar" (2026-12-12).
//
// A auditoria do banco mostrou que ~78% das questões de Cálculo I eram do tipo
// "Calcule X" curto: conta mecânica, sem leitura. O pedido do dono foi o padrão
// de livro-texto (Stewart / Guidorizzi): problema com contexto, em que o aluno
// precisa DECIDIR o que fazer antes de fazer — otimização, taxas relacionadas,
// análise de gráfico, tangente com condição, área/volume montados a partir de
// uma situação. Todas as questões são AUTORAIS (enunciado e números nossos;
// os livros entram só como referência de gênero — nada copiado).
//
// Dificuldade aqui é "quanto o aluno precisa pensar", não "quão feia é a conta":
//   facil   → uma ideia só, mas não é aplicar fórmula às cegas;
//   medio   → montar o modelo e resolver;
//   dificil → montar o modelo + um passo não óbvio (reflexão, ponto externo,
//             parâmetro, duas fases), sem conta bizarra.
//
// Mesmo kit das levas 5–9: cada questão traz `valor` (forma fechada) e
// `checar` (recomputação numérica independente); `finalizar` só escreve o
// JSON se tudo bater, inclusive o LaTeX da alternativa correta.
//
// Rode: node listas_questoes/gerado/scripts/calculo1_lote10.mjs
import {
  R, q, finalizar, d1, d2, simpson, extremo, bissecao, contarRaizes, limite, resolverParametro,
} from "./calculo1_kit.mjs";

const AD = "Aplicações da Derivada";
const sqrt = Math.sqrt;
const PI = Math.PI;
const E = Math.E;

// ===========================================================================
// OTIMIZAÇÃO
// ===========================================================================
q(
  AD, "Otimização: cerca com um lado livre", "facil",
  R`Um fazendeiro tem $240$ m de cerca para fechar um pasto retangular encostado num rio reto. O lado do rio não precisa de cerca. Qual é a maior área, em m², que ele consegue cercar?`,
  R`$7200$`,
  [R`$3600$`, R`$14400$`, R`$6400$`, R`$4800$`],
  R`Sejam $x$ os dois lados perpendiculares ao rio e $y$ o lado paralelo. A cerca dá $2x+y=240$, logo $A(x)=x(240-2x)=240x-2x^{2}$, com $0<x<120$. $A'(x)=240-4x=0\Rightarrow x=60$ e $y=120$. Como $A''=-4<0$, é máximo: $A=60\cdot120=7200$ m². Repare que o ótimo NÃO é um quadrado: o lado do rio "sai de graça", então vale a pena alongá-lo.`,
  7200,
  () => extremo((x) => x * (240 - 2 * x), 0, 120).valor
);

q(
  AD, "Otimização: caixa aberta a partir de uma folha", "medio",
  R`De uma folha quadrada de papelão de $30$ cm de lado, recortam-se quadrados iguais nos quatro cantos e dobram-se as abas para formar uma caixa sem tampa. Qual é o maior volume possível da caixa, em cm³?`,
  R`$2000$`,
  [R`$1500$`, R`$2500$`, R`$1800$`, R`$2250$`],
  R`Se o recorte tem lado $x$, a base fica $(30-2x)\times(30-2x)$ e a altura é $x$: $V(x)=x(30-2x)^{2}$, $0<x<15$. Derivando, $V'(x)=(30-2x)^{2}-4x(30-2x)=(30-2x)(30-6x)$. No intervalo, a única raiz é $x=5$. Então $V(5)=5\cdot20^{2}=2000$ cm³ (nas pontas $V=0$, logo é o máximo).`,
  2000,
  () => extremo((x) => x * (30 - 2 * x) ** 2, 0, 15).valor
);

q(
  AD, "Otimização: lata de menor área", "medio",
  R`Uma lata cilíndrica fechada deve ter volume $128\pi$ cm³. Para gastar o mínimo de chapa (área total mínima), qual deve ser a razão $\dfrac{h}{r}$ entre a altura e o raio da base?`,
  R`$2$`,
  [R`$1$`, R`$4$`, R`$\dfrac{1}{2}$`, R`$3$`],
  R`Do volume, $\pi r^{2}h=128\pi\Rightarrow h=\dfrac{128}{r^{2}}$. A área é $A(r)=2\pi r^{2}+2\pi rh=2\pi r^{2}+\dfrac{256\pi}{r}$. $A'(r)=4\pi r-\dfrac{256\pi}{r^{2}}=0\Rightarrow r^{3}=64\Rightarrow r=4$, e então $h=\dfrac{128}{16}=8$. Logo $\dfrac{h}{r}=2$: a lata ótima tem altura igual ao diâmetro (vale para qualquer volume).`,
  2,
  () => {
    const r = extremo((r) => 2 * PI * r * r + (256 * PI) / r, 0.5, 20, "min").x;
    return 128 / (r * r) / r;
  },
  { tol: 1e-3 }
);

q(
  AD, "Otimização: ponto da parábola mais próximo", "dificil",
  R`Qual é a menor distância entre o ponto $\left(0,\tfrac{5}{2}\right)$ e a parábola $y=x^{2}$?`,
  R`$\dfrac{3}{2}$`,
  [R`$\dfrac{5}{2}$`, R`$\sqrt{2}$`, R`$2$`, R`$\sqrt{3}$`],
  R`Minimize o QUADRADO da distância (mesmo ponto ótimo, conta mais limpa): $D(x)=x^{2}+\left(x^{2}-\tfrac{5}{2}\right)^{2}$. $D'(x)=2x+4x\left(x^{2}-\tfrac{5}{2}\right)=2x\,(2x^{2}-4)$. As raízes são $x=0$ (com $D=\tfrac{25}{4}$) e $x^{2}=2$ (com $D=2+\tfrac{1}{4}=\tfrac{9}{4}$). O mínimo é $\tfrac{9}{4}$, então a distância mínima é $\tfrac{3}{2}$. A armadilha é ficar com o vértice $(0,0)$, que está a $\tfrac{5}{2}$.`,
  1.5,
  () => sqrt(extremo((x) => x * x + (x * x - 2.5) ** 2, -3, 3, "min").valor)
);

q(
  AD, "Otimização: ponto da curva raiz mais próximo", "medio",
  R`Qual é a distância do ponto $(3,0)$ ao ponto mais próximo da curva $y=\sqrt{x}$?`,
  R`$\dfrac{\sqrt{11}}{2}$`,
  [R`$\sqrt{3}$`, R`$\dfrac{3}{2}$`, R`$\dfrac{\sqrt{13}}{2}$`, R`$2$`],
  R`Para $(x,\sqrt{x})$, o quadrado da distância é $D(x)=(x-3)^{2}+x$. $D'(x)=2(x-3)+1=0\Rightarrow x=\tfrac{5}{2}$, e $D\!\left(\tfrac{5}{2}\right)=\tfrac{1}{4}+\tfrac{5}{2}=\tfrac{11}{4}$. A distância mínima é $\dfrac{\sqrt{11}}{2}$.`,
  sqrt(11) / 2,
  () => sqrt(extremo((x) => (x - 3) ** 2 + x, 0, 10, "min").valor)
);

q(
  AD, "Otimização: janela normanda", "medio",
  R`Uma janela tem a forma de um retângulo encimado por um semicírculo (o diâmetro do semicírculo é o lado de cima do retângulo). Se o perímetro total da janela é $8$ m, qual largura deixa passar o máximo de luz (maior área)?`,
  R`$\dfrac{16}{4+\pi}$`,
  [R`$\dfrac{8}{4+\pi}$`, R`$\dfrac{16}{2+\pi}$`, R`$\dfrac{8}{2+\pi}$`, R`$\dfrac{16}{\pi}$`],
  R`Seja $r$ o raio do semicírculo (largura $2r$) e $h$ a altura do retângulo. O perímetro é $2r+2h+\pi r=8$, logo $h=\dfrac{8-2r-\pi r}{2}$. A área é $A=2rh+\dfrac{\pi r^{2}}{2}=8r-2r^{2}-\dfrac{\pi r^{2}}{2}$. $A'(r)=8-4r-\pi r=0\Rightarrow r=\dfrac{8}{4+\pi}$. A largura é $2r=\dfrac{16}{4+\pi}\approx2{,}24$ m.`,
  16 / (4 + PI),
  () => 2 * extremo((r) => 8 * r - 2 * r * r - (PI * r * r) / 2, 0, 2).x,
  { tol: 1e-3 }
);

q(
  AD, "Otimização: cabo atravessando um rio", "dificil",
  R`Uma usina fica numa margem de um rio reto de $1$ km de largura. Uma fábrica fica na margem oposta, $3$ km rio abaixo. O cabo custa R\$ $5$ mil por km sob a água e R\$ $4$ mil por km em terra. O cabo atravessa o rio em linha reta até um ponto da outra margem e segue por terra até a fábrica. Qual é o custo mínimo, em milhares de reais?`,
  R`$15$`,
  [R`$5\sqrt{10}$`, R`$17$`, R`$\dfrac{46}{3}$`, R`$16$`],
  R`Se o cabo chega à outra margem a $x$ km rio abaixo ($0\le x\le3$), o trecho na água mede $\sqrt{1+x^{2}}$ e o em terra $3-x$: $C(x)=5\sqrt{1+x^{2}}+4(3-x)$. $C'(x)=\dfrac{5x}{\sqrt{1+x^{2}}}-4=0\Rightarrow 25x^{2}=16(1+x^{2})\Rightarrow x=\tfrac{4}{3}$. Então $C=5\cdot\tfrac{5}{3}+4\cdot\tfrac{5}{3}=15$. Compare com as pontas: tudo pela água ($x=3$) custa $5\sqrt{10}\approx15{,}8$ e atravessar reto ($x=0$) custa $17$.`,
  15,
  () => extremo((x) => 5 * sqrt(1 + x * x) + 4 * (3 - x), 0, 3, "min").valor
);


q(
  AD, "Otimização: cone inscrito na esfera", "dificil",
  R`Um cone circular reto está inscrito numa esfera de raio $3$ (o vértice e toda a circunferência da base estão na esfera). Qual é o maior volume possível do cone?`,
  R`$\dfrac{32\pi}{3}$`,
  [R`$\dfrac{16\pi}{3}$`, R`$12\pi$`, R`$\dfrac{64\pi}{9}$`, R`$8\pi$`],
  R`Seja $h$ a altura do cone, com o vértice no polo da esfera. A base fica à distância $|h-3|$ do centro, então seu raio satisfaz $r^{2}=9-(h-3)^{2}=6h-h^{2}$. O volume é $V(h)=\dfrac{\pi}{3}(6h-h^{2})h=\dfrac{\pi}{3}(6h^{2}-h^{3})$, $0<h<6$. $V'(h)=\dfrac{\pi}{3}(12h-3h^{2})=0\Rightarrow h=4$, $r^{2}=8$. Logo $V=\dfrac{\pi}{3}\cdot8\cdot4=\dfrac{32\pi}{3}$.`,
  (32 * PI) / 3,
  () => extremo((h) => (PI / 3) * (6 * h - h * h) * h, 0, 6).valor
);

q(
  AD, "Otimização: lucro com demanda linear", "medio",
  R`Uma loja vende camisetas que custam R\$ $10$ cada para ela. Se o preço de venda for $p$ reais, vende $200-4p$ camisetas por semana. Qual é o maior lucro semanal possível, em reais?`,
  R`$1600$`,
  [R`$1200$`, R`$2000$`, R`$2500$`, R`$900$`],
  R`O lucro é (margem por peça)·(quantidade): $L(p)=(p-10)(200-4p)$, com $10\le p\le50$. $L'(p)=(200-4p)-4(p-10)=240-8p=0\Rightarrow p=30$. Então $L(30)=20\cdot80=1600$. Note que o preço ótimo fica no meio entre o custo ($10$) e o preço em que a demanda zera ($50$).`,
  1600,
  () => extremo((p) => (p - 10) * (200 - 4 * p), 10, 50).valor
);

q(
  AD, "Otimização: menor caminho por reflexão", "dificil",
  R`Dois postes verticais, de alturas $4$ m e $8$ m, estão a $12$ m um do outro. Um fio sai do topo do primeiro, vai até um ponto do chão entre os postes e sobe até o topo do segundo. Qual é o menor comprimento possível do fio?`,
  R`$12\sqrt{2}$`,
  [R`$20$`, R`$4\sqrt{13}$`, R`$16$`, R`$12\sqrt{3}$`],
  R`Se o ponto no chão está a $x$ m do primeiro poste, $L(x)=\sqrt{16+x^{2}}+\sqrt{64+(12-x)^{2}}$. $L'(x)=0$ dá $\dfrac{x}{\sqrt{16+x^{2}}}=\dfrac{12-x}{\sqrt{64+(12-x)^{2}}}$: os ângulos com o chão são iguais (como na reflexão da luz). Isso dá $\dfrac{x}{4}=\dfrac{12-x}{8}\Rightarrow x=4$. Então $L=\sqrt{32}+\sqrt{128}=4\sqrt{2}+8\sqrt{2}=12\sqrt{2}$. Atalho: refletindo o primeiro topo para baixo do chão, o caminho mínimo é a reta entre $(0,-4)$ e $(12,8)$, de comprimento $\sqrt{12^{2}+12^{2}}$.`,
  12 * sqrt(2),
  () => extremo((x) => sqrt(16 + x * x) + sqrt(64 + (12 - x) ** 2), 0, 12, "min").valor
);

q(
  AD, "Otimização: altura máxima de um projétil", "facil",
  R`Uma bola é lançada para cima e sua altura, em metros, após $t$ segundos é $h(t)=-5t^{2}+30t+2$. Qual é a altura máxima atingida?`,
  R`$47$`,
  [R`$45$`, R`$32$`, R`$92$`, R`$50$`],
  R`No ponto mais alto a velocidade é zero: $h'(t)=-10t+30=0\Rightarrow t=3$ s. Então $h(3)=-45+90+2=47$ m.`,
  47,
  () => extremo((t) => -5 * t * t + 30 * t + 2, 0, 6).valor
);

q(
  AD, "Otimização: trapézio inscrito no semicírculo", "dificil",
  R`Um trapézio tem a base maior igual ao diâmetro de um semicírculo de raio $2$, e os outros dois vértices sobre o semicírculo. Qual é a maior área possível desse trapézio?`,
  R`$3\sqrt{3}$`,
  [R`$4$`, R`$2\sqrt{3}$`, R`$4\sqrt{2}$`, R`$6$`],
  R`Pela simetria, os vértices de cima são $(\pm x,\sqrt{4-x^{2}})$. As bases medem $4$ e $2x$ e a altura é $\sqrt{4-x^{2}}$: $A(x)=(2+x)\sqrt{4-x^{2}}$. $A'(x)=\sqrt{4-x^{2}}-\dfrac{x(2+x)}{\sqrt{4-x^{2}}}=0\Rightarrow 4-x^{2}=2x+x^{2}\Rightarrow x^{2}+x-2=0\Rightarrow x=1$. Então $A=3\sqrt{3}$: o trapézio ótimo é metade de um hexágono regular.`,
  3 * sqrt(3),
  () => extremo((x) => (2 + x) * sqrt(4 - x * x), 0, 2).valor
);

q(
  AD, "Otimização: viga mais resistente", "dificil",
  R`A resistência de uma viga retangular é proporcional à largura vezes o quadrado da altura. Qual deve ser a razão $\dfrac{\text{altura}}{\text{largura}}$ da viga mais resistente que se pode cortar de um tronco cilíndrico de $60$ cm de diâmetro?`,
  R`$\sqrt{2}$`,
  [R`$1$`, R`$2$`, R`$\sqrt{3}$`, R`$\dfrac{3}{2}$`],
  R`A seção cabe no círculo: $w^{2}+h^{2}=60^{2}$. A resistência é $S=k\,w h^{2}=k\,w(3600-w^{2})$. $S'(w)=k(3600-3w^{2})=0\Rightarrow w^{2}=1200$, e então $h^{2}=2400$. Logo $\dfrac{h}{w}=\sqrt{\dfrac{2400}{1200}}=\sqrt{2}$, independentemente do diâmetro.`,
  sqrt(2),
  () => {
    const w = extremo((w) => w * (3600 - w * w), 0, 60).x;
    return sqrt(3600 - w * w) / w;
  },
  { tol: 1e-3 }
);

q(
  AD, "Otimização: custo médio mínimo", "medio",
  R`O custo, em reais, para produzir $x$ unidades de um produto é $C(x)=\dfrac{x^{2}}{100}+4x+900$. Qual é o menor custo MÉDIO por unidade, $\dfrac{C(x)}{x}$, que a fábrica consegue?`,
  R`$10$`,
  [R`$7$`, R`$13$`, R`$4$`, R`$12$`],
  R`O custo médio é $c(x)=\dfrac{x}{100}+4+\dfrac{900}{x}$. $c'(x)=\dfrac{1}{100}-\dfrac{900}{x^{2}}=0\Rightarrow x^{2}=90000\Rightarrow x=300$. Então $c(300)=3+4+3=10$ reais por unidade. (No ótimo, o custo médio é igual ao custo marginal: $C'(300)=6+4=10$.)`,
  10,
  () => extremo((x) => x / 100 + 4 + 900 / x, 1, 3000, "min").valor
);

// ===========================================================================
// TAXAS RELACIONADAS
// ===========================================================================
q(
  AD, "Taxas relacionadas: escada escorregando", "facil",
  R`Uma escada de $5$ m está apoiada numa parede vertical. O pé da escada se afasta da parede a $1$ m/s. Com que velocidade, em m/s, o topo da escada desce no instante em que o pé está a $3$ m da parede?`,
  R`$\dfrac{3}{4}$`,
  [R`$\dfrac{4}{3}$`, R`$1$`, R`$\dfrac{3}{5}$`, R`$\dfrac{1}{2}$`],
  R`Com $x$ (pé) e $y$ (topo), $x^{2}+y^{2}=25$. Derivando no tempo: $2x\,x'+2y\,y'=0$. Quando $x=3$, $y=4$; com $x'=1$: $3+4y'=0\Rightarrow y'=-\tfrac{3}{4}$. O topo desce a $\tfrac{3}{4}$ m/s.`,
  0.75,
  () => -d1((t) => sqrt(25 - (3 + t) ** 2), 0)
);

q(
  AD, "Taxas relacionadas: tanque cônico enchendo", "medio",
  R`Um tanque tem a forma de um cone invertido, com raio do topo $3$ m e altura $6$ m. A água entra a $2$ m³/min. Com que velocidade, em m/min, o nível da água sobe quando a profundidade é $4$ m?`,
  R`$\dfrac{1}{2\pi}$`,
  [R`$\dfrac{1}{4\pi}$`, R`$\dfrac{2}{\pi}$`, R`$\dfrac{1}{\pi}$`, R`$\dfrac{1}{8\pi}$`],
  R`Por semelhança, o raio da superfície da água é $r=\dfrac{h}{2}$, então $V=\dfrac{\pi}{3}r^{2}h=\dfrac{\pi h^{3}}{12}$. Derivando: $V'=\dfrac{\pi h^{2}}{4}h'$. Com $V'=2$ e $h=4$: $2=4\pi h'\Rightarrow h'=\dfrac{1}{2\pi}\approx0{,}16$ m/min. O ponto-chave é eliminar $r$ ANTES de derivar.`,
  1 / (2 * PI),
  () => {
    const h = (V) => Math.cbrt((12 * V) / PI);
    return 2 * d1(h, (PI * 64) / 12);
  }
);

q(
  AD, "Taxas relacionadas: ponta da sombra", "medio",
  R`Um poste tem uma lâmpada a $6$ m do chão. Uma pessoa de $2$ m de altura se afasta do poste a $1{,}5$ m/s. Com que velocidade, em m/s, a ponta da sua sombra se move?`,
  R`$\dfrac{9}{4}$`,
  [R`$\dfrac{3}{4}$`, R`$\dfrac{3}{2}$`, R`$3$`, R`$2$`],
  R`Seja $x$ a distância da pessoa ao poste e $p$ a distância da ponta da sombra ao poste. Por semelhança de triângulos, $\dfrac{p}{6}=\dfrac{p-x}{2}\Rightarrow p=\dfrac{3x}{2}$. Logo $p'=\dfrac{3}{2}x'=\dfrac{3}{2}\cdot1{,}5=\dfrac{9}{4}$ m/s. Cuidado: $\tfrac{3}{4}$ m/s é a taxa do COMPRIMENTO da sombra ($p-x$), não da ponta.`,
  9 / 4,
  () => 1.5 * d1((x) => (6 * x) / 4, 10)
);

q(
  AD, "Taxas relacionadas: avião e radar", "dificil",
  R`Um avião voa horizontalmente a $6$ km de altitude, a $600$ km/h, numa trajetória que passa exatamente sobre uma estação de radar. Com que taxa, em km/h, a distância entre o avião e o radar aumenta quando essa distância é de $10$ km (e o avião já passou sobre o radar)?`,
  R`$480$`,
  [R`$600$`, R`$360$`, R`$500$`, R`$750$`],
  R`Seja $x$ a distância horizontal e $D$ a distância ao radar: $D^{2}=x^{2}+36$. Quando $D=10$, $x=8$. Derivando: $D\,D'=x\,x'\Rightarrow D'=\dfrac{8\cdot600}{10}=480$ km/h. Só a componente da velocidade na direção da linha de visada aumenta $D$.`,
  480,
  () => d1((t) => sqrt(36 + (8 + 600 * t) ** 2), 0, 1e-7)
);

q(
  AD, "Taxas relacionadas: ângulo de elevação", "dificil",
  R`Um balão sobe verticalmente a $3$ m/s. Um observador está no chão, a $40$ m do ponto de lançamento. Com que taxa, em rad/s, o ângulo de elevação aumenta quando o balão está a $30$ m de altura?`,
  R`$\dfrac{6}{125}$`,
  [R`$\dfrac{3}{40}$`, R`$\dfrac{3}{50}$`, R`$\dfrac{4}{125}$`, R`$\dfrac{9}{200}$`],
  R`Com altura $h$ e ângulo $\theta$: $\operatorname{tg}\theta=\dfrac{h}{40}$. Derivando, $\sec^{2}\theta\,\theta'=\dfrac{h'}{40}$. Quando $h=30$, $\operatorname{tg}\theta=\tfrac{3}{4}$, então $\sec^{2}\theta=1+\tfrac{9}{16}=\tfrac{25}{16}$. Logo $\theta'=\dfrac{3}{40}\cdot\dfrac{16}{25}=\dfrac{6}{125}=0{,}048$ rad/s.`,
  6 / 125,
  () => d1((t) => Math.atan((30 + 3 * t) / 40), 0)
);

q(
  AD, "Taxas relacionadas: esfera inflando", "medio",
  R`O volume de um balão esférico aumenta a $100$ cm³/s. Com que velocidade, em cm/s, o raio cresce no instante em que o diâmetro é $50$ cm?`,
  R`$\dfrac{1}{25\pi}$`,
  [R`$\dfrac{1}{100\pi}$`, R`$\dfrac{4}{25\pi}$`, R`$\dfrac{1}{50\pi}$`, R`$\dfrac{2}{25\pi}$`],
  R`$V=\dfrac{4}{3}\pi r^{3}\Rightarrow V'=4\pi r^{2}r'$. O diâmetro é $50$, então $r=25$: $100=4\pi\cdot625\,r'\Rightarrow r'=\dfrac{1}{25\pi}\approx0{,}0127$ cm/s. Repare que o raio cresce cada vez mais devagar: a mesma vazão se espalha por uma superfície maior.`,
  1 / (25 * PI),
  () => 100 * d1((V) => Math.cbrt((3 * V) / (4 * PI)), (4 / 3) * PI * 25 ** 3, 1e-2)
);

q(
  AD, "Taxas relacionadas: dois carros em direções perpendiculares", "dificil",
  R`Ao meio-dia, o carro A passa por um cruzamento rumo ao norte a $60$ km/h. Às 13h, o carro B passa pelo mesmo cruzamento rumo ao leste a $80$ km/h. Com que taxa, em km/h, a distância entre eles aumenta às 14h?`,
  R`$\dfrac{340\sqrt{13}}{13}$`,
  [R`$100$`, R`$140$`, R`$120$`, R`$20\sqrt{13}$`],
  R`Às 14h, A está a $120$ km ao norte e B a $80$ km a leste. Então $D=\sqrt{120^{2}+80^{2}}=40\sqrt{13}$. De $D^{2}=a^{2}+b^{2}$: $D\,D'=a\,a'+b\,b'=120\cdot60+80\cdot80=13600$. Logo $D'=\dfrac{13600}{40\sqrt{13}}=\dfrac{340}{\sqrt{13}}=\dfrac{340\sqrt{13}}{13}\approx94{,}3$ km/h. Não dá $100$ (a "soma vetorial" $\sqrt{60^{2}+80^{2}}$) porque eles não partiram juntos.`,
  (340 * sqrt(13)) / 13,
  () => d1((t) => sqrt((120 + 60 * t) ** 2 + (80 + 80 * t) ** 2), 0, 1e-7)
);

q(
  AD, "Taxas relacionadas: mancha de óleo", "facil",
  R`Uma mancha circular de óleo se espalha de modo que o raio cresce a $2$ m/s. Com que taxa, em m²/s, a área da mancha aumenta quando o raio é $10$ m?`,
  R`$40\pi$`,
  [R`$20\pi$`, R`$100\pi$`, R`$4\pi$`, R`$200\pi$`],
  R`$A=\pi r^{2}\Rightarrow A'=2\pi r\,r'=2\pi\cdot10\cdot2=40\pi$ m²/s. A taxa da área depende do tamanho atual: a mesma velocidade do raio "varre" mais área quando a borda é maior.`,
  40 * PI,
  () => d1((t) => PI * (10 + 2 * t) ** 2, 0)
);

// ===========================================================================
// COMPORTAMENTO DE FUNÇÕES / GRÁFICO / TVM
// ===========================================================================
q(
  AD, "Número de raízes pelo estudo do gráfico", "medio",
  R`Quantas raízes reais tem a equação $x^{3}-12x+5=0$?`,
  R`$3$`,
  [R`$1$`, R`$2$`, R`$0$`, R`$4$`],
  R`Seja $f(x)=x^{3}-12x+5$. $f'(x)=3x^{2}-12=0\Rightarrow x=\pm2$. Máximo local $f(-2)=21>0$ e mínimo local $f(2)=-11<0$. Como $f\to-\infty$ à esquerda e $+\infty$ à direita, o gráfico cruza o eixo uma vez em cada um dos três trechos monótonos: $3$ raízes.`,
  3,
  () => contarRaizes((x) => x ** 3 - 12 * x + 5, -10, 10)
);

q(
  AD, "Raízes de uma cúbica com parâmetro", "dificil",
  R`Considere a equação $2x^{3}-3x^{2}-12x=k$. Qual é a soma de todos os valores INTEIROS de $k$ para os quais ela tem exatamente três raízes reais distintas?`,
  R`$-169$`,
  [R`$-156$`, R`$-182$`, R`$-144$`, R`$-175$`],
  R`Pense em $k$ como uma reta horizontal cortando o gráfico de $f(x)=2x^{3}-3x^{2}-12x$. $f'(x)=6(x-2)(x+1)$: máximo local $f(-1)=7$, mínimo local $f(2)=-20$. Há três cortes exatamente quando $-20<k<7$, isto é, $k\in\{-19,\dots,6\}$ ($26$ inteiros). A soma é $\dfrac{(-19+6)\cdot26}{2}=-169$.`,
  -169,
  () => {
    let s = 0;
    for (let k = -30; k <= 15; k++) if (contarRaizes((x) => 2 * x ** 3 - 3 * x * x - 12 * x - k, -10, 10, 40000) === 3) s += k;
    return s;
  }
);

q(
  AD, "Tangente no ponto de inflexão", "medio",
  R`Seja $f(x)=xe^{-x}$. A reta tangente ao gráfico de $f$ no seu ponto de inflexão corta o eixo $x$ em que abscissa?`,
  R`$4$`,
  [R`$2$`, R`$3$`, R`$5$`, R`$e$`],
  R`$f'(x)=(1-x)e^{-x}$ e $f''(x)=(x-2)e^{-x}$, que troca de sinal em $x=2$: o ponto de inflexão é $\left(2,\tfrac{2}{e^{2}}\right)$, com inclinação $f'(2)=-\tfrac{1}{e^{2}}$. A tangente é $y=\tfrac{2}{e^{2}}-\tfrac{1}{e^{2}}(x-2)$, que zera em $x-2=2$, ou seja, $x=4$.`,
  4,
  () => {
    const f = (x) => x * Math.exp(-x);
    const a = bissecao((x) => d2(f, x), 1, 3);
    return a - f(a) / d1(f, a);
  },
  { tol: 1e-3 }
);

q(
  AD, "Teorema do Valor Médio", "medio",
  R`Pelo Teorema do Valor Médio, existe $c\in(1,9)$ em que a tangente ao gráfico de $f(x)=\sqrt{x}$ é paralela à reta que liga $(1,1)$ a $(9,3)$. Quanto vale $c$?`,
  R`$4$`,
  [R`$2$`, R`$5$`, R`$\dfrac{16}{9}$`, R`$\dfrac{9}{4}$`],
  R`A inclinação da secante é $\dfrac{3-1}{9-1}=\dfrac{1}{4}$. Precisamos de $f'(c)=\dfrac{1}{2\sqrt{c}}=\dfrac{1}{4}$, ou seja, $\sqrt{c}=2$ e $c=4$. Note que não é o ponto médio do intervalo ($5$): a curva é côncava, então o ponto "puxa" para a esquerda.`,
  4,
  () => bissecao((c) => d1(Math.sqrt, c) - 0.25, 1.5, 8.5)
);


q(
  AD, "Aproximação linear de uma raiz cúbica", "medio",
  R`Usando a aproximação linear de $f(x)=\sqrt[3]{x}$ em torno de $x=27$, qual é a estimativa de $\sqrt[3]{27{,}54}$?`,
  R`$3{,}02$`,
  [R`$3{,}03$`, R`$3{,}06$`, R`$3{,}018$`, R`$3{,}2$`],
  R`$f(27)=3$ e $f'(x)=\dfrac{1}{3}x^{-2/3}$, então $f'(27)=\dfrac{1}{3\cdot9}=\dfrac{1}{27}$. A reta tangente dá $L(x)=3+\dfrac{1}{27}(x-27)$, e $L(27{,}54)=3+\dfrac{0{,}54}{27}=3{,}02$. (O valor real é $\approx3{,}0199$: a curva é côncava, então a tangente superestima um pouco.)`,
  3.02,
  () => 3 + d1(Math.cbrt, 27) * 0.54
);

q(
  AD, "L'Hôpital com indeterminação 1 elevado a infinito", "dificil",
  R`Calcule $\displaystyle\lim_{x\to0^{+}}\left(1+\operatorname{sen}2x\right)^{1/x}$.`,
  R`$e^{2}$`,
  [R`$e$`, R`$1$`, R`$\sqrt{e}$`, R`$2e$`],
  R`É uma indeterminação $1^{\infty}$. Tome o logaritmo: $\ln L=\displaystyle\lim_{x\to0^{+}}\dfrac{\ln(1+\operatorname{sen}2x)}{x}$, do tipo $\tfrac{0}{0}$. Por L'Hôpital: $\displaystyle\lim\dfrac{2\cos2x}{1+\operatorname{sen}2x}=2$. Logo $L=e^{2}$. A resposta $1$ é a armadilha de "base tende a 1".`,
  E * E,
  () => limite((x) => (1 + Math.sin(2 * x)) ** (1 / x), 0, 1),
  { tol: 1e-3 }
);

q(
  AD, "Concavidade com parâmetro", "dificil",
  R`Qual é o MAIOR valor de $a$ para o qual $f(x)=x^{4}+ax^{3}+6x^{2}$ tem concavidade voltada para cima em toda a reta (isto é, $f''(x)\ge0$ para todo $x$)?`,
  R`$4$`,
  [R`$2$`, R`$6$`, R`$2\sqrt{2}$`, R`$8$`],
  R`$f''(x)=12x^{2}+6ax+12$, uma parábola voltada para cima. Ela é $\ge0$ para todo $x$ exatamente quando o discriminante é $\le0$: $36a^{2}-4\cdot12\cdot12\le0\Rightarrow a^{2}\le16$. Logo $-4\le a\le4$, e o maior valor é $4$.`,
  4,
  () => bissecao((a) => extremo((x) => 12 * x * x + 6 * a * x + 12, -5, 5, "min", 20000).valor, 0, 10),
  { tol: 1e-3 }
);

q(
  AD, "Movimento retilíneo: quando o objeto para", "facil",
  R`A posição de uma partícula (em metros) é $s(t)=t^{3}-6t^{2}+9t$, para $t\ge0$ em segundos. Em que instante ela para pela SEGUNDA vez?`,
  R`$3$`,
  [R`$1$`, R`$2$`, R`$4$`, R`$6$`],
  R`Parar é ter velocidade zero: $v(t)=s'(t)=3t^{2}-12t+9=3(t-1)(t-3)$. As paradas são em $t=1$ e $t=3$; a segunda é em $t=3$ s. Entre elas a velocidade é negativa: a partícula volta.`,
  3,
  () => bissecao((t) => d1((u) => u ** 3 - 6 * u * u + 9 * u, t), 2, 4.5)
);

// ===========================================================================
// A DERIVADA / CÁLCULO DAS DERIVADAS — tangentes e derivadas com condição
// ===========================================================================
q(
  "A Derivada", "Tangentes por um ponto exterior", "medio",
  R`Pelo ponto $(2,3)$, que não está na parábola $y=x^{2}$, passam duas retas tangentes a ela. Qual é a SOMA das inclinações dessas duas retas?`,
  R`$8$`,
  [R`$4$`, R`$6$`, R`$10$`, R`$12$`],
  R`A tangente no ponto $(a,a^{2})$ é $y=a^{2}+2a(x-a)=2ax-a^{2}$. Para passar por $(2,3)$: $3=4a-a^{2}\Rightarrow a^{2}-4a+3=0\Rightarrow a=1$ ou $a=3$. As inclinações são $2a$: $2$ e $6$, com soma $8$. A dificuldade é perceber que a incógnita é o ponto de TANGÊNCIA, não o ponto dado.`,
  8,
  () => {
    const f = (x) => x * x;
    const g = (a) => f(a) + d1(f, a) * (2 - a) - 3;
    const a1 = bissecao(g, 0, 2);
    const a2 = bissecao(g, 2, 5);
    return d1(f, a1) + d1(f, a2);
  }
);

q(
  "A Derivada", "Derivabilidade de função definida por partes", "dificil",
  R`Sejam $a$ e $b$ tais que a função $f(x)=\begin{cases}ax^{2}+b, & x\le1\\ \dfrac{1}{x}, & x>1\end{cases}$ é derivável em $x=1$. Quanto vale $b-a$?`,
  R`$2$`,
  [R`$1$`, R`$3$`, R`$\dfrac{3}{2}$`, R`$-2$`],
  R`Derivável exige primeiro continuidade: $a+b=1$. Depois, as derivadas laterais iguais: à esquerda $2a$, à direita $-\dfrac{1}{x^{2}}\Big|_{1}=-1$. Então $a=-\tfrac{1}{2}$ e $b=\tfrac{3}{2}$, e $b-a=2$. Só igualar as derivadas (esquecendo a continuidade) deixa $b$ indeterminado.`,
  2,
  () => {
    const a = d1((x) => 1 / x, 1) / 2;
    const b = 1 / 1 - a;
    return b - a;
  }
);

q(
  "A Derivada", "Reta tangente que passa pela origem", "dificil",
  R`Existe uma única reta que passa pela origem e é tangente ao gráfico de $y=\ln x$. Qual é a inclinação dessa reta?`,
  R`$\dfrac{1}{e}$`,
  [R`$e$`, R`$1$`, R`$\dfrac{1}{e^{2}}$`, R`$\dfrac{2}{e}$`],
  R`A tangente em $(a,\ln a)$ tem inclinação $\dfrac{1}{a}$: $y=\ln a+\dfrac{1}{a}(x-a)$. Passar pela origem exige $0=\ln a-1$, ou seja, $a=e$. A inclinação é $\dfrac{1}{e}$, e o ponto de tangência é $(e,1)$.`,
  1 / E,
  () => bissecao((m) => extremo((x) => m * x - Math.log(x), 0.01, 60, "min", 20000).valor, 0.1, 1),
  { tol: 1e-3 }
);

q(
  "A Derivada", "Curva tangente a uma reta (parâmetro)", "medio",
  R`Para que valor de $c>0$ a curva $y=c\sqrt{x}$ é tangente à reta $y=x+1$?`,
  R`$2$`,
  [R`$1$`, R`$4$`, R`$\sqrt{2}$`, R`$3$`],
  R`No ponto de tangência $x=a$, as duas condições valem ao mesmo tempo. Mesma altura: $c\sqrt{a}=a+1$. Mesma inclinação: $\dfrac{c}{2\sqrt{a}}=1$, ou seja, $c=2\sqrt{a}$. Substituindo: $2a=a+1\Rightarrow a=1$ e $c=2$.`,
  2,
  () => bissecao((c) => extremo((x) => x + 1 - c * sqrt(x), 0, 10, "min", 20000).valor, 1, 3),
  { tol: 1e-3 }
);

q(
  "A Derivada", "Tangente a exponencial cortando o eixo", "facil",
  R`A reta tangente ao gráfico de $y=e^{x}$ no ponto em que $x=0$ corta o eixo $x$ em que ponto?`,
  R`$-1$`,
  [R`$1$`, R`$0$`, R`$-e$`, R`$-\dfrac{1}{e}$`],
  R`Em $x=0$: $y=1$ e $y'=e^{0}=1$. A tangente é $y=x+1$, que zera em $x=-1$.`,
  -1,
  () => 0 - Math.exp(0) / d1(Math.exp, 0)
);

q(
  "Cálculo das Derivadas", "Regra do produto e da cadeia com tabela", "dificil",
  R`Sabe-se que $f(1)=2$, $f'(1)=3$, $g(1)=-1$ e $g'(1)=5$. Se $H(x)=\left[f(x)\right]^{2}\cdot g\!\left(x^{2}\right)$, quanto vale $H'(1)$?`,
  R`$28$`,
  [R`$52$`, R`$-12$`, R`$40$`, R`$8$`],
  R`Pela regra do produto e da cadeia: $H'(x)=2f(x)f'(x)\,g(x^{2})+\left[f(x)\right]^{2}g'(x^{2})\cdot2x$. Em $x=1$: $H'(1)=2\cdot2\cdot3\cdot(-1)+4\cdot5\cdot2=-12+40=28$. O erro comum é esquecer o fator $2x$ que vem de derivar $x^{2}$ (dá $8$).`,
  28,
  () => {
    const f = (x) => 2 + 3 * (x - 1);
    const g = (x) => -1 + 5 * (x - 1);
    return d1((x) => f(x) ** 2 * g(x * x), 1);
  }
);

q(
  "Cálculo das Derivadas", "Derivação implícita: tangente e intercepto", "dificil",
  R`O ponto $(1,2)$ está na curva $x^{2}+xy+y^{2}=7$. A reta tangente à curva nesse ponto corta o eixo $y$ em que ordenada?`,
  R`$\dfrac{14}{5}$`,
  [R`$2$`, R`$\dfrac{6}{5}$`, R`$\dfrac{11}{5}$`, R`$\dfrac{18}{5}$`],
  R`Derivando implicitamente: $2x+y+xy'+2yy'=0$. Em $(1,2)$: $2+2+y'(1+4)=0\Rightarrow y'=-\tfrac{4}{5}$. A tangente é $y=2-\tfrac{4}{5}(x-1)$, e em $x=0$ dá $y=2+\tfrac{4}{5}=\tfrac{14}{5}$.`,
  14 / 5,
  () => {
    const y = (x) => (-x + sqrt(28 - 3 * x * x)) / 2;
    return y(1) - 1 * d1(y, 1);
  }
);

q(
  "Cálculo das Derivadas", "Tangente horizontal numa curva implícita", "dificil",
  R`Qual é o maior valor de $y$ entre os pontos da curva $x^{2}+xy+y^{2}=3$?`,
  R`$2$`,
  [R`$\sqrt{3}$`, R`$3$`, R`$1$`, R`$\sqrt{2}$`],
  R`No ponto mais alto a tangente é horizontal, ou seja, $y'=0$. Derivando: $2x+y+(x+2y)y'=0$; com $y'=0$, temos $y=-2x$. Levando na curva: $x^{2}-2x^{2}+4x^{2}=3\Rightarrow x=\pm1$, o que dá os pontos $(-1,2)$ e $(1,-2)$. O maior $y$ é $2$.`,
  2,
  () => extremo((x) => (-x + sqrt(Math.max(0, 12 - 3 * x * x))) / 2, -2, 2).valor
);


q(
  "Cálculo das Derivadas", "Mínimo local de função racional", "medio",
  R`A função $f(x)=\dfrac{x^{2}+1}{x-1}$ tem um mínimo local para $x>1$. Qual é o valor desse mínimo?`,
  R`$2+2\sqrt{2}$`,
  [R`$2\sqrt{2}$`, R`$2-2\sqrt{2}$`, R`$4$`, R`$1+\sqrt{2}$`],
  R`Pela regra do quociente, $f'(x)=\dfrac{2x(x-1)-(x^{2}+1)}{(x-1)^{2}}=\dfrac{x^{2}-2x-1}{(x-1)^{2}}$, que zera em $x=1\pm\sqrt{2}$. Para $x>1$, $x=1+\sqrt{2}$ e $f=\dfrac{(1+\sqrt{2})^{2}+1}{\sqrt{2}}=\dfrac{4+2\sqrt{2}}{\sqrt{2}}=2\sqrt{2}+2$. (O $2-2\sqrt{2}$ é o máximo local do outro ramo.)`,
  2 + 2 * sqrt(2),
  () => extremo((x) => (x * x + 1) / (x - 1), 1.01, 20, "min").valor
);

q(
  "Função Inversa", "Derivada da inversa num ponto", "medio",
  R`Seja $f(x)=x^{3}+x+1$, que é inversível. Quanto vale $\left(f^{-1}\right)'(3)$?`,
  R`$\dfrac{1}{4}$`,
  [R`$4$`, R`$\dfrac{1}{28}$`, R`$\dfrac{1}{3}$`, R`$28$`],
  R`Não é preciso achar a fórmula de $f^{-1}$. Primeiro, qual $x$ tem $f(x)=3$? Testando, $x=1$. Então $\left(f^{-1}\right)'(3)=\dfrac{1}{f'(1)}=\dfrac{1}{3\cdot1+1}=\dfrac{1}{4}$. O erro clássico é calcular $\dfrac{1}{f'(3)}=\dfrac{1}{28}$.`,
  0.25,
  () => d1((y) => bissecao((x) => x ** 3 + x + 1 - y, -5, 5), 3, 1e-4)
);

q(
  "Função Inversa", "Derivada da inversa de soma com exponencial", "medio",
  R`Seja $f(x)=x+e^{x}$. Quanto vale $\left(f^{-1}\right)'(1)$?`,
  R`$\dfrac{1}{2}$`,
  [R`$\dfrac{1}{1+e}$`, R`$2$`, R`$1$`, R`$\dfrac{1}{e}$`],
  R`Como $f(0)=0+1=1$, temos $f^{-1}(1)=0$. Então $\left(f^{-1}\right)'(1)=\dfrac{1}{f'(0)}=\dfrac{1}{1+e^{0}}=\dfrac{1}{2}$.`,
  0.5,
  () => d1((y) => bissecao((x) => x + Math.exp(x) - y, -5, 5), 1, 1e-4)
);

// ===========================================================================
// LIMITES E CONTINUIDADE — com ideia, não com algoritmo
// ===========================================================================
q(
  "Limites", "Parâmetro para o limite existir", "medio",
  R`Existe um valor de $a$ para o qual $\displaystyle\lim_{x\to2}\dfrac{x^{2}+ax-6}{x-2}$ é um número real. Para esse $a$, quanto vale o limite?`,
  R`$5$`,
  [R`$1$`, R`$4$`, R`$6$`, R`$3$`],
  R`O denominador vai a $0$; para o limite ser finito, o numerador também precisa ir a $0$: $4+2a-6=0\Rightarrow a=1$. Então $\dfrac{x^{2}+x-6}{x-2}=\dfrac{(x-2)(x+3)}{x-2}=x+3\to5$. A resposta $1$ é o valor de $a$, não o do limite.`,
  5,
  () => limite((x) => (x * x + x - 6) / (x - 2), 2, 1)
);

q(
  "Limites", "Limite no infinito com raiz (conjugado)", "dificil",
  R`Calcule $\displaystyle\lim_{x\to+\infty}x\left(\sqrt{x^{2}+1}-x\right)$.`,
  R`$\dfrac{1}{2}$`,
  [R`$0$`, R`$1$`, R`$+\infty$`, R`$2$`],
  R`É do tipo $\infty\cdot0$. Multiplique pelo conjugado: $\sqrt{x^{2}+1}-x=\dfrac{1}{\sqrt{x^{2}+1}+x}$. Então a expressão vale $\dfrac{x}{\sqrt{x^{2}+1}+x}=\dfrac{1}{\sqrt{1+1/x^{2}}+1}\to\dfrac{1}{2}$.`,
  0.5,
  () => limite((t) => (1 / t) * (sqrt(1 / (t * t) + 1) - 1 / t), 0, 1, 1e-2),
  { tol: 1e-3 }
);

q(
  "Limites", "Limite trigonométrico fundamental combinado", "medio",
  R`Calcule $\displaystyle\lim_{x\to0}\dfrac{1-\cos x}{x\operatorname{sen}x}$.`,
  R`$\dfrac{1}{2}$`,
  [R`$0$`, R`$1$`, R`$2$`, R`$\dfrac{1}{4}$`],
  R`Multiplique em cima e embaixo por $1+\cos x$: $\dfrac{1-\cos^{2}x}{x\operatorname{sen}x\,(1+\cos x)}=\dfrac{\operatorname{sen}^{2}x}{x\operatorname{sen}x\,(1+\cos x)}=\dfrac{\operatorname{sen}x}{x}\cdot\dfrac{1}{1+\cos x}\to1\cdot\dfrac{1}{2}=\dfrac{1}{2}$.`,
  0.5,
  () => limite((x) => (1 - Math.cos(x)) / (x * Math.sin(x)), 0, 1, 1e-2),
  { tol: 1e-4 }
);

q(
  "Limites", "Limite no infinito com função limitada", "medio",
  R`Calcule $\displaystyle\lim_{x\to+\infty}\dfrac{2x+\operatorname{sen}x}{x+\cos x}$.`,
  R`$2$`,
  [R`$1$`, R`$0$`, R`$+\infty$`, R`$3$`],
  R`L'Hôpital não ajuda aqui (o quociente das derivadas, $\tfrac{2+\cos x}{1-\operatorname{sen}x}$, nem tem limite). Divida por $x$: $\dfrac{2+\frac{\operatorname{sen}x}{x}}{1+\frac{\cos x}{x}}$. Como $|\operatorname{sen}x|\le1$, $\dfrac{\operatorname{sen}x}{x}\to0$ pelo confronto, e o mesmo vale para o cosseno. O limite é $2$.`,
  2,
  () => {
    const x = 1e8;
    return (2 * x + Math.sin(x)) / (x + Math.cos(x));
  }
);

q(
  "Continuidade", "Número de soluções pelo TVI", "medio",
  R`Quantas soluções reais tem a equação $e^{x}=3x$?`,
  R`$2$`,
  [R`$0$`, R`$1$`, R`$3$`, R`$4$`],
  R`Seja $g(x)=e^{x}-3x$. $g'(x)=e^{x}-3=0\Rightarrow x=\ln3$, e esse é um mínimo, com $g(\ln3)=3-3\ln3<0$ (pois $\ln3>1$). Como $g(0)=1>0$ e $g(2)=e^{2}-6>0$, pelo Teorema do Valor Intermediário há uma raiz em $(0,\ln3)$ e outra em $(\ln3,2)$. Como $g$ é decrescente e depois crescente, não há outras: $2$ soluções.`,
  2,
  () => contarRaizes((x) => Math.exp(x) - 3 * x, -5, 5)
);

q(
  "Continuidade", "Parâmetro que torna a função contínua", "medio",
  R`Seja $f(x)=\dfrac{e^{2x}-1}{ax}$ para $x\ne0$ e $f(0)=4$. Para que valor de $a$ a função $f$ é contínua em $x=0$?`,
  R`$\dfrac{1}{2}$`,
  [R`$2$`, R`$4$`, R`$\dfrac{1}{4}$`, R`$8$`],
  R`Precisamos de $\displaystyle\lim_{x\to0}\dfrac{e^{2x}-1}{ax}=4$. Como $\dfrac{e^{2x}-1}{2x}\to1$, o limite vale $\dfrac{2}{a}$. Então $\dfrac{2}{a}=4\Rightarrow a=\dfrac{1}{2}$.`,
  0.5,
  () => resolverParametro((a) => limite((x) => (Math.exp(2 * x) - 1) / (a * x), 0, 1), 4, 0.1, 3),
  { tol: 1e-3 }
);

// ===========================================================================
// INTEGRAIS — montar a integral a partir da situação
// ===========================================================================
q(
  "Integral Indefinida", "Antiderivada com condição inicial", "facil",
  R`Seja $F$ uma antiderivada de $f(x)=2x+\cos x$ com $F(0)=3$. Quanto vale $F(\pi)$?`,
  R`$\pi^{2}+3$`,
  [R`$\pi^{2}$`, R`$\pi^{2}+4$`, R`$\pi^{2}+2$`, R`$2\pi+3$`],
  R`As antiderivadas são $F(x)=x^{2}+\operatorname{sen}x+C$. Como $F(0)=C=3$, temos $F(\pi)=\pi^{2}+0+3=\pi^{2}+3$.`,
  PI * PI + 3,
  () => 3 + simpson((t) => 2 * t + Math.cos(t), 0, PI)
);

q(
  "Integral Definida", "Integral de módulo como área", "facil",
  R`Calcule $\displaystyle\int_{0}^{2}|x-1|\,dx$.`,
  R`$1$`,
  [R`$0$`, R`$2$`, R`$\dfrac{1}{2}$`, R`$\dfrac{3}{2}$`],
  R`O gráfico de $|x-1|$ em $[0,2]$ forma dois triângulos de base $1$ e altura $1$, cada um com área $\tfrac{1}{2}$. Total: $1$. A resposta $0$ vem de integrar $x-1$ sem o módulo.`,
  1,
  () => simpson((x) => Math.abs(x - 1), 0, 2, 20000)
);

q(
  "Integral Definida", "Área sob a hipérbole", "facil",
  R`Qual é a área da região sob o gráfico de $y=\dfrac{1}{x}$, acima do eixo $x$, entre $x=1$ e $x=e^{2}$?`,
  R`$2$`,
  [R`$1$`, R`$e$`, R`$e^{2}-1$`, R`$\dfrac{1}{2}$`],
  R`$\displaystyle\int_{1}^{e^{2}}\dfrac{dx}{x}=\left[\ln x\right]_{1}^{e^{2}}=2-0=2$.`,
  2,
  () => simpson((x) => 1 / x, 1, E * E)
);

q(
  "Integral Definida", "TFC: derivada de integral com os dois limites variáveis", "dificil",
  R`Seja $F(x)=\displaystyle\int_{x}^{x^{2}}e^{t^{2}}\,dt$. Quanto vale $F'(1)$?`,
  R`$e$`,
  [R`$2e$`, R`$0$`, R`$3e$`, R`$e^{2}$`],
  R`Pelo TFC com a regra da cadeia nos dois limites: $F'(x)=e^{(x^{2})^{2}}\cdot2x-e^{x^{2}}\cdot1$. Em $x=1$: $F'(1)=2e-e=e$. Note que $F(1)=0$ (limites iguais), mas $F'(1)$ não precisa ser zero.`,
  E,
  () => d1((x) => simpson((t) => Math.exp(t * t), x, x * x, 4000), 1, 1e-4),
  { tol: 1e-3 }
);


q(
  "Aplicações da Integral Definida", "Área com três fronteiras", "dificil",
  R`Qual é a área da região do primeiro quadrante limitada por $y=\sqrt{x}$, pela reta $y=x-2$ e pelo eixo $x$?`,
  R`$\dfrac{10}{3}$`,
  [R`$\dfrac{16}{3}$`, R`$2$`, R`$\dfrac{8}{3}$`, R`$4$`],
  R`$\sqrt{x}=x-2$ dá $x=4$ (o ponto $(4,2)$). Até $x=2$, a fronteira de baixo é o eixo $x$; de $2$ a $4$, é a reta. Área $=\displaystyle\int_{0}^{4}\sqrt{x}\,dx-\int_{2}^{4}(x-2)\,dx=\dfrac{16}{3}-2=\dfrac{10}{3}$. Integrando em $y$ sai numa conta só: $\displaystyle\int_{0}^{2}\left[(y+2)-y^{2}\right]dy=\dfrac{10}{3}$.`,
  10 / 3,
  () => simpson((x) => sqrt(x), 0, 4) - simpson((x) => x - 2, 2, 4),
  { tol: 1e-3 }
);

q(
  "Aplicações da Integral Definida", "Volume por cascas em torno de reta vertical", "dificil",
  R`A região sob $y=\sqrt{x}$, para $0\le x\le4$, gira em torno da reta $x=4$. Qual é o volume do sólido obtido?`,
  R`$\dfrac{256\pi}{15}$`,
  [R`$8\pi$`, R`$\dfrac{128\pi}{15}$`, R`$\dfrac{64\pi}{5}$`, R`$\dfrac{256\pi}{5}$`],
  R`Por cascas cilíndricas: uma faixa em $x$ tem altura $\sqrt{x}$ e raio $4-x$ (a distância até o eixo de rotação). $V=2\pi\displaystyle\int_{0}^{4}(4-x)\sqrt{x}\,dx=2\pi\left[\dfrac{8}{3}x^{3/2}-\dfrac{2}{5}x^{5/2}\right]_{0}^{4}=2\pi\left(\dfrac{64}{3}-\dfrac{64}{5}\right)=\dfrac{256\pi}{15}$. Usar raio $x$ (girar em torno do eixo $y$) é o erro mais comum.`,
  (256 * PI) / 15,
  () => 2 * PI * simpson((x) => (4 - x) * sqrt(x), 0, 4),
  { tol: 1e-3 }
);

q(
  "Aplicações da Integral Definida", "Valor médio de uma função", "medio",
  R`Qual é o valor médio de $f(x)=\operatorname{sen}x$ no intervalo $[0,\pi]$?`,
  R`$\dfrac{2}{\pi}$`,
  [R`$\dfrac{1}{2}$`, R`$0$`, R`$\dfrac{1}{\pi}$`, R`$\dfrac{\pi}{4}$`],
  R`Valor médio $=\dfrac{1}{\pi-0}\displaystyle\int_{0}^{\pi}\operatorname{sen}x\,dx=\dfrac{1}{\pi}\left[-\cos x\right]_{0}^{\pi}=\dfrac{2}{\pi}\approx0{,}64$. É a altura do retângulo de base $\pi$ com a mesma área do arco.`,
  2 / PI,
  () => simpson(Math.sin, 0, PI) / PI
);

q(
  "Aplicações da Integral Definida", "Vazamento acumulado a partir da taxa", "medio",
  R`Um tanque vaza à taxa de $r(t)=20e^{-0{,}1t}$ litros por minuto. Quantos litros vazam nos primeiros $10$ minutos?`,
  R`$200(1-e^{-1})$`,
  [R`$200$`, R`$200e^{-1}$`, R`$20(1-e^{-1})$`, R`$100(1-e^{-1})$`],
  R`A quantidade total é a integral da taxa: $\displaystyle\int_{0}^{10}20e^{-0{,}1t}\,dt=\left[-200e^{-0{,}1t}\right]_{0}^{10}=200-200e^{-1}=200(1-e^{-1})\approx126{,}4$ L.`,
  200 * (1 - Math.exp(-1)),
  () => simpson((t) => 20 * Math.exp(-0.1 * t), 0, 10)
);

q(
  "Aplicações da Integral Definida", "Trabalho para esticar uma mola", "medio",
  R`Uma força de $10$ N mantém uma mola esticada $0{,}2$ m além do seu comprimento natural. Qual é o trabalho, em joules, para esticá-la de $0{,}2$ m até $0{,}5$ m além do comprimento natural?`,
  R`$5{,}25$`,
  [R`$7$`, R`$6{,}25$`, R`$3$`, R`$4{,}5$`],
  R`Pela lei de Hooke, $F=kx$: $10=0{,}2k\Rightarrow k=50$ N/m. O trabalho é $\displaystyle\int_{0{,}2}^{0{,}5}50x\,dx=25\left(0{,}25-0{,}04\right)=5{,}25$ J. A força não é constante, por isso "força × distância" ($10\cdot0{,}3=3$) está errado.`,
  5.25,
  () => simpson((x) => 50 * x, 0.2, 0.5)
);


q(
  "Aplicações da Integral Definida", "Distância percorrida × deslocamento", "medio",
  R`Uma partícula se move numa reta com velocidade $v(t)=t^{2}-4t+3$ (m/s). Qual é a DISTÂNCIA TOTAL percorrida entre $t=0$ e $t=3$ s?`,
  R`$\dfrac{8}{3}$`,
  [R`$0$`, R`$\dfrac{4}{3}$`, R`$3$`, R`$2$`],
  R`$v=(t-1)(t-3)$ é positiva em $(0,1)$ e negativa em $(1,3)$: a partícula vai e volta. $\displaystyle\int_{0}^{1}v\,dt=\dfrac{4}{3}$ e $\displaystyle\int_{1}^{3}v\,dt=-\dfrac{4}{3}$. A distância soma os módulos: $\dfrac{8}{3}$ m. O DESLOCAMENTO é $0$: ela termina onde começou.`,
  8 / 3,
  () => simpson((t) => Math.abs(t * t - 4 * t + 3), 0, 3, 60000),
  { tol: 1e-4 }
);

finalizar("calculo1_lote10.json", 20261212);

// Questões DISCURSIVAS autorais — lote 2 (2026-12-12), nível de prova, só
// médio/difícil. Mesmo formato de autorais_calculo.mjs (ver o cabeçalho de
// lá): enunciado com itens (a)(b)(c), resposta_final, resolução completa e
// rubrica somando 10. Cobre Cálculo I/II/III, FCG, Álgebra Linear, Física I/II
// e Química Geral.

const r = String.raw;

export const QUESTOES = [
  // ───────────────────────────── CÁLCULO I ─────────────────────────────
  {
    materia: "Cálculo I",
    topico: "Aplicações da Derivada",
    subtopico: "Otimização com custo diferente por face",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Uma fábrica produz latas cilíndricas fechadas com volume de $1000\ \mathrm{cm}^3$. O material do fundo e da tampa custa o **dobro** (por $\mathrm{cm}^2$) do material da lateral.

(a) Escreva o custo $C$ em função apenas do raio $r$, tomando como $k$ o custo por $\mathrm{cm}^2$ da lateral.

(b) Determine o raio e a altura que minimizam o custo, justificando que se trata de um mínimo.

(c) Mostre que, na lata ótima, a altura é $4$ vezes o raio, e explique por que esse número é diferente do caso em que todas as faces custam o mesmo.`,
    resposta_final: r`(a) $C(r)=k\left(4\pi r^2+\dfrac{2000}{r}\right)$  (b) $r=\sqrt[3]{250/\pi}\approx4{,}30$ cm, $h\approx17{,}2$ cm  (c) $h/r=4$; com custo igual seria $h/r=2$`,
    resolucao: r`**(a)** Volume: $\pi r^2h=1000$, logo $h=\dfrac{1000}{\pi r^2}$. Fundo e tampa: área $2\pi r^2$ a custo $2k$; lateral: área $2\pi rh$ a custo $k$.
$$C=2k\cdot2\pi r^2+k\cdot2\pi r\cdot\frac{1000}{\pi r^2}=k\left(4\pi r^2+\frac{2000}{r}\right),\quad r>0.$$

**(b)** $C'(r)=k\left(8\pi r-\dfrac{2000}{r^2}\right)=0\iff r^3=\dfrac{250}{\pi}$, ou seja, $r=\sqrt[3]{250/\pi}\approx4{,}30$ cm. Como $C''(r)=k\left(8\pi+\dfrac{4000}{r^3}\right)>0$ para todo $r>0$, $C$ é convexa e esse ponto crítico é o mínimo global (também se vê que $C\to\infty$ quando $r\to0^+$ e quando $r\to\infty$). Altura: $h=\dfrac{1000}{\pi r^2}\approx17{,}2$ cm.

**(c)** $\dfrac{h}{r}=\dfrac{1000}{\pi r^3}=\dfrac{1000}{\pi\cdot250/\pi}=4$. Se todas as faces custassem $k$, teríamos $C=k\left(2\pi r^2+\tfrac{2000}{r}\right)$, mínimo em $r^3=\tfrac{500}{\pi}$ e $\tfrac hr=\tfrac{1000}{500}=2$ (altura igual ao diâmetro). Encarecer fundo e tampa empurra o ótimo para uma lata mais estreita e alta, que usa menos da área cara.`,
    rubrica: [
      { item: "a", descricao: "Usa o vínculo do volume para escrever h em função de r", pontos: 1.5 },
      { item: "a", descricao: "Monta o custo com peso 2k em fundo+tampa e k na lateral", pontos: 1.5 },
      { item: "b", descricao: "Deriva e resolve C'(r)=0, obtendo r³ = 250/π (r ≈ 4,30 cm)", pontos: 2 },
      { item: "b", descricao: "Justifica que é mínimo (C''>0 ou comportamento nos extremos)", pontos: 1.5 },
      { item: "b", descricao: "Calcula h ≈ 17,2 cm", pontos: 1 },
      { item: "c", descricao: "Mostra h/r = 4 e compara com h/r = 2 do custo uniforme, com interpretação", pontos: 2.5 },
    ],
  },
  {
    materia: "Cálculo I",
    topico: "Integral Imprópria",
    subtopico: "Convergência com parâmetro e integração por partes",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Considere $I(p)=\displaystyle\int_1^{\infty}\frac{\ln x}{x^{p}}\,dx$.

(a) Mostre que $I(p)$ diverge para $p\le1$.

(b) Para $p>1$, calcule $I(p)$ e conclua o valor de $I(2)$.

(c) Use um teste de comparação para decidir se $\displaystyle\int_1^{\infty}\frac{\ln x}{x^{2}+1}\,dx$ converge.`,
    resposta_final: r`(a) diverge para $p\le1$  (b) $I(p)=\dfrac{1}{(p-1)^2}$, $I(2)=1$  (c) converge`,
    resolucao: r`**(a)** Para $x\ge e$, $\ln x\ge1$, então $\dfrac{\ln x}{x^p}\ge\dfrac{1}{x^p}$, e $\int_e^\infty x^{-p}dx$ diverge para $p\le1$. Pelo teste de comparação, $I(p)$ diverge. (Para $p=1$ dá para ver direto: $\int_1^b\tfrac{\ln x}{x}dx=\tfrac{(\ln b)^2}{2}\to\infty$.)

**(b)** Por partes, com $u=\ln x$ e $dv=x^{-p}dx$ ($v=\tfrac{x^{1-p}}{1-p}$):
$$\int_1^b\frac{\ln x}{x^p}dx=\left[\frac{x^{1-p}\ln x}{1-p}\right]_1^b-\frac{1}{1-p}\int_1^bx^{-p}dx=\frac{b^{1-p}\ln b}{1-p}-\frac{b^{1-p}-1}{(1-p)^2}.$$
Para $p>1$, $b^{1-p}\ln b\to0$ (o logaritmo perde para qualquer potência) e $b^{1-p}\to0$, então $I(p)=\dfrac{1}{(1-p)^2}=\dfrac{1}{(p-1)^2}$. Em particular, $I(2)=1$.

**(c)** Para $x\ge1$, $0\le\dfrac{\ln x}{x^2+1}\le\dfrac{\ln x}{x^2}$, e $\int_1^\infty\tfrac{\ln x}{x^2}dx=I(2)=1$ converge. Pelo teste de comparação, a integral converge.`,
    rubrica: [
      { item: "a", descricao: "Compara com 1/x^p (ou calcula o caso p=1) e conclui divergência", pontos: 2.5 },
      { item: "b", descricao: "Aplica integração por partes corretamente", pontos: 2 },
      { item: "b", descricao: "Justifica os limites b^(1-p) ln b → 0 e b^(1-p) → 0", pontos: 1.5 },
      { item: "b", descricao: "Obtém I(p) = 1/(p-1)² e I(2) = 1", pontos: 1.5 },
      { item: "c", descricao: "Escolhe a majorante ln x / x² e conclui convergência pelo teste", pontos: 2.5 },
    ],
  },

  // ─────────────────── FUNDAMENTOS DE CÁLCULO E GEOMETRIA ───────────────────
  {
    materia: "Fundamentos de Cálculo e Geometria",
    topico: "Funções Exponenciais e Logarítmicas",
    subtopico: "Equações e inequações com mudança de variável e domínio",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Resolva em $\mathbb{R}$, justificando cada passo:

(a) $4^{x}-3\cdot2^{x+1}+8=0$.

(b) $\ln x+\ln(x-2)=\ln 3$.

(c) $\log_{1/2}(x-1)>\log_{1/2}(5-x)$.`,
    resposta_final: r`(a) $x\in\{1,2\}$  (b) $x=3$  (c) $1<x<3$`,
    resolucao: r`**(a)** Com $t=2^x>0$: $4^x=t^2$ e $3\cdot2^{x+1}=6t$, então $t^2-6t+8=0$, com raízes $t=2$ e $t=4$, ambas positivas. Logo $2^x=2\Rightarrow x=1$ e $2^x=4\Rightarrow x=2$.

**(b)** Domínio: $x>0$ e $x-2>0$, isto é, $x>2$. Nele, $\ln[x(x-2)]=\ln3\iff x^2-2x-3=0\iff x=3$ ou $x=-1$. Só $x=3$ está no domínio (o $-1$ aparece porque $\ln x+\ln(x-2)=\ln[x(x-2)]$ só vale quando os dois logaritmos existem).

**(c)** Domínio: $x-1>0$ e $5-x>0$, ou seja, $1<x<5$. Como a base $\tfrac12$ é menor que $1$, $\log_{1/2}$ é DECRESCENTE e a desigualdade se inverte: $x-1<5-x\iff x<3$. Com o domínio: $1<x<3$.`,
    rubrica: [
      { item: "a", descricao: "Faz a substituição t = 2^x e reescreve 2^(x+1) = 2t", pontos: 1.5 },
      { item: "a", descricao: "Resolve a quadrática, verifica t>0 e obtém x = 1 e x = 2", pontos: 2 },
      { item: "b", descricao: "Determina o domínio x > 2", pontos: 1 },
      { item: "b", descricao: "Resolve e descarta x = −1 pelo domínio", pontos: 2 },
      { item: "c", descricao: "Determina o domínio 1 < x < 5", pontos: 1 },
      { item: "c", descricao: "Inverte a desigualdade pela base < 1 e intersecta com o domínio: 1 < x < 3", pontos: 2.5 },
    ],
  },

  // ───────────────────────────── CÁLCULO II ─────────────────────────────
  {
    materia: "Cálculo II",
    topico: "Equações Diferenciais de Segunda Ordem",
    subtopico: "Oscilador amortecido forçado: transitório e regime",
    dificuldade: "dificil",
    tempo_estimado_min: 30,
    enunciado: r`Um oscilador obedece $y''+2y'+5y=10\cos t$, com $y(0)=0$ e $y'(0)=0$.

(a) Resolva a equação homogênea associada e classifique o amortecimento.

(b) Encontre uma solução particular e a solução do problema de valor inicial.

(c) Qual a amplitude do movimento depois de muito tempo? Justifique.`,
    resposta_final: r`(a) $y_h=e^{-t}(c_1\cos2t+c_2\operatorname{sen}2t)$, subamortecido  (b) $y=e^{-t}\left(-2\cos2t-\tfrac32\operatorname{sen}2t\right)+2\cos t+\operatorname{sen}t$  (c) $\sqrt5$`,
    resolucao: r`**(a)** $r^2+2r+5=0\Rightarrow r=-1\pm2i$. Então $y_h=e^{-t}(c_1\cos2t+c_2\operatorname{sen}2t)$; raízes complexas com parte real negativa: **subamortecido** (oscila decaindo).

**(b)** Como $\cos t$ não é solução da homogênea, tente $y_p=A\cos t+B\operatorname{sen}t$:
$$y_p''+2y_p'+5y_p=(4A+2B)\cos t+(4B-2A)\operatorname{sen}t=10\cos t.$$
Logo $4A+2B=10$ e $4B-2A=0$: $A=2B$, $10B=10$, $B=1$, $A=2$. Então $y=e^{-t}(c_1\cos2t+c_2\operatorname{sen}2t)+2\cos t+\operatorname{sen}t$.
$y(0)=c_1+2=0\Rightarrow c_1=-2$. $y'(0)=-c_1+2c_2+1=0\Rightarrow2+2c_2+1=0\Rightarrow c_2=-\tfrac32$.
$$y(t)=e^{-t}\left(-2\cos2t-\tfrac32\operatorname{sen}2t\right)+2\cos t+\operatorname{sen}t.$$

**(c)** O termo com $e^{-t}$ (transitório) tende a $0$; sobra o regime permanente $2\cos t+\operatorname{sen}t=\sqrt5\cos(t-\varphi)$, com $\tan\varphi=\tfrac12$. A amplitude é $\sqrt{2^2+1^2}=\sqrt5\approx2{,}24$, independente das condições iniciais.`,
    rubrica: [
      { item: "a", descricao: "Raízes −1 ± 2i e solução homogênea correta", pontos: 1.5 },
      { item: "a", descricao: "Classifica como subamortecido", pontos: 0.5 },
      { item: "b", descricao: "Escolhe a forma correta de y_p e monta o sistema", pontos: 2 },
      { item: "b", descricao: "Obtém A = 2 e B = 1", pontos: 1.5 },
      { item: "b", descricao: "Aplica as condições iniciais: c1 = −2, c2 = −3/2", pontos: 2 },
      { item: "c", descricao: "Identifica o transitório que some e a amplitude √5 do regime", pontos: 2.5 },
    ],
  },
  {
    materia: "Cálculo II",
    topico: "Máximos e Mínimos",
    subtopico: "Caixa inscrita num elipsoide (Lagrange)",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Queremos a caixa retangular de maior volume, com faces paralelas aos planos coordenados, inscrita no elipsoide $x^2+\dfrac{y^2}{4}+\dfrac{z^2}{9}=1$.

(a) Formule o problema como otimização com restrição, usando o vértice $(x,y,z)$ do primeiro octante.

(b) Resolva pelo método dos multiplicadores de Lagrange.

(c) Justifique que o ponto encontrado é de fato o máximo.`,
    resposta_final: r`(a) maximizar $V=8xyz$ sujeito a $x^2+\tfrac{y^2}{4}+\tfrac{z^2}{9}=1$, $x,y,z>0$  (b) $x=\tfrac{1}{\sqrt3}$, $y=\tfrac{2}{\sqrt3}$, $z=\sqrt3$, $V_{max}=\tfrac{16\sqrt3}{3}$  (c) restrição compacta, $V=0$ na borda do octante`,
    resolucao: r`**(a)** Por simetria, a caixa tem vértices $(\pm x,\pm y,\pm z)$ e volume $V=(2x)(2y)(2z)=8xyz$, com $g(x,y,z)=x^2+\tfrac{y^2}{4}+\tfrac{z^2}{9}=1$ e $x,y,z>0$.

**(b)** $\nabla V=\lambda\nabla g$:
$$8yz=2\lambda x,\qquad 8xz=\tfrac{\lambda y}{2},\qquad 8xy=\tfrac{2\lambda z}{9}.$$
Multiplicando a primeira por $x$, a segunda por $y$ e a terceira por $z$: $8xyz=2\lambda x^2=\tfrac{\lambda y^2}{2}=\tfrac{2\lambda z^2}{9}$, então $x^2=\tfrac{y^2}{4}=\tfrac{z^2}{9}$. Na restrição, cada termo vale $\tfrac13$: $x=\tfrac{1}{\sqrt3}$, $y=\tfrac{2}{\sqrt3}$, $z=\tfrac{3}{\sqrt3}=\sqrt3$. Volume: $V=8\cdot\tfrac{1}{\sqrt3}\cdot\tfrac{2}{\sqrt3}\cdot\sqrt3=\tfrac{16}{\sqrt3}=\tfrac{16\sqrt3}{3}\approx9{,}24$.

**(c)** A parte do elipsoide com $x,y,z\ge0$ é fechada e limitada, e $V$ é contínua, então $V$ atinge máximo ali (Weierstrass). Na borda (algum dos três igual a $0$) o volume é $0$, então o máximo está no interior, onde Lagrange se aplica; o único ponto crítico encontrado é ele. (Em geral, o máximo é $\tfrac{8abc}{3\sqrt3}$.)`,
    rubrica: [
      { item: "a", descricao: "Escreve V = 8xyz e a restrição corretamente", pontos: 1.5 },
      { item: "b", descricao: "Monta as equações de Lagrange", pontos: 2 },
      { item: "b", descricao: "Deduz x² = y²/4 = z²/9 = 1/3", pontos: 2 },
      { item: "b", descricao: "Obtém o ponto e V = 16√3/3", pontos: 1.5 },
      { item: "c", descricao: "Justifica por compacidade (Weierstrass) e V = 0 na borda", pontos: 3 },
    ],
  },

  // ───────────────────────────── CÁLCULO III ─────────────────────────────
  {
    materia: "Cálculo III",
    topico: "Integral de Linha",
    subtopico: "Teorema de Green e curva que maximiza a circulação",
    dificuldade: "dificil",
    tempo_estimado_min: 30,
    enunciado: r`Seja $C$ a circunferência $x^2+y^2=4$, percorrida no sentido anti-horário, e $\vec F=(-y^3,\ x^3)$.

(a) Calcule $\displaystyle\oint_C\vec F\cdot d\vec r$ diretamente, parametrizando a curva.

(b) Confira o resultado pelo Teorema de Green.

(c) Considere agora $\vec G=\left(\dfrac{y^3}{3},\ x-\dfrac{x^3}{3}\right)$. Entre todas as curvas fechadas simples, orientadas no sentido anti-horário, qual dá a MAIOR circulação de $\vec G$, e qual é esse valor?`,
    resposta_final: r`(a) e (b) $24\pi$  (c) a circunferência $x^2+y^2=1$; circulação máxima $\dfrac{\pi}{2}$`,
    resolucao: r`**(a)** $x=2\cos t$, $y=2\operatorname{sen}t$, $t\in[0,2\pi]$: $dx=-2\operatorname{sen}t\,dt$, $dy=2\cos t\,dt$.
$$-y^3dx+x^3dy=\left(16\operatorname{sen}^4t+16\cos^4t\right)dt.$$
Como $\int_0^{2\pi}\operatorname{sen}^4t\,dt=\int_0^{2\pi}\cos^4t\,dt=\tfrac{3\pi}{4}$, a integral é $16\cdot\tfrac{3\pi}{2}=24\pi$.

**(b)** $\dfrac{\partial Q}{\partial x}-\dfrac{\partial P}{\partial y}=3x^2+3y^2$. Em polares, $\iint_D3r^2\,dA=3\int_0^{2\pi}\!\!\int_0^2r^3\,dr\,d\theta=3\cdot2\pi\cdot4=24\pi$. ✓

**(c)** Por Green, a circulação de $\vec G$ numa curva que delimita a região $D$ é $\iint_D\left(1-x^2-y^2\right)dA$. Para torná-la máxima, $D$ deve conter todos os pontos onde o integrando é positivo e nenhum onde é negativo: $D$ é o disco $x^2+y^2\le1$, e a curva é a circunferência unitária. Valor: $\int_0^{2\pi}\!\!\int_0^1(1-r^2)r\,dr\,d\theta=2\pi\left(\tfrac12-\tfrac14\right)=\tfrac{\pi}{2}$.`,
    rubrica: [
      { item: "a", descricao: "Parametriza e reduz a integral a 16(sen⁴t + cos⁴t)", pontos: 2 },
      { item: "a", descricao: "Integra corretamente e obtém 24π", pontos: 1.5 },
      { item: "b", descricao: "Calcula o rotacional escalar 3(x²+y²) e integra em polares: 24π", pontos: 2.5 },
      { item: "c", descricao: "Usa Green para transformar a circulação em ∬(1−x²−y²) dA", pontos: 1.5 },
      { item: "c", descricao: "Argumenta que a região ótima é o disco unitário (sinal do integrando)", pontos: 1.5 },
      { item: "c", descricao: "Calcula o valor máximo π/2", pontos: 1 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Teorema de Gauss",
    subtopico: "Verificação face a face num cilindro",
    dificuldade: "medio",
    tempo_estimado_min: 25,
    enunciado: r`Seja $E$ o cilindro sólido $x^2+y^2\le1$, $0\le z\le2$, com fronteira $S$ orientada para fora, e $\vec F=(x,\ y,\ z^2)$.

(a) Calcule o fluxo de $\vec F$ através de $S$ pelo Teorema de Gauss.

(b) Calcule o fluxo separadamente pela lateral, pelo topo e pelo fundo.

(c) Confira que (a) e (b) concordam e explique por que o fundo não contribui.`,
    resposta_final: r`(a) $8\pi$  (b) lateral $4\pi$, topo $4\pi$, fundo $0$  (c) total $8\pi$; no fundo $z=0$ e $\vec F\cdot\hat n=-z^2=0$`,
    resolucao: r`**(a)** $\nabla\cdot\vec F=1+1+2z=2+2z$. Em cilíndricas:
$$\iiint_E(2+2z)\,dV=\underbrace{\pi\cdot1^2}_{\text{área da base}}\int_0^2(2+2z)\,dz=\pi(4+4)=8\pi.$$

**(b)** *Lateral*: $\hat n=(x,y,0)$ (já unitário em $x^2+y^2=1$), $\vec F\cdot\hat n=x^2+y^2=1$; fluxo $=1\cdot$ área $=2\pi\cdot1\cdot2=4\pi$.
*Topo* ($z=2$, $\hat n=\hat k$): $\vec F\cdot\hat n=z^2=4$; fluxo $=4\cdot\pi=4\pi$.
*Fundo* ($z=0$, $\hat n=-\hat k$): $\vec F\cdot\hat n=-z^2=0$; fluxo $0$.

**(c)** $4\pi+4\pi+0=8\pi$, igual a (a). O fundo não contribui porque, em $z=0$, a componente de $\vec F$ normal a ele ($z^2$) se anula: o campo é tangente ao fundo.`,
    rubrica: [
      { item: "a", descricao: "Calcula a divergência 2 + 2z", pontos: 1.5 },
      { item: "a", descricao: "Monta e calcula a integral tripla: 8π", pontos: 2 },
      { item: "b", descricao: "Lateral: normal correta e fluxo 4π", pontos: 2 },
      { item: "b", descricao: "Topo: fluxo 4π", pontos: 1.5 },
      { item: "b", descricao: "Fundo: normal −k e fluxo 0", pontos: 1.5 },
      { item: "c", descricao: "Confere a soma e explica a contribuição nula do fundo", pontos: 1.5 },
    ],
  },

  // ─────────────────────────── ÁLGEBRA LINEAR ───────────────────────────
  {
    materia: "Álgebra Linear",
    topico: "Diagonalização de Matrizes Simétricas",
    subtopico: "Diagonalização ortogonal e classificação de quádrica",
    dificuldade: "dificil",
    tempo_estimado_min: 30,
    enunciado: r`Seja $A=\begin{pmatrix}3&1&0\\1&3&0\\0&0&2\end{pmatrix}$.

(a) Encontre os autovalores de $A$ e uma base ORTONORMAL de $\mathbb{R}^3$ formada por autovetores.

(b) Escreva $A=PDP^{T}$, com $P$ ortogonal e $D$ diagonal.

(c) Use (b) para identificar a superfície $3x^2+2xy+3y^2+2z^2=8$ e dar os comprimentos dos seus semieixos.`,
    resposta_final: r`(a) $\lambda=4$: $\tfrac{1}{\sqrt2}(1,1,0)$; $\lambda=2$: $\tfrac{1}{\sqrt2}(1,-1,0)$ e $(0,0,1)$  (b) $D=\operatorname{diag}(4,2,2)$  (c) elipsoide de revolução, semieixos $\sqrt2$, $2$, $2$`,
    resolucao: r`**(a)** $\det(A-\lambda I)=(2-\lambda)\left[(3-\lambda)^2-1\right]=(2-\lambda)(\lambda-2)(\lambda-4)$. Autovalores: $4$ e $2$ (este com multiplicidade $2$).
$\lambda=4$: $(A-4I)v=0$ dá $-x+y=0$, $z=0$: $v_1=\tfrac{1}{\sqrt2}(1,1,0)$.
$\lambda=2$: $(A-2I)v=0$ dá $x+y=0$ ($z$ livre): $v_2=\tfrac{1}{\sqrt2}(1,-1,0)$ e $v_3=(0,0,1)$, já ortogonais entre si. Autovetores de autovalores distintos de uma matriz simétrica são ortogonais, então $\{v_1,v_2,v_3\}$ é ortonormal.

**(b)** $P=\begin{pmatrix}\tfrac{1}{\sqrt2}&\tfrac{1}{\sqrt2}&0\\\tfrac{1}{\sqrt2}&-\tfrac{1}{\sqrt2}&0\\0&0&1\end{pmatrix}$, $D=\operatorname{diag}(4,2,2)$, e $P^{-1}=P^{T}$.

**(c)** A forma é $\mathbf{x}^TA\mathbf{x}$. Com $\mathbf{x}=P\mathbf{u}$ (rotação, que preserva distâncias), ela vira $4u^2+2v^2+2w^2=8$, ou
$$\frac{u^2}{2}+\frac{v^2}{4}+\frac{w^2}{4}=1:$$
um elipsoide de revolução (dois semieixos iguais), com semieixo $\sqrt2$ na direção de $(1,1,0)$ e $2$ nas outras duas.`,
    rubrica: [
      { item: "a", descricao: "Polinômio característico e autovalores 4, 2, 2", pontos: 2 },
      { item: "a", descricao: "Autovetores corretos e normalizados, base ortonormal", pontos: 2.5 },
      { item: "b", descricao: "Escreve P ortogonal e D coerentes (ordem das colunas compatível)", pontos: 1.5 },
      { item: "c", descricao: "Faz a mudança de variáveis e chega a 4u² + 2v² + 2w² = 8", pontos: 2 },
      { item: "c", descricao: "Identifica elipsoide de revolução e semieixos √2, 2, 2", pontos: 2 },
    ],
  },
  {
    materia: "Álgebra Linear",
    topico: "Transformações Lineares",
    subtopico: "Operador em polinômios: matriz, núcleo, imagem e autovetores",
    dificuldade: "medio",
    tempo_estimado_min: 25,
    enunciado: r`Seja $T:P_2\to P_2$ dada por $T(p)(x)=(x+1)\,p'(x)$, onde $P_2$ são os polinômios de grau no máximo $2$.

(a) Mostre que $T$ é linear e encontre sua matriz na base $\{1,x,x^2\}$.

(b) Determine bases do núcleo e da imagem de $T$, e confira o teorema do núcleo e da imagem.

(c) Encontre os autovalores de $T$ e um autovetor (polinômio) para cada um.`,
    resposta_final: r`(a) $[T]=\begin{pmatrix}0&1&0\\0&1&2\\0&0&2\end{pmatrix}$  (b) $N(T)=\operatorname{span}\{1\}$, $\operatorname{Im}T=\operatorname{span}\{x+1,\ x^2+x\}$; $1+2=3$  (c) $0\!:\ 1$; $1\!:\ x+1$; $2\!:\ (x+1)^2$`,
    resolucao: r`**(a)** Linearidade: $T(ap+bq)=(x+1)(ap'+bq')=aT(p)+bT(q)$, pois a derivada é linear. Na base: $T(1)=0$, $T(x)=x+1$, $T(x^2)=(x+1)2x=2x^2+2x$. Colunas com as coordenadas:
$$[T]=\begin{pmatrix}0&1&0\\0&1&2\\0&0&2\end{pmatrix}.$$

**(b)** $T(p)=0\iff p'=0\iff p$ constante: $N(T)=\operatorname{span}\{1\}$, dimensão $1$. A imagem é gerada por $T(x)=x+1$ e $T(x^2)=2x^2+2x$, independentes (graus diferentes): $\operatorname{Im}T=\operatorname{span}\{x+1,\ x^2+x\}$, dimensão $2$. E $1+2=3=\dim P_2$. ✓

**(c)** A matriz é triangular superior, então os autovalores são a diagonal: $0$, $1$, $2$.
$\lambda=0$: $p=1$.
$\lambda=1$: $(x+1)p'=p$ é satisfeita por $p=x+1$.
$\lambda=2$: $p=(x+1)^2$, pois $T(p)=(x+1)\cdot2(x+1)=2(x+1)^2$.
Três autovalores distintos: $T$ é diagonalizável, e na base $\{1,\ x+1,\ (x+1)^2\}$ sua matriz é $\operatorname{diag}(0,1,2)$.`,
    rubrica: [
      { item: "a", descricao: "Justifica a linearidade", pontos: 1 },
      { item: "a", descricao: "Calcula as imagens da base e monta a matriz por colunas", pontos: 2 },
      { item: "b", descricao: "Núcleo = constantes, dimensão 1", pontos: 1.5 },
      { item: "b", descricao: "Imagem com base correta, dimensão 2, e confere 1 + 2 = 3", pontos: 2 },
      { item: "c", descricao: "Autovalores 0, 1, 2", pontos: 1.5 },
      { item: "c", descricao: "Autovetores 1, x+1, (x+1)² com verificação", pontos: 2 },
    ],
  },

  // ───────────────────────────── FÍSICA I ─────────────────────────────
  {
    materia: "Física I",
    topico: "Rotação de Corpo Rígido",
    subtopico: "Rolamento sem deslizamento num plano inclinado",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Um cilindro maciço homogêneo ($I=\tfrac12MR^2$) parte do repouso e ROLA SEM DESLIZAR rampa abaixo, num plano inclinado de $30^\circ$, descendo uma altura de $1{,}2$ m. Use $g=10\ \mathrm{m/s^2}$.

(a) Qual a velocidade do centro de massa no pé da rampa?

(b) Qual o menor coeficiente de atrito estático que permite rolar sem deslizar?

(c) Um anel fino ($I=MR^2$) de mesma massa e raio desce a mesma rampa rolando sem deslizar. Quem chega primeiro? Justifique sem calcular os tempos.`,
    resposta_final: r`(a) $4{,}0$ m/s  (b) $\mu_{min}=\tfrac{\tan30^\circ}{3}\approx0{,}19$  (c) o cilindro maciço`,
    resolucao: r`**(a)** Rolando sem deslizar, o atrito estático não realiza trabalho (o ponto de contato está em repouso). Energia: $Mgh=\tfrac12Mv^2+\tfrac12I\omega^2$, com $\omega=v/R$:
$$Mgh=\tfrac12Mv^2+\tfrac14Mv^2=\tfrac34Mv^2\Rightarrow v=\sqrt{\tfrac{4gh}{3}}=\sqrt{16}=4{,}0\ \text{m/s}.$$

**(b)** Translação: $Mg\operatorname{sen}\theta-f=Ma$. Rotação: $fR=I\alpha=\tfrac12MR^2\cdot\tfrac aR$, ou $f=\tfrac12Ma$. Juntando: $a=\tfrac23g\operatorname{sen}\theta$ e $f=\tfrac13Mg\operatorname{sen}\theta$. Como $f\le\mu_sN=\mu_sMg\cos\theta$: $\mu_s\ge\tfrac13\tan\theta=\tfrac{\tan30^\circ}{3}\approx0{,}19$.

**(c)** Para o anel, $Mgh=\tfrac12Mv^2+\tfrac12Mv^2$, então $v=\sqrt{gh}\approx3{,}5$ m/s no pé da rampa, menos que o cilindro. Em qualquer altura, o anel tem uma fração maior da energia em ROTAÇÃO (metade, contra um terço do cilindro), então translada mais devagar em todo ponto do percurso; com o mesmo caminho, chega depois. Ganha o cilindro maciço, qualquer que seja a massa ou o raio.`,
    rubrica: [
      { item: "a", descricao: "Conservação de energia incluindo a energia de rotação", pontos: 2 },
      { item: "a", descricao: "Usa ω = v/R e obtém v = 4,0 m/s", pontos: 1.5 },
      { item: "b", descricao: "Equações de translação e rotação com o atrito", pontos: 2 },
      { item: "b", descricao: "Obtém f = (1/3) Mg sen θ e μ ≥ tg θ / 3 ≈ 0,19", pontos: 1.5 },
      { item: "c", descricao: "Compara as velocidades (ou acelerações) e conclui que o cilindro chega primeiro, com justificativa", pontos: 3 },
    ],
  },
  {
    materia: "Física I",
    topico: "Impulso e Momento Linear",
    subtopico: "Pêndulo balístico",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Uma bala de $10$ g é disparada horizontalmente contra um bloco de madeira de $2{,}0$ kg pendurado por fios, e fica alojada nele. O conjunto sobe $20$ cm acima da posição inicial. Use $g=10\ \mathrm{m/s^2}$.

(a) Qual a velocidade do conjunto logo após o impacto?

(b) Qual a velocidade da bala antes do impacto?

(c) Que fração da energia cinética inicial é dissipada na colisão? Por que não se pode usar conservação de energia mecânica do disparo até a altura máxima?`,
    resposta_final: r`(a) $2{,}0$ m/s  (b) $402$ m/s  (c) $\tfrac{M}{m+M}=\tfrac{2{,}0}{2{,}01}\approx99{,}5\%$`,
    resolucao: r`**(a)** Depois do choque, só forças conservativas realizam trabalho (a tração é perpendicular ao movimento): $\tfrac12(m+M)V^2=(m+M)gh$, logo $V=\sqrt{2gh}=\sqrt{4}=2{,}0$ m/s.

**(b)** Durante o choque, que é muito rápido, a resultante HORIZONTAL externa é desprezível: o momento linear se conserva. $mv=(m+M)V\Rightarrow v=\dfrac{2{,}01}{0{,}010}\cdot2{,}0=402$ m/s.

**(c)** $\dfrac{K_f}{K_i}=\dfrac{\tfrac12(m+M)V^2}{\tfrac12mv^2}=\dfrac{m}{m+M}$, então a fração dissipada é $\dfrac{M}{m+M}=\dfrac{2{,}0}{2{,}01}\approx0{,}995$. A colisão é perfeitamente inelástica: quase toda a energia vira calor e deformação na madeira. Por isso a energia mecânica NÃO se conserva do disparo até o topo; ela só se conserva DEPOIS do choque, e o choque tem de ser tratado pelo momento linear.`,
    rubrica: [
      { item: "a", descricao: "Usa conservação de energia após o choque: V = 2,0 m/s", pontos: 2.5 },
      { item: "b", descricao: "Aplica conservação do momento no choque, justificando", pontos: 2 },
      { item: "b", descricao: "Obtém v = 402 m/s", pontos: 1 },
      { item: "c", descricao: "Calcula a fração dissipada ≈ 99,5%", pontos: 2 },
      { item: "c", descricao: "Explica por que a energia mecânica não se conserva na colisão", pontos: 2.5 },
    ],
  },

  // ───────────────────────────── FÍSICA II ─────────────────────────────
  {
    materia: "Física II",
    topico: "Capacitores e Capacitância",
    subtopico: "Capacitor esférico pela Lei de Gauss",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Um capacitor esférico é formado por uma esfera condutora de raio $a=10$ cm, concêntrica a uma casca condutora de raio interno $b=20$ cm, com vácuo entre elas. A esfera interna tem carga $+Q$ e a casca, $-Q$. Use $k=\dfrac{1}{4\pi\varepsilon_0}=9\times10^{9}\ \mathrm{N\,m^2/C^2}$.

(a) Use a Lei de Gauss para obter o campo elétrico para $a<r<b$.

(b) Calcule a diferença de potencial entre os condutores e a capacitância, simbolicamente e em picofarads.

(c) O que acontece com a capacitância quando $b\to\infty$? Interprete.`,
    resposta_final: r`(a) $E=\dfrac{kQ}{r^2}$ (radial)  (b) $\Delta V=kQ\left(\tfrac1a-\tfrac1b\right)$, $C=\dfrac{ab}{k(b-a)}\approx22$ pF  (c) $C\to\dfrac{a}{k}=4\pi\varepsilon_0a\approx11$ pF`,
    resolucao: r`**(a)** Por simetria esférica, $\vec E$ é radial e depende só de $r$. Uma superfície gaussiana esférica de raio $a<r<b$ envolve só $+Q$: $E\cdot4\pi r^2=\dfrac{Q}{\varepsilon_0}$, logo $E=\dfrac{kQ}{r^2}$.

**(b)** $\Delta V=V_a-V_b=\displaystyle\int_a^b\frac{kQ}{r^2}dr=kQ\left(\frac1a-\frac1b\right)=kQ\,\frac{b-a}{ab}$. Então
$$C=\frac{Q}{\Delta V}=\frac{ab}{k(b-a)}=\frac{0{,}10\cdot0{,}20}{9\times10^9\cdot0{,}10}=\frac{0{,}2}{9\times10^{9}}\approx2{,}2\times10^{-11}\ \text{F}\approx22\ \text{pF}.$$

**(c)** $C=\dfrac{a}{k\,(1-a/b)}\to\dfrac{a}{k}=4\pi\varepsilon_0a\approx11$ pF: é a capacitância de uma esfera ISOLADA (a "outra placa" está no infinito). Aproximar a casca ($b$ menor) aumenta $C$, como num capacitor plano em que se diminui a distância.`,
    rubrica: [
      { item: "a", descricao: "Argumento de simetria e escolha da superfície gaussiana", pontos: 1.5 },
      { item: "a", descricao: "Obtém E = kQ/r² (só a carga interna conta)", pontos: 1.5 },
      { item: "b", descricao: "Integra o campo e obtém ΔV = kQ(1/a − 1/b)", pontos: 2 },
      { item: "b", descricao: "Obtém C = ab/(k(b−a)) ≈ 22 pF", pontos: 2 },
      { item: "c", descricao: "Calcula o limite 4πε0 a ≈ 11 pF e interpreta como esfera isolada", pontos: 3 },
    ],
  },
  {
    materia: "Física II",
    topico: "Indução Eletromagnética",
    subtopico: "Barra caindo em trilhos: velocidade terminal",
    dificuldade: "dificil",
    tempo_estimado_min: 30,
    enunciado: r`Dois trilhos condutores VERTICAIS, separados por $L=0{,}20$ m, estão ligados no alto por um resistor de $R=0{,}50\ \Omega$. Uma barra de massa $m=20$ g desliza sem atrito ao longo deles, mantendo contato, numa região de campo magnético uniforme $B=0{,}50$ T perpendicular ao plano dos trilhos. A barra é solta do repouso. Despreze as demais resistências e use $g=10\ \mathrm{m/s^2}$.

(a) Mostre que a barra atinge uma velocidade terminal e calcule-a.

(b) Escreva a equação diferencial de $v(t)$ e resolva-a.

(c) Na velocidade terminal, compare a potência dissipada no resistor com a taxa de perda de energia potencial gravitacional.`,
    resposta_final: r`(a) $v_T=\dfrac{mgR}{B^2L^2}=10$ m/s  (b) $v(t)=10\left(1-e^{-t/1\,\mathrm{s}}\right)$ m/s  (c) as duas valem $2{,}0$ W`,
    resolucao: r`**(a)** A fem é $\varepsilon=BLv$ e a corrente $I=\tfrac{BLv}{R}$. Pela lei de Lenz, a força magnética na barra se opõe à queda: $F=BIL=\dfrac{B^2L^2v}{R}$. Ela cresce com $v$ até igualar o peso; aí a aceleração zera:
$$\frac{B^2L^2v_T}{R}=mg\Rightarrow v_T=\frac{mgR}{B^2L^2}=\frac{0{,}020\cdot10\cdot0{,}50}{0{,}25\cdot0{,}04}=10\ \text{m/s}.$$

**(b)** $m\dfrac{dv}{dt}=mg-\dfrac{B^2L^2}{R}v$, ou $\dfrac{dv}{dt}=g\left(1-\dfrac{v}{v_T}\right)$. Separando variáveis com $v(0)=0$:
$$v(t)=v_T\left(1-e^{-t/\tau}\right),\qquad\tau=\frac{v_T}{g}=\frac{mR}{B^2L^2}=1{,}0\ \text{s}.$$

**(c)** Em $v_T$: $I=\tfrac{BLv_T}{R}=\tfrac{0{,}5\cdot0{,}2\cdot10}{0{,}5}=2{,}0$ A e $P_R=I^2R=2{,}0$ W. A energia potencial se perde à taxa $mgv_T=0{,}20\cdot10=2{,}0$ W. São iguais: com velocidade constante a energia cinética não muda, e toda a energia gravitacional vira calor no resistor, passando pelo campo magnético.`,
    rubrica: [
      { item: "a", descricao: "fem BLv, corrente e força magnética B²L²v/R com sentido (Lenz)", pontos: 2 },
      { item: "a", descricao: "Iguala ao peso e obtém v_T = 10 m/s", pontos: 1.5 },
      { item: "b", descricao: "Escreve a EDO de v(t)", pontos: 1.5 },
      { item: "b", descricao: "Resolve com v(0)=0 e identifica τ = 1,0 s", pontos: 2 },
      { item: "c", descricao: "Calcula P = I²R = 2,0 W e mgv = 2,0 W e interpreta o balanço", pontos: 3 },
    ],
  },

  // ─────────────────────────── QUÍMICA GERAL ───────────────────────────
  {
    materia: "Química Geral",
    topico: "Termodinâmica, Cinética e Equilíbrio",
    subtopico: "Equilíbrio N2O4/NO2 e perturbação de volume",
    dificuldade: "medio",
    tempo_estimado_min: 25,
    enunciado: r`Num recipiente fechado de $1{,}0$ L, a uma temperatura fixa, coloca-se $1{,}0$ mol de $\mathrm{N_2O_4}$, que se dissocia segundo $\mathrm{N_2O_4(g)}\rightleftharpoons2\,\mathrm{NO_2(g)}$, com $K_c=0{,}36$.

(a) Calcule as concentrações de equilíbrio.

(b) Qual o grau de dissociação do $\mathrm{N_2O_4}$?

(c) O volume é reduzido bruscamente à METADE, na mesma temperatura. Calcule o quociente de reação logo após a compressão e diga para que lado o sistema se desloca, explicando pelo princípio de Le Chatelier.`,
    resposta_final: r`(a) $[\mathrm{NO_2}]\approx0{,}52$ mol/L, $[\mathrm{N_2O_4}]\approx0{,}74$ mol/L  (b) $\approx26\%$  (c) $Q_c\approx0{,}72>K_c$: desloca no sentido do $\mathrm{N_2O_4}$`,
    resolucao: r`**(a)** Tabela: início $[\mathrm{N_2O_4}]=1{,}0$, $[\mathrm{NO_2}]=0$; reage $x$; equilíbrio $1{,}0-x$ e $2x$.
$$K_c=\frac{(2x)^2}{1{,}0-x}=0{,}36\Rightarrow4x^2+0{,}36x-0{,}36=0\Rightarrow x=\frac{-0{,}36+\sqrt{0{,}1296+5{,}76}}{8}\approx0{,}258.$$
(A outra raiz é negativa.) Então $[\mathrm{NO_2}]=2x\approx0{,}52$ mol/L e $[\mathrm{N_2O_4}]\approx0{,}74$ mol/L. Conferência: $\tfrac{0{,}517^2}{0{,}742}\approx0{,}36$. ✓

**(b)** $\alpha=\dfrac{x}{1{,}0}\approx0{,}26$, ou cerca de $26\%$.

**(c)** Reduzir o volume à metade DOBRA todas as concentrações: $[\mathrm{NO_2}]\approx1{,}03$ e $[\mathrm{N_2O_4}]\approx1{,}48$. Então $Q_c=\dfrac{1{,}03^2}{1{,}48}\approx0{,}72=2K_c$. Como $Q_c>K_c$, há "produto demais": o sistema reage no sentido inverso, formando $\mathrm{N_2O_4}$. É o que diz Le Chatelier: o aumento de pressão é atenuado deslocando o equilíbrio para o lado com MENOS mols de gás ($1$ contra $2$).`,
    rubrica: [
      { item: "a", descricao: "Monta a tabela de equilíbrio e a expressão de Kc", pontos: 2 },
      { item: "a", descricao: "Resolve a quadrática e escolhe a raiz física (x ≈ 0,258)", pontos: 2 },
      { item: "a", descricao: "Dá as concentrações de equilíbrio", pontos: 1 },
      { item: "b", descricao: "Grau de dissociação ≈ 26%", pontos: 1 },
      { item: "c", descricao: "Dobra as concentrações e calcula Qc ≈ 0,72", pontos: 2 },
      { item: "c", descricao: "Compara Qc com Kc e explica o deslocamento por Le Chatelier (mols de gás)", pontos: 2 },
    ],
  },
];

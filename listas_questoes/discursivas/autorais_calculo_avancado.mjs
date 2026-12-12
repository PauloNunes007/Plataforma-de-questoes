// Questões DISCURSIVAS autorais — Cálculo I, II e III, nível de PROVA
// (2026-12-12). Pedido do dono: "não precisa ser muito difícil, mas uma questão
// que não seja básica… aquela que o cara tem que pensar um pouco". Então cada
// questão aqui junta duas ideias, exige justificativa ou tem uma armadilha
// honesta (um caso que o aluno precisa perceber), em vez de aplicar uma fórmula.
//
// Mesmo formato de autorais_calculo.mjs (ver o cabeçalho de lá).

const r = String.raw;

export const QUESTOES = [
  // ─────────────────────────────── CÁLCULO I ───────────────────────────────
  {
    materia: "Cálculo I",
    topico: "Limites",
    subtopico: "Limite com parâmetros",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Determine as constantes reais $a$ e $b$ para que
$$\lim_{x \to 0} \frac{\sqrt{ax + b} - 2}{x} = 1.$$
Justifique por que $b$ só pode assumir um valor antes de calcular $a$.`,
    resposta_final: r`$b = 4$ e $a = 4$`,
    resolucao: r`**Por que $b$ fica determinado.** O denominador tende a $0$. Se o numerador tendesse a um valor $L \neq 0$, o quociente explodiria e o limite não seria $1$. Logo é **necessário** que
$$\lim_{x\to 0}\left(\sqrt{ax+b}-2\right) = \sqrt{b} - 2 = 0 \;\Rightarrow\; b = 4.$$

**Cálculo de $a$.** Com $b = 4$, multiplicamos pelo conjugado:
$$\frac{\sqrt{ax+4}-2}{x}\cdot\frac{\sqrt{ax+4}+2}{\sqrt{ax+4}+2} = \frac{ax}{x\left(\sqrt{ax+4}+2\right)} = \frac{a}{\sqrt{ax+4}+2}, \quad x \neq 0.$$
Então
$$\lim_{x\to0}\frac{a}{\sqrt{ax+4}+2} = \frac{a}{4} = 1 \;\Rightarrow\; a = 4.$$

(Alternativa: o limite é a derivada de $g(x) = \sqrt{ax+4}$ em $0$, $g'(0) = \frac{a}{2\sqrt 4} = \frac a4$.)`,
    rubrica: [
      { descricao: "Argumenta que o numerador precisa tender a 0 (senão o limite seria infinito)", pontos: 3 },
      { descricao: "Conclui b = 4", pontos: 2 },
      { descricao: "Racionaliza (ou usa a derivada) e simplifica o quociente corretamente", pontos: 3 },
      { descricao: "Iguala a/4 = 1 e obtém a = 4", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo I",
    topico: "Continuidade",
    subtopico: "Teorema do Valor Intermediário e Rolle",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Seja $f(x) = x^5 - 3x + 1$.

(a) Usando o Teorema do Valor Intermediário, mostre que a equação $f(x) = 0$ tem **pelo menos três** raízes reais, indicando intervalos que as contêm.

(b) Mostre que ela tem **exatamente** três raízes reais.`,
    resposta_final: r`(a) uma raiz em cada um de $(-2,-1)$, $(0,1)$ e $(1,2)$. (b) $f'$ tem só dois zeros, então por Rolle $f$ tem no máximo três raízes.`,
    resolucao: r`**(a)** $f$ é polinomial, logo contínua em $\mathbb{R}$. Calculando:
$$f(-2) = -25,\quad f(-1) = 3,\quad f(0) = 1,\quad f(1) = -1,\quad f(2) = 27.$$
Há troca de sinal em $[-2,-1]$, $[0,1]$ e $[1,2]$. Pelo TVI existe uma raiz em cada um dos intervalos abertos $(-2,-1)$, $(0,1)$, $(1,2)$, que são disjuntos: pelo menos três raízes distintas.

**(b)** Suponha que $f$ tivesse quatro raízes $r_1<r_2<r_3<r_4$. Aplicando o Teorema de Rolle em cada $[r_i, r_{i+1}]$, $f'$ teria pelo menos **três** zeros. Mas
$$f'(x) = 5x^4 - 3 = 0 \iff x^4 = \tfrac35 \iff x = \pm\sqrt[4]{3/5},$$
só dois zeros reais. Contradição: $f$ tem no máximo três raízes. Com (a), exatamente três.`,
    rubrica: [
      { item: "a", descricao: "Afirma a continuidade de f (hipótese do TVI)", pontos: 1 },
      { item: "a", descricao: "Calcula valores de f com sinais opostos nos extremos de três intervalos disjuntos", pontos: 2 },
      { item: "a", descricao: "Conclui pelo TVI a existência de três raízes distintas", pontos: 2 },
      { item: "b", descricao: "Usa Rolle: 4 raízes de f implicariam 3 zeros de f'", pontos: 2.5 },
      { item: "b", descricao: "Mostra que f'(x) = 5x⁴ − 3 tem só dois zeros reais e conclui", pontos: 2.5 },
    ],
  },
  {
    materia: "Cálculo I",
    topico: "Aplicações da Derivada",
    subtopico: "Otimização geométrica",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Um cone circular reto está inscrito numa esfera de raio $R$ (o vértice e a circunferência da base estão sobre a esfera). Determine a altura do cone de **volume máximo** e esse volume máximo. Justifique que o ponto encontrado é de fato um máximo.`,
    resposta_final: r`$h = \tfrac{4R}{3}$ e $V_{\max} = \tfrac{32\pi R^3}{81}$`,
    resolucao: r`Seja $h$ a altura do cone e $r$ o raio da base. Pondo o centro da esfera na origem e o vértice em $(0, R)$, a base fica na altura $R - h$. Como a borda da base está na esfera:
$$r^2 + (R-h)^2 = R^2 \;\Rightarrow\; r^2 = 2Rh - h^2 = h(2R-h).$$
O volume, em função de $h \in (0, 2R)$:
$$V(h) = \frac{\pi}{3} r^2 h = \frac{\pi}{3}\left(2Rh^2 - h^3\right).$$
Derivando:
$$V'(h) = \frac{\pi}{3}\left(4Rh - 3h^2\right) = \frac{\pi}{3}\,h\,(4R - 3h) = 0 \;\Rightarrow\; h = \frac{4R}{3}$$
(o zero $h=0$ está fora do domínio).

**É máximo:** $V''(h) = \frac{\pi}{3}(4R - 6h)$, e $V''\!\left(\frac{4R}{3}\right) = \frac{\pi}{3}(-4R) < 0$. Além disso $V \to 0$ nos extremos $h\to0$ e $h\to 2R$, então o máximo local é global.

$$V_{\max} = \frac{\pi}{3}\left(2R\cdot\frac{16R^2}{9} - \frac{64R^3}{27}\right) = \frac{\pi}{3}\cdot\frac{32R^3}{27} = \frac{32\pi R^3}{81}.$$`,
    rubrica: [
      { descricao: "Relaciona r e h pela geometria da esfera: r² = h(2R − h)", pontos: 3 },
      { descricao: "Escreve V(h) em uma variável com domínio 0 < h < 2R", pontos: 1.5 },
      { descricao: "Deriva e encontra o ponto crítico h = 4R/3", pontos: 2 },
      { descricao: "Justifica que é máximo (2ª derivada ou análise de sinal/extremos)", pontos: 1.5 },
      { descricao: "Calcula V máximo = 32πR³/81", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo I",
    topico: "Aplicações da Derivada",
    subtopico: "Teorema do Valor Médio (desigualdades)",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Use o Teorema do Valor Médio para provar que, para todo $x > 0$,
$$\frac{x}{1+x} < \ln(1+x) < x.$$`,
    resposta_final: r`TVM em $[0,x]$ para $\ln(1+t)$: $\ln(1+x) = \frac{x}{1+c}$ com $0<c<x$, e $\frac{1}{1+x} < \frac{1}{1+c} < 1$.`,
    resolucao: r`Seja $g(t) = \ln(1+t)$, contínua em $[0,x]$ e derivável em $(0,x)$, com $g'(t) = \frac{1}{1+t}$. Pelo TVM existe $c \in (0, x)$ tal que
$$\frac{g(x) - g(0)}{x - 0} = g'(c) \;\Rightarrow\; \ln(1+x) = \frac{x}{1+c}.$$
Como $0 < c < x$, temos $1 < 1 + c < 1 + x$, logo
$$\frac{1}{1+x} < \frac{1}{1+c} < 1.$$
Multiplicando por $x > 0$ (não inverte as desigualdades):
$$\frac{x}{1+x} < \frac{x}{1+c} = \ln(1+x) < x. \qquad\blacksquare$$`,
    rubrica: [
      { descricao: "Escolhe a função ln(1+t) no intervalo [0, x] e verifica as hipóteses do TVM", pontos: 2.5 },
      { descricao: "Escreve ln(1+x) = x/(1+c) com 0 < c < x", pontos: 2.5 },
      { descricao: "Limita 1/(1+c) entre 1/(1+x) e 1 a partir de 0 < c < x", pontos: 3 },
      { descricao: "Multiplica por x > 0 e conclui a dupla desigualdade", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo I",
    topico: "Integral Indefinida",
    subtopico: "Teorema Fundamental do Cálculo",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`(a) Calcule
$$\lim_{x \to 0} \frac{1}{x^3}\int_0^{x} \sin(t^2)\,dt.$$

(b) Seja $H(x) = \displaystyle\int_0^{x} (t^2 - 1)\,e^{-t^2}\,dt$. Determine os intervalos em que $H$ é crescente e decrescente e classifique seus pontos críticos.`,
    resposta_final: r`(a) $\tfrac13$. (b) $H$ cresce em $(-\infty,-1]$ e $[1,\infty)$, decresce em $[-1,1]$; máximo local em $x=-1$ e mínimo local em $x = 1$.`,
    resolucao: r`**(a)** Numerador e denominador tendem a $0$. Pelo TFC, $\frac{d}{dx}\int_0^x \sin(t^2)\,dt = \sin(x^2)$. Por L'Hospital:
$$\lim_{x\to0}\frac{\sin(x^2)}{3x^2} = \frac13\lim_{u\to0}\frac{\sin u}{u} = \frac13.$$

**(b)** Pelo TFC (o integrando é contínuo), $H'(x) = (x^2-1)\,e^{-x^2}$. Como $e^{-x^2} > 0$, o sinal de $H'$ é o de $x^2 - 1$:
- $H' > 0$ para $|x| > 1$: $H$ crescente em $(-\infty,-1]$ e em $[1, \infty)$;
- $H' < 0$ para $|x| < 1$: $H$ decrescente em $[-1, 1]$.

Pontos críticos $x = \pm1$: em $x=-1$, $H'$ passa de $+$ para $-$ (**máximo local**); em $x = 1$, de $-$ para $+$ (**mínimo local**).`,
    rubrica: [
      { item: "a", descricao: "Identifica a indeterminação 0/0 e aplica L'Hospital", pontos: 1.5 },
      { item: "a", descricao: "Deriva a integral pelo TFC: sin(x²)", pontos: 2 },
      { item: "a", descricao: "Conclui o limite 1/3", pontos: 1.5 },
      { item: "b", descricao: "Obtém H'(x) = (x² − 1)e^(−x²) pelo TFC", pontos: 2 },
      { item: "b", descricao: "Estuda o sinal (e^(−x²) > 0) e dá os intervalos de crescimento/decrescimento", pontos: 1.5 },
      { item: "b", descricao: "Classifica x = −1 como máximo local e x = 1 como mínimo local", pontos: 1.5 },
    ],
  },
  {
    materia: "Cálculo I",
    topico: "Aplicações da Integral Definida",
    subtopico: "Volume de revolução em torno de reta",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Seja $\mathcal R$ a região do primeiro quadrante limitada pelas curvas $y = x$ e $y = x^3$.

(a) Calcule o volume do sólido obtido girando $\mathcal R$ em torno do eixo $x$.

(b) Calcule o volume do sólido obtido girando $\mathcal R$ em torno da reta $y = 1$.`,
    resposta_final: r`(a) $\tfrac{4\pi}{21}$   (b) $\tfrac{13\pi}{42}$`,
    resolucao: r`As curvas se cortam em $x = 0$ e $x = 1$, e em $[0,1]$ vale $x^3 \le x$.

**(a)** Método dos anéis: raio externo $x$, interno $x^3$:
$$V = \pi\int_0^1 \left(x^2 - x^6\right)dx = \pi\left(\frac13 - \frac17\right) = \frac{4\pi}{21}.$$

**(b)** Agora o eixo é $y=1$, **acima** da região. A distância de uma curva ao eixo é $1 - y$, então a curva mais baixa ($y = x^3$) gera o raio **externo**:
$$R_{\text{ext}} = 1 - x^3,\qquad R_{\text{int}} = 1 - x.$$
$$V = \pi\int_0^1\left[(1-x^3)^2 - (1-x)^2\right]dx = \pi\int_0^1\left(2x - x^2 - 2x^3 + x^6\right)dx$$
$$= \pi\left(1 - \frac13 - \frac12 + \frac17\right) = \frac{13\pi}{42}.$$`,
    rubrica: [
      { descricao: "Encontra as interseções x = 0 e x = 1 e identifica qual curva está por cima", pontos: 1 },
      { item: "a", descricao: "Monta a integral dos anéis π∫(x² − x⁶)dx", pontos: 2 },
      { item: "a", descricao: "Calcula 4π/21", pontos: 1.5 },
      { item: "b", descricao: "Identifica os raios em relação a y = 1: externo 1 − x³ e interno 1 − x", pontos: 2.5 },
      { item: "b", descricao: "Monta e expande corretamente o integrando", pontos: 1.5 },
      { item: "b", descricao: "Calcula 13π/42", pontos: 1.5 },
    ],
  },
  {
    materia: "Cálculo I",
    topico: "Técnicas de Integração",
    subtopico: "Substituição trigonométrica e frações parciais",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Calcule as integrais:

(a) $$\int \frac{dx}{x^2\sqrt{x^2+4}}$$

(b) $$\int \frac{x^2 + 2x - 1}{x^3 - x}\,dx$$`,
    resposta_final: r`(a) $-\dfrac{\sqrt{x^2+4}}{4x} + C$   (b) $\ln|x| + \ln|x-1| - \ln|x+1| + C$`,
    resolucao: r`**(a)** Substituição $x = 2\tan\theta$, $dx = 2\sec^2\theta\,d\theta$, $\sqrt{x^2+4} = 2\sec\theta$ (com $-\frac\pi2<\theta<\frac\pi2$):
$$\int\frac{2\sec^2\theta\,d\theta}{4\tan^2\theta\cdot2\sec\theta} = \frac14\int\frac{\sec\theta}{\tan^2\theta}\,d\theta = \frac14\int\frac{\cos\theta}{\sin^2\theta}\,d\theta = -\frac{1}{4\sin\theta} + C.$$
Do triângulo, $\sin\theta = \frac{x}{\sqrt{x^2+4}}$, logo o resultado é $-\dfrac{\sqrt{x^2+4}}{4x} + C$.

**(b)** $x^3 - x = x(x-1)(x+1)$. Escrevemos
$$\frac{x^2+2x-1}{x(x-1)(x+1)} = \frac{A}{x} + \frac{B}{x-1} + \frac{C}{x+1}.$$
Pelos zeros: $x=0 \Rightarrow A = \frac{-1}{(-1)(1)} = 1$; $x = 1 \Rightarrow B = \frac{2}{1\cdot 2} = 1$; $x=-1 \Rightarrow C = \frac{-2}{(-1)(-2)} = -1$. Então
$$\int\left(\frac1x + \frac1{x-1} - \frac1{x+1}\right)dx = \ln|x| + \ln|x-1| - \ln|x+1| + C.$$`,
    rubrica: [
      { item: "a", descricao: "Escolhe a substituição x = 2 tg θ e transforma dx e a raiz", pontos: 2 },
      { item: "a", descricao: "Simplifica para (1/4)∫cos θ / sen²θ dθ e integra", pontos: 1.5 },
      { item: "a", descricao: "Volta para x pelo triângulo: −√(x²+4)/(4x) + C", pontos: 1.5 },
      { item: "b", descricao: "Fatora o denominador e monta a decomposição em frações parciais", pontos: 1.5 },
      { item: "b", descricao: "Encontra A = 1, B = 1, C = −1", pontos: 2 },
      { item: "b", descricao: "Integra e escreve o resultado com logaritmos e constante", pontos: 1.5 },
    ],
  },

  // ─────────────────────────────── CÁLCULO II ──────────────────────────────
  {
    materia: "Cálculo II",
    topico: "Equações Diferenciais de Primeira Ordem",
    subtopico: "Modelo de mistura",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Um tanque contém inicialmente $100$ L de água com $10$ kg de sal dissolvido. Entra no tanque salmoura com concentração de $0{,}2$ kg/L a uma vazão de $5$ L/min, e a mistura (mantida homogênea) sai à mesma vazão.

(a) Escreva e resolva a EDO para a quantidade de sal $Q(t)$, em kg, no instante $t$ (em minutos).

(b) Em quanto tempo o tanque terá $15$ kg de sal?

(c) O que acontece com $Q(t)$ quando $t \to \infty$? Interprete fisicamente.`,
    resposta_final: r`(a) $Q(t) = 20 - 10e^{-t/20}$  (b) $t = 20\ln 2 \approx 13{,}9$ min  (c) $Q \to 20$ kg (concentração de entrada)`,
    resolucao: r`**(a)** O volume fica constante em $100$ L. Taxa de entrada de sal: $0{,}2\cdot5 = 1$ kg/min. Taxa de saída: concentração $\frac{Q}{100}$ vezes $5$ L/min $= \frac{Q}{20}$. Então
$$\frac{dQ}{dt} = 1 - \frac{Q}{20},\qquad Q(0) = 10.$$
EDO separável (ou linear): $\frac{dQ}{20 - Q} = \frac{dt}{20} \Rightarrow -\ln|20-Q| = \frac{t}{20} + C \Rightarrow 20 - Q = Ke^{-t/20}$. De $Q(0)=10$: $K = 10$. Logo
$$Q(t) = 20 - 10\,e^{-t/20}.$$

**(b)** $15 = 20 - 10e^{-t/20} \Rightarrow e^{-t/20} = \frac12 \Rightarrow t = 20\ln 2 \approx 13{,}9$ min.

**(c)** $Q(t) \to 20$ kg. Em $100$ L isso é $0{,}2$ kg/L: o tanque tende à concentração da salmoura que entra, como esperado.`,
    rubrica: [
      { item: "a", descricao: "Modela taxa de entrada (1 kg/min) e de saída (Q/20) corretamente", pontos: 3 },
      { item: "a", descricao: "Resolve a EDO e aplica Q(0) = 10 obtendo Q = 20 − 10e^(−t/20)", pontos: 3 },
      { item: "b", descricao: "Resolve e^(−t/20) = 1/2 e obtém t = 20 ln 2", pontos: 2 },
      { item: "c", descricao: "Calcula o limite 20 kg e interpreta como a concentração de entrada", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo II",
    topico: "Equações Diferenciais de Segunda Ordem",
    subtopico: "Ressonância",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Resolva o problema de valor inicial
$$y'' + 4y = 8\cos(2x),\qquad y(0) = 0,\quad y'(0) = 0,$$
e explique por que a tentativa $y_p = A\cos(2x) + B\sin(2x)$ **não** funciona. O que acontece com a amplitude da solução quando $x \to \infty$?`,
    resposta_final: r`$y = 2x\sin(2x)$; a amplitude cresce sem limite (ressonância).`,
    resolucao: r`**Homogênea:** $r^2 + 4 = 0 \Rightarrow r = \pm 2i$, então $y_h = c_1\cos 2x + c_2\sin 2x$.

**Por que a tentativa simples falha:** $\cos 2x$ e $\sin 2x$ já resolvem a homogênea, então $A\cos2x + B\sin2x$ dá $y''+4y = 0 \neq 8\cos2x$. É preciso multiplicar por $x$:
$$y_p = x\,(A\cos 2x + B\sin 2x).$$
Calculando $y_p'' + 4y_p = -4A\sin 2x + 4B\cos 2x$. Igualando a $8\cos 2x$: $A = 0$, $B = 2$. Logo $y_p = 2x\sin 2x$.

**Condições iniciais:** $y = c_1\cos2x + c_2\sin2x + 2x\sin2x$.
$y(0) = c_1 = 0$. $y'(x) = 2c_2\cos2x + 2\sin2x + 4x\cos2x$, então $y'(0) = 2c_2 = 0$.
$$y(x) = 2x\sin(2x).$$

**Comportamento:** a forçante tem a mesma frequência natural do sistema (ressonância). A "amplitude" $2x$ cresce sem limite: a solução oscila com envoltória linear $\pm2x$.`,
    rubrica: [
      { descricao: "Resolve a homogênea: y_h = c₁cos 2x + c₂sen 2x", pontos: 1.5 },
      { descricao: "Explica que a tentativa simples é solução da homogênea e por isso falha", pontos: 2 },
      { descricao: "Usa y_p = x(A cos 2x + B sen 2x) e encontra A = 0, B = 2", pontos: 3 },
      { descricao: "Aplica as condições iniciais e obtém y = 2x sen 2x", pontos: 2 },
      { descricao: "Interpreta: amplitude cresce indefinidamente (ressonância)", pontos: 1.5 },
    ],
  },
  {
    materia: "Cálculo II",
    topico: "Funções Vetoriais e Curvas",
    subtopico: "Comprimento de arco e ângulo constante",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Considere a curva $\vec r(t) = \left(e^t\cos t,\; e^t\sin t,\; e^t\right)$.

(a) Calcule o comprimento da curva entre $t = 0$ e $t = 1$.

(b) Mostre que o vetor velocidade faz um ângulo **constante** com o eixo $z$ e determine esse ângulo.`,
    resposta_final: r`(a) $\sqrt3\,(e-1)$   (b) $\cos\alpha = \tfrac{1}{\sqrt3}$, ou seja, $\alpha = \arccos\tfrac{1}{\sqrt3} \approx 54{,}7^\circ$`,
    resolucao: r`**(a)** Derivando:
$$\vec r\,'(t) = \left(e^t(\cos t - \sin t),\; e^t(\sin t + \cos t),\; e^t\right).$$
$$|\vec r\,'(t)|^2 = e^{2t}\left[(\cos t-\sin t)^2 + (\sin t+\cos t)^2 + 1\right] = e^{2t}(2 + 1) = 3e^{2t}.$$
Logo $|\vec r\,'(t)| = \sqrt3\,e^t$ e
$$L = \int_0^1\sqrt3\,e^t\,dt = \sqrt3\,(e - 1).$$

**(b)** Com $\vec k = (0,0,1)$:
$$\cos\alpha = \frac{\vec r\,'(t)\cdot\vec k}{|\vec r\,'(t)|} = \frac{e^t}{\sqrt3\,e^t} = \frac{1}{\sqrt3},$$
que não depende de $t$. O ângulo é $\alpha = \arccos(1/\sqrt3) \approx 54{,}7^\circ$.`,
    rubrica: [
      { item: "a", descricao: "Deriva corretamente as três componentes (regra do produto)", pontos: 2.5 },
      { item: "a", descricao: "Simplifica |r'(t)| = √3 eᵗ", pontos: 2 },
      { item: "a", descricao: "Integra e obtém √3(e − 1)", pontos: 1.5 },
      { item: "b", descricao: "Usa o produto escalar com k para o cosseno do ângulo", pontos: 2 },
      { item: "b", descricao: "Mostra que cos α = 1/√3 independe de t e dá o ângulo", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo II",
    topico: "Superfícies",
    subtopico: "Plano por três pontos, distância e projeção",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Sejam $A = (1,0,0)$, $B = (0,2,0)$, $C = (0,0,3)$ e $P = (2,1,3)$.

(a) Encontre a equação do plano $\pi$ que passa por $A$, $B$ e $C$.

(b) Calcule a distância de $P$ ao plano $\pi$.

(c) Determine o ponto de $\pi$ mais próximo de $P$.`,
    resposta_final: r`(a) $6x + 3y + 2z = 6$  (b) $\tfrac{15}{7}$  (c) $\left(\tfrac{8}{49}, \tfrac{4}{49}, \tfrac{117}{49}\right)$`,
    resolucao: r`**(a)** $\vec{AB} = (-1,2,0)$, $\vec{AC} = (-1,0,3)$. Normal:
$$\vec n = \vec{AB}\times\vec{AC} = (6,\,3,\,2).$$
Plano: $6(x-1) + 3y + 2z = 0 \Rightarrow 6x + 3y + 2z = 6$. (Confere: é o plano $\frac x1+\frac y2+\frac z3 = 1$.)

**(b)**
$$d = \frac{|6\cdot2 + 3\cdot1 + 2\cdot3 - 6|}{\sqrt{36+9+4}} = \frac{15}{7}.$$

**(c)** O ponto mais próximo $Q$ está na reta por $P$ na direção de $\vec n$: $Q = P - \lambda\vec n$. Impondo $Q\in\pi$:
$$6(2-6\lambda) + 3(1-3\lambda) + 2(3-2\lambda) = 6 \Rightarrow 21 - 49\lambda = 6 \Rightarrow \lambda = \frac{15}{49}.$$
$$Q = \left(2 - \tfrac{90}{49},\; 1 - \tfrac{45}{49},\; 3 - \tfrac{30}{49}\right) = \left(\tfrac{8}{49},\; \tfrac{4}{49},\; \tfrac{117}{49}\right).$$
(Confere: $|PQ| = \lambda|\vec n| = \frac{15}{49}\cdot7 = \frac{15}{7}$.)`,
    rubrica: [
      { item: "a", descricao: "Obtém um vetor normal pelo produto vetorial (6, 3, 2) ou equivalente", pontos: 2 },
      { item: "a", descricao: "Escreve a equação 6x + 3y + 2z = 6", pontos: 1.5 },
      { item: "b", descricao: "Aplica a fórmula da distância ponto-plano corretamente", pontos: 1.5 },
      { item: "b", descricao: "Obtém d = 15/7", pontos: 1 },
      { item: "c", descricao: "Parametriza a reta por P na direção normal e impõe que o ponto esteja no plano", pontos: 2 },
      { item: "c", descricao: "Encontra Q = (8/49, 4/49, 117/49)", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo II",
    topico: "Funções de Duas e Três Variáveis",
    subtopico: "Limite por caminhos e derivadas direcionais",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Considere
$$f(x,y) = \begin{cases}\dfrac{x y^2}{x^2 + y^4}, & (x,y)\neq(0,0)\\[2mm] 0, & (x,y) = (0,0).\end{cases}$$

(a) Mostre que $f$ **não** é contínua em $(0,0)$.

(b) Mostre que, apesar disso, **todas** as derivadas direcionais de $f$ em $(0,0)$ existem, e calcule-as em função do vetor unitário $\vec u = (a,b)$.

(c) O que esse exemplo ensina sobre a relação entre existir derivada direcional em toda direção e ser diferenciável?`,
    resposta_final: r`(a) Pela reta $y=0$ o limite é $0$; pela parábola $x = y^2$ é $\tfrac12$. (b) $D_{\vec u}f(0,0) = \tfrac{b^2}{a}$ se $a\neq0$, e $0$ se $a = 0$. (c) Não basta: $f$ não é nem contínua, logo não é diferenciável.`,
    resolucao: r`**(a)** Ao longo de $y = 0$: $f(x,0) = 0 \to 0$. Ao longo da parábola $x = y^2$ ($y\neq0$):
$$f(y^2, y) = \frac{y^2\cdot y^2}{y^4 + y^4} = \frac12.$$
Dois caminhos dão limites diferentes, então o limite em $(0,0)$ não existe e $f$ não é contínua ali.

**(b)** Pela definição, com $\vec u = (a,b)$, $a^2+b^2 = 1$:
$$D_{\vec u}f(0,0) = \lim_{t\to0}\frac{f(ta,tb) - 0}{t} = \lim_{t\to0}\frac{1}{t}\cdot\frac{t^3ab^2}{t^2a^2 + t^4b^4} = \lim_{t\to0}\frac{ab^2}{a^2 + t^2b^4}.$$
- Se $a \neq 0$: o limite é $\dfrac{ab^2}{a^2} = \dfrac{b^2}{a}$.
- Se $a = 0$: $f(0, tb) = 0$ para todo $t$, então a derivada é $0$.

Todas existem.

**(c)** Diferenciável implica contínua. Como $f$ não é contínua em $(0,0)$, não é diferenciável, mesmo tendo derivada em todas as direções. Derivadas direcionais só "olham" retas pela origem, e a descontinuidade aparece numa curva (a parábola).`,
    rubrica: [
      { item: "a", descricao: "Escolhe dois caminhos adequados (incluindo uma curva do tipo x = y²)", pontos: 2 },
      { item: "a", descricao: "Calcula os limites diferentes (0 e 1/2) e conclui a descontinuidade", pontos: 2 },
      { item: "b", descricao: "Usa a definição de derivada direcional com f(ta, tb)/t", pontos: 2 },
      { item: "b", descricao: "Obtém b²/a para a ≠ 0 e trata o caso a = 0", pontos: 2 },
      { item: "c", descricao: "Conclui que f não é diferenciável e explica que derivadas direcionais não bastam", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo II",
    topico: "Funções de Duas e Três Variáveis",
    subtopico: "Gradiente e regra da cadeia",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`A temperatura numa placa é $T(x,y) = x^2 - xy + y^2$.

(a) No ponto $(1,2)$, em que direção $T$ cresce mais rápido, e qual é essa taxa máxima? Em quais direções a taxa de variação de $T$ é zero?

(b) Uma formiga anda sobre o círculo $\vec r(t) = (\cos t, \sin t)$. Use a regra da cadeia para calcular $\frac{dT}{dt}$.

(c) Em quais pontos do círculo a formiga sente a temperatura máxima e a mínima? Quais são esses valores?`,
    resposta_final: r`(a) direção $(0,1)$, taxa $3$; taxa nula nas direções $(\pm1, 0)$. (b) $\frac{dT}{dt} = -\cos(2t)$. (c) Máx. $\tfrac32$ em $\pm\left(\tfrac{-1}{\sqrt2}, \tfrac{1}{\sqrt2}\right)$; mín. $\tfrac12$ em $\pm\left(\tfrac{1}{\sqrt2}, \tfrac{1}{\sqrt2}\right)$.`,
    resolucao: r`**(a)** $\nabla T = (2x - y,\; -x + 2y)$, então $\nabla T(1,2) = (0, 3)$. A taxa máxima é $|\nabla T| = 3$, na direção de $\nabla T$, isto é, $\vec u = (0,1)$. A taxa é zero nas direções perpendiculares ao gradiente: $\vec u = (\pm1, 0)$.

**(b)** Pela regra da cadeia:
$$\frac{dT}{dt} = T_x\,x'(t) + T_y\,y'(t) = (2\cos t - \sin t)(-\sin t) + (-\cos t + 2\sin t)(\cos t)$$
$$= -2\sin t\cos t + \sin^2 t - \cos^2 t + 2\sin t\cos t = \sin^2t - \cos^2t = -\cos(2t).$$

**(c)** Sobre o círculo, $T = 1 - \cos t\sin t = 1 - \tfrac12\sin(2t)$. Os pontos críticos ($\cos 2t = 0$) são $t = \frac\pi4, \frac{3\pi}4, \frac{5\pi}4, \frac{7\pi}4$.
- Máximo $T = \frac32$ quando $\sin2t = -1$: $t = \frac{3\pi}4$ e $\frac{7\pi}4$, pontos $\left(-\frac1{\sqrt2},\frac1{\sqrt2}\right)$ e $\left(\frac1{\sqrt2},-\frac1{\sqrt2}\right)$.
- Mínimo $T = \frac12$ quando $\sin 2t = 1$: $t = \frac\pi4$ e $\frac{5\pi}4$, pontos $\left(\frac1{\sqrt2},\frac1{\sqrt2}\right)$ e $\left(-\frac1{\sqrt2},-\frac1{\sqrt2}\right)$.`,
    rubrica: [
      { item: "a", descricao: "Calcula ∇T(1,2) = (0, 3), a direção e a taxa máximas", pontos: 2 },
      { item: "a", descricao: "Identifica as direções de taxa zero (perpendiculares ao gradiente)", pontos: 1 },
      { item: "b", descricao: "Aplica a regra da cadeia com T_x, T_y e as derivadas de x(t), y(t)", pontos: 2 },
      { item: "b", descricao: "Simplifica para −cos(2t)", pontos: 1 },
      { item: "c", descricao: "Encontra os pontos críticos sobre o círculo", pontos: 2 },
      { item: "c", descricao: "Classifica máximo 3/2 e mínimo 1/2 com os pontos correspondentes", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo II",
    topico: "Máximos e Mínimos",
    subtopico: "Multiplicadores de Lagrange",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Determine o volume máximo de uma caixa retangular com faces paralelas aos planos coordenados inscrita no elipsoide
$$\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1,$$
usando multiplicadores de Lagrange. Explique por que o ponto encontrado dá o máximo.`,
    resposta_final: r`$V_{\max} = \dfrac{8abc}{3\sqrt3}$, no vértice $\left(\tfrac{a}{\sqrt3}, \tfrac{b}{\sqrt3}, \tfrac{c}{\sqrt3}\right)$`,
    resolucao: r`Por simetria, a caixa tem vértice $(x,y,z)$ no primeiro octante e volume $V = 8xyz$, com a restrição $g = \frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2} = 1$.

$\nabla V = \lambda\nabla g$:
$$8yz = \frac{2\lambda x}{a^2},\qquad 8xz = \frac{2\lambda y}{b^2},\qquad 8xy = \frac{2\lambda z}{c^2}.$$
Multiplicando a 1ª por $x$, a 2ª por $y$, a 3ª por $z$:
$$8xyz = \frac{2\lambda x^2}{a^2} = \frac{2\lambda y^2}{b^2} = \frac{2\lambda z^2}{c^2}.$$
Como queremos $xyz > 0$, temos $\lambda\neq0$ e então $\frac{x^2}{a^2} = \frac{y^2}{b^2} = \frac{z^2}{c^2}$. Pela restrição, cada um vale $\frac13$:
$$x = \frac{a}{\sqrt3},\quad y = \frac{b}{\sqrt3},\quad z = \frac{c}{\sqrt3}.$$
$$V = 8\cdot\frac{abc}{3\sqrt3} = \frac{8abc}{3\sqrt3}.$$

**Por que é máximo:** a restrição no primeiro octante fechado é um conjunto compacto e $V$ é contínua, então há máximo absoluto. Na borda (alguma coordenada nula) $V = 0$, e o único candidato interior é o ponto acima, com $V > 0$. Logo ele é o máximo.`,
    rubrica: [
      { descricao: "Modela V = 8xyz com a restrição do elipsoide", pontos: 2 },
      { descricao: "Monta corretamente o sistema ∇V = λ∇g", pontos: 2 },
      { descricao: "Manipula o sistema até x²/a² = y²/b² = z²/c² = 1/3", pontos: 3 },
      { descricao: "Obtém o ponto e V máximo = 8abc/(3√3)", pontos: 2 },
      { descricao: "Justifica que é máximo (compacidade / V = 0 na borda)", pontos: 1 },
    ],
  },

  // ────────────────────────────── CÁLCULO III ──────────────────────────────
  {
    materia: "Cálculo III",
    topico: "Integrais Duplas",
    subtopico: "Inversão da ordem de integração",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Calcule
$$\int_0^1\!\int_{\sqrt y}^{1} e^{x^3}\,dx\,dy.$$
Esboce a região de integração e explique por que é necessário inverter a ordem.`,
    resposta_final: r`$\dfrac{e - 1}{3}$`,
    resolucao: r`$e^{x^3}$ não tem primitiva elementar em $x$, então a ordem dada não se resolve diretamente.

**Região:** $0 \le y \le 1$ e $\sqrt y \le x \le 1$, ou seja, entre a parábola $y = x^2$ (pois $x = \sqrt y$) e a reta $x = 1$, acima de $y = 0$. Descrita na outra ordem:
$$0 \le x \le 1,\qquad 0 \le y \le x^2.$$
Então
$$\int_0^1\!\int_0^{x^2} e^{x^3}\,dy\,dx = \int_0^1 x^2 e^{x^3}\,dx = \left[\frac{e^{x^3}}{3}\right]_0^1 = \frac{e-1}{3}.$$`,
    rubrica: [
      { descricao: "Explica que e^(x³) não tem primitiva elementar, por isso inverte a ordem", pontos: 1.5 },
      { descricao: "Descreve/esboça a região corretamente (entre y = x² e x = 1)", pontos: 2.5 },
      { descricao: "Reescreve os limites na nova ordem: 0 ≤ x ≤ 1, 0 ≤ y ≤ x²", pontos: 3 },
      { descricao: "Integra x²e^(x³) por substituição e obtém (e − 1)/3", pontos: 3 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Integrais Duplas",
    subtopico: "Mudança de variáveis (jacobiano)",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Seja $R$ o paralelogramo limitado pelas retas $x + y = 0$, $x + y = 2$, $x - y = 0$ e $x - y = 1$. Usando a mudança de variáveis $u = x + y$, $v = x - y$, calcule
$$\iint_R (x+y)^2\,e^{x-y}\,dA.$$`,
    resposta_final: r`$\dfrac{4(e-1)}{3}$`,
    resolucao: r`Com $u = x+y$ e $v = x - y$, a região vira o retângulo $0\le u\le 2$, $0\le v\le 1$.

Invertendo: $x = \frac{u+v}{2}$, $y = \frac{u-v}{2}$. Jacobiano:
$$\frac{\partial(x,y)}{\partial(u,v)} = \begin{vmatrix}\tfrac12 & \tfrac12\\ \tfrac12 & -\tfrac12\end{vmatrix} = -\frac12 \;\Rightarrow\; dA = \frac12\,du\,dv.$$
(Ou: $\frac{\partial(u,v)}{\partial(x,y)} = -2$, cujo inverso em módulo é $\frac12$.)

$$\iint_R (x+y)^2e^{x-y}\,dA = \frac12\int_0^1\!\int_0^2 u^2e^v\,du\,dv = \frac12\cdot\frac83\cdot(e-1) = \frac{4(e-1)}{3}.$$`,
    rubrica: [
      { descricao: "Transforma a região no retângulo 0 ≤ u ≤ 2, 0 ≤ v ≤ 1", pontos: 2.5 },
      { descricao: "Calcula o jacobiano e usa o módulo |J| = 1/2", pontos: 3 },
      { descricao: "Reescreve o integrando como u²eᵛ", pontos: 1.5 },
      { descricao: "Integra e obtém 4(e − 1)/3", pontos: 3 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Integrais Triplas",
    subtopico: "Coordenadas esféricas",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Calcule o volume do sólido que fica **dentro** da esfera $x^2+y^2+z^2 = 4$ e **acima** do cone $z = \sqrt{x^2+y^2}$.`,
    resposta_final: r`$\dfrac{8\pi}{3}\left(2 - \sqrt2\right)$`,
    resolucao: r`Em coordenadas esféricas, a esfera é $\rho = 2$ e o cone $z = \sqrt{x^2+y^2}$ é $\rho\cos\phi = \rho\sin\phi$, ou seja, $\phi = \frac\pi4$. "Acima do cone" é $0\le\phi\le\frac\pi4$.
$$V = \int_0^{2\pi}\!\int_0^{\pi/4}\!\int_0^2 \rho^2\sin\phi\,d\rho\,d\phi\,d\theta = 2\pi\cdot\left[-\cos\phi\right]_0^{\pi/4}\cdot\frac{8}{3}$$
$$= 2\pi\left(1 - \frac{\sqrt2}{2}\right)\frac83 = \frac{8\pi}{3}\left(2-\sqrt2\right).$$`,
    rubrica: [
      { descricao: "Escreve esfera e cone em esféricas (ρ = 2 e φ = π/4)", pontos: 3 },
      { descricao: "Monta os limites 0 ≤ ρ ≤ 2, 0 ≤ φ ≤ π/4, 0 ≤ θ ≤ 2π", pontos: 2 },
      { descricao: "Usa o elemento de volume ρ² sen φ", pontos: 2 },
      { descricao: "Calcula (8π/3)(2 − √2)", pontos: 3 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Integrais Triplas",
    subtopico: "Massa em coordenadas cilíndricas",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Um sólido ocupa a região entre o paraboloide $z = x^2 + y^2$ e o plano $z = 4$. Sua densidade é $\delta(x,y,z) = z$. Calcule a massa do sólido.`,
    resposta_final: r`$M = \dfrac{64\pi}{3}$`,
    resolucao: r`As superfícies se encontram em $x^2+y^2 = 4$, isto é, $r = 2$. Em cilíndricas: $0\le\theta\le2\pi$, $0\le r\le 2$, $r^2\le z\le 4$.
$$M = \int_0^{2\pi}\!\int_0^2\!\int_{r^2}^4 z\,r\,dz\,dr\,d\theta = 2\pi\int_0^2 r\cdot\frac{16 - r^4}{2}\,dr = \pi\int_0^2\left(16r - r^5\right)dr$$
$$= \pi\left(32 - \frac{64}{6}\right) = \pi\cdot\frac{64}{3} = \frac{64\pi}{3}.$$`,
    rubrica: [
      { descricao: "Encontra a projeção r ≤ 2 (interseção das superfícies)", pontos: 2 },
      { descricao: "Monta a integral em cilíndricas com r² ≤ z ≤ 4 e o fator r", pontos: 3 },
      { descricao: "Integra em z corretamente: (16 − r⁴)/2", pontos: 2 },
      { descricao: "Conclui M = 64π/3", pontos: 3 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Integral de Linha",
    subtopico: "Campo conservativo e potencial",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Seja $\vec F(x,y,z) = \left(2xy + z^3,\; x^2,\; 3xz^2\right)$.

(a) Mostre que $\vec F$ é conservativo.

(b) Encontre uma função potencial $f$ com $\nabla f = \vec F$.

(c) Calcule $\displaystyle\int_C \vec F\cdot d\vec r$ ao longo de **qualquer** curva suave $C$ de $(1,1,1)$ até $(2,-1,1)$.`,
    resposta_final: r`(a) $\nabla\times\vec F = \vec 0$ em $\mathbb R^3$. (b) $f = x^2y + xz^3$. (c) $-4$`,
    resolucao: r`**(a)**
$$\nabla\times\vec F = \left(\partial_y(3xz^2) - \partial_z(x^2),\; \partial_z(2xy+z^3) - \partial_x(3xz^2),\; \partial_x(x^2) - \partial_y(2xy+z^3)\right)$$
$$= (0 - 0,\; 3z^2 - 3z^2,\; 2x - 2x) = \vec 0.$$
Como $\mathbb R^3$ é simplesmente conexo e $\vec F$ é de classe $C^1$, $\vec F$ é conservativo.

**(b)** $f_x = 2xy + z^3 \Rightarrow f = x^2y + xz^3 + g(y,z)$. Então $f_y = x^2 + g_y = x^2 \Rightarrow g = g(z)$, e $f_z = 3xz^2 + g'(z) = 3xz^2 \Rightarrow g$ constante. Logo $f = x^2y + xz^3$.

**(c)** Pelo teorema fundamental das integrais de linha:
$$\int_C\vec F\cdot d\vec r = f(2,-1,1) - f(1,1,1) = (-4 + 2) - (1 + 1) = -4.$$`,
    rubrica: [
      { item: "a", descricao: "Calcula o rotacional e mostra que é nulo", pontos: 2 },
      { item: "a", descricao: "Menciona o domínio (R³ simplesmente conexo) para concluir", pontos: 1 },
      { item: "b", descricao: "Integra parcialmente e ajusta a função g", pontos: 2 },
      { item: "b", descricao: "Obtém f = x²y + xz³ (+ constante)", pontos: 1.5 },
      { item: "c", descricao: "Usa f(fim) − f(início), justificando a independência do caminho", pontos: 2 },
      { item: "c", descricao: "Obtém −4", pontos: 1.5 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Integrais de Superfície",
    subtopico: "Fluxo pela definição",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Calcule o fluxo do campo $\vec F(x,y,z) = (x, y, z)$ através do hemisfério superior $S: x^2+y^2+z^2 = 4$, $z \ge 0$, orientado com a normal apontando para **fora** da esfera (para cima). Faça pela definição de integral de superfície, sem usar o Teorema de Gauss.`,
    resposta_final: r`$16\pi$`,
    resolucao: r`Na esfera de raio $2$, a normal unitária para fora é $\vec n = \frac{(x,y,z)}{2}$. Então, sobre $S$,
$$\vec F\cdot\vec n = \frac{x^2+y^2+z^2}{2} = \frac{4}{2} = 2.$$
O integrando é constante, então
$$\iint_S\vec F\cdot\vec n\,dS = 2\cdot\text{Área}(S) = 2\cdot\frac{4\pi\cdot2^2}{2} = 2\cdot 8\pi = 16\pi.$$

(Pela parametrização esférica $\vec r(\phi,\theta)$, com $|\vec r_\phi\times\vec r_\theta| = 4\sin\phi$, dá o mesmo: $\int_0^{2\pi}\!\int_0^{\pi/2} 2\cdot4\sin\phi\,d\phi\,d\theta = 16\pi$.)`,
    rubrica: [
      { descricao: "Identifica a normal unitária para fora (x, y, z)/2", pontos: 3 },
      { descricao: "Calcula F·n = 2 sobre a superfície", pontos: 2.5 },
      { descricao: "Calcula a área do hemisfério (8π) ou monta a integral parametrizada", pontos: 2.5 },
      { descricao: "Obtém o fluxo 16π", pontos: 2 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Teorema de Stokes",
    subtopico: "Circulação numa curva de interseção",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Seja $C$ a curva de interseção do cilindro $x^2 + y^2 = 1$ com o plano $x + y + z = 1$, percorrida no sentido anti-horário quando vista de cima. Use o Teorema de Stokes para calcular
$$\oint_C \left(-y^3\,dx + x^3\,dy - z^3\,dz\right).$$`,
    resposta_final: r`$\dfrac{3\pi}{2}$`,
    resolucao: r`Com $\vec F = (-y^3,\; x^3,\; -z^3)$:
$$\nabla\times\vec F = \left(0 - 0,\; 0 - 0,\; 3x^2 + 3y^2\right) = \left(0,0,3(x^2+y^2)\right).$$
Tomamos como superfície $S$ a parte do plano $z = 1 - x - y$ dentro do cilindro, orientada para cima (compatível com o sentido anti-horário visto de cima). Para um gráfico $z = g(x,y)$ com normal para cima, $\vec N = (-g_x, -g_y, 1) = (1,1,1)$, e
$$\iint_S(\nabla\times\vec F)\cdot d\vec S = \iint_{D}\left(0,0,3(x^2+y^2)\right)\cdot(1,1,1)\,dA = \iint_{x^2+y^2\le1}3(x^2+y^2)\,dA.$$
Em polares:
$$3\int_0^{2\pi}\!\int_0^1 r^2\cdot r\,dr\,d\theta = 3\cdot2\pi\cdot\frac14 = \frac{3\pi}{2}.$$`,
    rubrica: [
      { descricao: "Calcula o rotacional (0, 0, 3x² + 3y²)", pontos: 2.5 },
      { descricao: "Escolhe a superfície (parte do plano) e a orientação compatível com a curva", pontos: 2 },
      { descricao: "Monta o fluxo do rotacional com o vetor normal (1, 1, 1)", pontos: 2.5 },
      { descricao: "Integra em polares sobre o disco e obtém 3π/2", pontos: 3 },
    ],
  },
  {
    materia: "Cálculo III",
    topico: "Teorema de Gauss",
    subtopico: "Fluxo através de esfera",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Use o Teorema da Divergência para calcular o fluxo para fora de $\vec F(x,y,z) = \left(x^3, y^3, z^3\right)$ através da esfera $x^2+y^2+z^2 = a^2$.`,
    resposta_final: r`$\dfrac{12\pi a^5}{5}$`,
    resolucao: r`$\nabla\cdot\vec F = 3x^2 + 3y^2 + 3z^2 = 3\rho^2$. Pelo Teorema de Gauss, o fluxo é a integral da divergência na bola $B$:
$$\iint_S\vec F\cdot\vec n\,dS = \iiint_B 3\rho^2\,dV = \int_0^{2\pi}\!\int_0^{\pi}\!\int_0^a 3\rho^2\cdot\rho^2\sin\phi\,d\rho\,d\phi\,d\theta$$
$$= 3\cdot2\pi\cdot2\cdot\frac{a^5}{5} = \frac{12\pi a^5}{5}.$$`,
    rubrica: [
      { descricao: "Calcula a divergência 3(x² + y² + z²)", pontos: 2.5 },
      { descricao: "Aplica o Teorema de Gauss trocando o fluxo pela integral tripla na bola", pontos: 2 },
      { descricao: "Monta a integral em esféricas com ρ² sen φ", pontos: 2.5 },
      { descricao: "Obtém 12πa⁵/5", pontos: 3 },
    ],
  },
];

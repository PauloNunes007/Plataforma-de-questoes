// Questões DISCURSIVAS autorais — Álgebra Linear, nível de prova (2026-12-12).
// Mesmo formato de autorais_calculo.mjs (ver o cabeçalho de lá).

const r = String.raw;

export const QUESTOES = [
  {
    materia: "Álgebra Linear",
    topico: "Sistemas Lineares, Matrizes e Determinantes",
    subtopico: "Discussão de sistema com parâmetro",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Considere o sistema nas incógnitas $x, y, z$:
$$\begin{cases} x + y + kz = 1\\ x + ky + z = 1\\ kx + y + z = 1\end{cases}$$
Determine para quais valores reais de $k$ o sistema é (i) possível e determinado, (ii) possível e indeterminado, (iii) impossível. No caso (i), dê a solução em função de $k$.`,
    resposta_final: r`(i) $k \neq 1$ e $k\neq -2$, com $x = y = z = \tfrac{1}{k+2}$; (ii) $k = 1$; (iii) $k = -2$.`,
    resolucao: r`**Determinante da matriz dos coeficientes:**
$$\det\begin{pmatrix}1&1&k\\1&k&1\\k&1&1\end{pmatrix} = -(k-1)^2(k+2).$$
(Por exemplo: somando as três linhas, cada coluna soma $k+2$; fatorando e escalonando sai $(k+2)(k-1)^2$ a menos de sinal.)

**(i)** Se $k\neq1$ e $k\neq-2$, o determinante é não nulo e o sistema é SPD. Por simetria (trocar $x,y,z$ entre si permuta as equações), a solução única satisfaz $x = y = z$. Na 1ª equação: $(k+2)x = 1$, logo
$$x = y = z = \frac{1}{k+2}.$$

**(ii)** $k = 1$: as três equações viram $x + y + z = 1$. Posto 1 com 3 incógnitas: SPI (dois parâmetros livres).

**(iii)** $k = -2$: somando as três equações, o lado esquerdo vira $(1+1-2)(x+y+z) = 0$ e o direito vira $3$. Então $0 = 3$: sistema impossível.`,
    rubrica: [
      { descricao: "Calcula o determinante (k − 1)²(k + 2) a menos de sinal", pontos: 3 },
      { descricao: "Conclui SPD para k ≠ 1 e k ≠ −2", pontos: 1.5 },
      { descricao: "Encontra a solução x = y = z = 1/(k + 2)", pontos: 2 },
      { descricao: "Analisa k = 1: equações iguais, SPI", pontos: 1.5 },
      { descricao: "Analisa k = −2 mostrando a inconsistência (ex.: soma das equações dá 0 = 3)", pontos: 2 },
    ],
  },
  {
    materia: "Álgebra Linear",
    topico: "Sistemas Lineares, Matrizes e Determinantes",
    subtopico: "Propriedades de matrizes (prova)",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Seja $A$ uma matriz quadrada real tal que $A^2 - 3A + 2I = 0$.

(a) Mostre que $A$ é invertível e escreva $A^{-1}$ como combinação de $A$ e $I$.

(b) Quais são os únicos valores possíveis para os autovalores de $A$? Justifique.

(c) Sendo $A$ de ordem $3$ e $\operatorname{tr}(A) = 4$, calcule $\det A$, supondo $A$ diagonalizável.`,
    resposta_final: r`(a) $A^{-1} = \tfrac12(3I - A)$  (b) $1$ ou $2$  (c) $\det A = 2$`,
    resolucao: r`**(a)** De $A^2 - 3A = -2I$ vem $A(A - 3I) = -2I$, logo
$$A\cdot\frac{3I - A}{2} = I.$$
Então $A$ é invertível (a matriz $\frac{3I - A}{2}$ também comuta com $A$, então serve dos dois lados) e $A^{-1} = \frac12(3I - A)$.

**(b)** Se $Av = \lambda v$ com $v\neq0$, então $(A^2 - 3A + 2I)v = (\lambda^2 - 3\lambda + 2)v = 0$. Como $v\neq0$, $\lambda^2 - 3\lambda + 2 = 0$, ou seja, $\lambda = 1$ ou $\lambda = 2$.

**(c)** Os autovalores (com multiplicidade) são $1$ ou $2$ e somam o traço, $4$. Com três autovalores em $\{1,2\}$ somando $4$: $1 + 1 + 2$. Logo $\det A = 1\cdot1\cdot2 = 2$.`,
    rubrica: [
      { item: "a", descricao: "Fatora A(A − 3I) = −2I e exibe a inversa", pontos: 2.5 },
      { item: "a", descricao: "Escreve A⁻¹ = (3I − A)/2", pontos: 1 },
      { item: "b", descricao: "Aplica a relação a um autovetor: (λ² − 3λ + 2)v = 0", pontos: 2 },
      { item: "b", descricao: "Conclui λ ∈ {1, 2}", pontos: 1 },
      { item: "c", descricao: "Usa traço = soma dos autovalores para achar 1, 1, 2", pontos: 2 },
      { item: "c", descricao: "Usa det = produto dos autovalores e obtém 2", pontos: 1.5 },
    ],
  },
  {
    materia: "Álgebra Linear",
    topico: "Espaços Vetoriais",
    subtopico: "Soma e interseção de subespaços",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Em $\mathbb R^4$, sejam
$$U = \{(x,y,z,w) : x + y + z + w = 0\}\quad\text{e}\quad W = \operatorname{span}\{(1,1,0,0),\,(0,1,1,1)\}.$$

(a) Encontre uma base e a dimensão de $U$.

(b) Encontre uma base de $U\cap W$.

(c) Calcule $\dim(U + W)$. A soma $U + W$ é direta? Justifique.`,
    resposta_final: r`(a) $\dim U = 3$, base $\{(1,-1,0,0),(1,0,-1,0),(1,0,0,-1)\}$. (b) $U\cap W = \operatorname{span}\{(3,1,-2,-2)\}$. (c) $\dim(U+W) = 4$; a soma não é direta.`,
    resolucao: r`**(a)** $U$ é o núcleo de um funcional não nulo em $\mathbb R^4$, então $\dim U = 3$. Resolvendo $x = -y - z - w$, com $y, z, w$ livres, uma base é
$$(-1,1,0,0),\; (-1,0,1,0),\; (-1,0,0,1)$$
(ou seus opostos).

**(b)** Um vetor de $W$ é $a(1,1,0,0) + b(0,1,1,1) = (a,\; a+b,\; b,\; b)$. Ele está em $U$ se
$$a + (a+b) + b + b = 2a + 3b = 0 \;\Rightarrow\; a = -\tfrac32 b.$$
Com $b = -2$: $a = 3$ e o vetor é $(3,\,1,\,-2,\,-2)$. Logo $U\cap W = \operatorname{span}\{(3,1,-2,-2)\}$, de dimensão $1$.

**(c)** $\dim W = 2$ (os geradores não são múltiplos). Pela fórmula de Grassmann:
$$\dim(U+W) = \dim U + \dim W - \dim(U\cap W) = 3 + 2 - 1 = 4.$$
Então $U + W = \mathbb R^4$. A soma **não** é direta, porque $U\cap W\neq\{0\}$.`,
    rubrica: [
      { item: "a", descricao: "Encontra uma base de U com 3 vetores LI e dim U = 3", pontos: 2 },
      { item: "b", descricao: "Escreve o vetor genérico de W e impõe a equação de U", pontos: 2 },
      { item: "b", descricao: "Encontra a relação 2a + 3b = 0 e um gerador da interseção", pontos: 2 },
      { item: "c", descricao: "Aplica a fórmula da dimensão da soma (Grassmann) com dim W = 2", pontos: 2 },
      { item: "c", descricao: "Conclui dim = 4 e que a soma não é direta por U ∩ W ≠ {0}", pontos: 2 },
    ],
  },
  {
    materia: "Álgebra Linear",
    topico: "Transformações Lineares",
    subtopico: "Núcleo, imagem e teorema do posto",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Seja $T:\mathbb R^3\to\mathbb R^3$ dada por $T(x,y,z) = (x + 2y - z,\; y + z,\; x + 3y)$.

(a) Encontre uma base para o núcleo $N(T)$ e uma base para a imagem $\operatorname{Im}(T)$.

(b) Verifique o Teorema do Núcleo e da Imagem.

(c) $T$ é injetora? Sobrejetora? O vetor $(1, 1, 3)$ pertence à imagem? Justifique.`,
    resposta_final: r`(a) $N(T) = \operatorname{span}\{(3,-1,1)\}$; $\operatorname{Im}(T) = \operatorname{span}\{(1,0,1),(2,1,3)\}$, ou seja, o plano $x + y - z = 0$. (b) $1 + 2 = 3$. (c) Nem injetora nem sobrejetora; $(1,1,3)$ não está na imagem.`,
    resolucao: r`**(a) Núcleo:** $T(x,y,z) = 0$ dá
$$x + 2y - z = 0,\quad y + z = 0,\quad x + 3y = 0.$$
Da 2ª, $z = -y$; da 3ª, $x = -3y$. Na 1ª: $-3y + 2y + y = 0$, sempre verdadeira. Então $N(T) = \{(-3y, y, -y)\} = \operatorname{span}\{(3,-1,1)\}$, de dimensão $1$.

**Imagem:** é gerada pelas colunas $T(e_1) = (1,0,1)$, $T(e_2) = (2,1,3)$, $T(e_3) = (-1,1,0)$. Como $T(e_3) = T(e_2) - 3T(e_1)$, uma base é $\{(1,0,1),(2,1,3)\}$. O vetor normal ao plano gerado é $(1,0,1)\times(2,1,3) = (-1,-1,1)$, então $\operatorname{Im}(T)$ é o plano $x + y - z = 0$.

**(b)** $\dim N(T) + \dim\operatorname{Im}(T) = 1 + 2 = 3 = \dim\mathbb R^3$. ✓

**(c)** Não é injetora ($N(T)\neq\{0\}$) e não é sobrejetora ($\dim\operatorname{Im} = 2 < 3$). Para $(1,1,3)$: $1 + 1 - 3 = -1\neq0$, então ele **não** está na imagem.`,
    rubrica: [
      { item: "a", descricao: "Resolve T(v) = 0 e obtém o núcleo gerado por (3, −1, 1)", pontos: 2.5 },
      { item: "a", descricao: "Identifica uma base da imagem (2 vetores LI entre as colunas)", pontos: 2.5 },
      { item: "b", descricao: "Verifica 1 + 2 = 3", pontos: 1 },
      { item: "c", descricao: "Conclui que T não é injetora nem sobrejetora, com justificativa", pontos: 2 },
      { item: "c", descricao: "Decide corretamente que (1, 1, 3) não pertence à imagem, com justificativa", pontos: 2 },
    ],
  },
  {
    materia: "Álgebra Linear",
    topico: "Operadores Lineares",
    subtopico: "Diagonalização e potências",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Seja $A = \begin{pmatrix} 4 & -2\\ 1 & 1\end{pmatrix}$.

(a) Encontre os autovalores e autovetores de $A$.

(b) Encontre $P$ invertível e $D$ diagonal com $A = PDP^{-1}$.

(c) Calcule $A^{n}$ para $n\in\mathbb N$ (expressão explícita para cada entrada).`,
    resposta_final: r`(a) $\lambda = 2$, $v = (1,1)$; $\lambda = 3$, $v = (2,1)$. (c) $A^n = \begin{pmatrix} 2\cdot3^n - 2^n & 2^{n+1} - 2\cdot3^n\\ 3^n - 2^n & 2^{n+1} - 3^n\end{pmatrix}$`,
    resolucao: r`**(a)** $\det(A - \lambda I) = (4-\lambda)(1-\lambda) + 2 = \lambda^2 - 5\lambda + 6 = (\lambda-2)(\lambda-3)$.
- $\lambda = 2$: $(A - 2I)v = 0 \Rightarrow \begin{pmatrix}2&-2\\1&-1\end{pmatrix}v = 0 \Rightarrow v = (1,1)$.
- $\lambda = 3$: $\begin{pmatrix}1&-2\\1&-2\end{pmatrix}v = 0 \Rightarrow v = (2,1)$.

**(b)** Com os autovetores como colunas:
$$P = \begin{pmatrix}1&2\\1&1\end{pmatrix},\quad D = \begin{pmatrix}2&0\\0&3\end{pmatrix},\quad P^{-1} = \frac{1}{-1}\begin{pmatrix}1&-2\\-1&1\end{pmatrix} = \begin{pmatrix}-1&2\\1&-1\end{pmatrix}.$$

**(c)** $A^n = PD^nP^{-1}$:
$$PD^n = \begin{pmatrix}2^n & 2\cdot3^n\\ 2^n & 3^n\end{pmatrix},\qquad A^n = \begin{pmatrix}2^n & 2\cdot3^n\\ 2^n & 3^n\end{pmatrix}\begin{pmatrix}-1&2\\1&-1\end{pmatrix} = \begin{pmatrix} 2\cdot3^n - 2^n & 2^{n+1} - 2\cdot3^n\\ 3^n - 2^n & 2^{n+1} - 3^n\end{pmatrix}.$$
(Confere em $n = 1$: $\begin{pmatrix}4&-2\\1&1\end{pmatrix}$ ✓.)`,
    rubrica: [
      { item: "a", descricao: "Polinômio característico e autovalores 2 e 3", pontos: 2 },
      { item: "a", descricao: "Autovetores (1, 1) e (2, 1) (ou múltiplos)", pontos: 2 },
      { item: "b", descricao: "Monta P e D coerentes e calcula P⁻¹ corretamente", pontos: 2 },
      { item: "c", descricao: "Usa Aⁿ = P Dⁿ P⁻¹", pontos: 1.5 },
      { item: "c", descricao: "Efetua o produto e chega à expressão correta de Aⁿ", pontos: 2.5 },
    ],
  },
  {
    materia: "Álgebra Linear",
    topico: "Operadores Lineares",
    subtopico: "Matriz de operador em outra base",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Seja $T:\mathbb R^2\to\mathbb R^2$ a **reflexão** em relação à reta $y = 2x$.

(a) Sem fazer contas pesadas, escreva a matriz de $T$ na base $\beta = \{(1,2),\,(-2,1)\}$ e explique o porquê.

(b) Obtenha a matriz de $T$ na base canônica.

(c) Calcule $T(3, 1)$.`,
    resposta_final: r`(a) $[T]_\beta = \operatorname{diag}(1,-1)$. (b) $\tfrac15\begin{pmatrix}-3&4\\4&3\end{pmatrix}$. (c) $(-1, 3)$`,
    resolucao: r`**(a)** O vetor $(1,2)$ está sobre a reta, então $T(1,2) = (1,2)$. O vetor $(-2,1)$ é perpendicular à reta, então $T(-2,1) = -(-2,1)$. Logo
$$[T]_\beta = \begin{pmatrix}1&0\\0&-1\end{pmatrix}.$$

**(b)** Com $P = \begin{pmatrix}1&-2\\2&1\end{pmatrix}$ (vetores de $\beta$ nas colunas), $\det P = 5$ e $P^{-1} = \frac15\begin{pmatrix}1&2\\-2&1\end{pmatrix}$:
$$[T] = P\,[T]_\beta\,P^{-1} = \begin{pmatrix}1&2\\2&-1\end{pmatrix}\cdot\frac15\begin{pmatrix}1&2\\-2&1\end{pmatrix} = \frac15\begin{pmatrix}-3&4\\4&3\end{pmatrix}.$$

**(c)** $T(3,1) = \frac15(-9 + 4,\; 12 + 3) = (-1,\; 3)$.
(Confere: o ponto médio $(1, 2)$ está na reta e $(3,1) - (-1,3) = (4,-2)$ é perpendicular a ela.)`,
    rubrica: [
      { item: "a", descricao: "Reconhece (1,2) fixo e (−2,1) invertido pela reflexão", pontos: 2 },
      { item: "a", descricao: "Escreve [T]β = diag(1, −1)", pontos: 1 },
      { item: "b", descricao: "Monta P e P⁻¹ corretamente", pontos: 2 },
      { item: "b", descricao: "Efetua P[T]βP⁻¹ e obtém (1/5)[[−3, 4], [4, 3]]", pontos: 3 },
      { item: "c", descricao: "Calcula T(3,1) = (−1, 3)", pontos: 2 },
    ],
  },
  {
    materia: "Álgebra Linear",
    topico: "Diagonalização de Matrizes Simétricas",
    subtopico: "Diagonalização ortogonal e cônicas",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Considere a cônica
$$5x^2 + 4xy + 2y^2 = 6.$$

(a) Escreva a forma quadrática como $X^TAX$ com $A$ simétrica e diagonalize $A$ ortogonalmente, isto é, encontre $Q$ ortogonal e $D$ diagonal com $A = QDQ^T$.

(b) Use uma mudança de variáveis para eliminar o termo $xy$ e identifique a cônica.

(c) Dê o comprimento dos semieixos e as direções dos eixos principais.`,
    resposta_final: r`(a) autovalores $1$ e $6$, autovetores unitários $\tfrac1{\sqrt5}(1,-2)$ e $\tfrac1{\sqrt5}(2,1)$. (b) $u^2 + 6v^2 = 6$: elipse. (c) semieixos $\sqrt6$ (direção $(1,-2)$) e $1$ (direção $(2,1)$).`,
    resolucao: r`**(a)**
$$A = \begin{pmatrix}5&2\\2&2\end{pmatrix},\qquad \det(A - \lambda I) = (5-\lambda)(2-\lambda) - 4 = \lambda^2 - 7\lambda + 6 = (\lambda-1)(\lambda-6).$$
- $\lambda = 1$: $\begin{pmatrix}4&2\\2&1\end{pmatrix}v = 0 \Rightarrow v = (1,-2)$.
- $\lambda = 6$: $\begin{pmatrix}-1&2\\2&-4\end{pmatrix}v = 0 \Rightarrow v = (2,1)$.

Esses vetores são ortogonais (como deve ser numa matriz simétrica). Normalizando:
$$Q = \frac{1}{\sqrt5}\begin{pmatrix}1&2\\-2&1\end{pmatrix},\qquad D = \begin{pmatrix}1&0\\0&6\end{pmatrix}.$$

**(b)** Com $X = QY$, $Y = (u,v)$: $X^TAX = Y^TDY = u^2 + 6v^2$. A equação vira
$$u^2 + 6v^2 = 6 \iff \frac{u^2}{6} + \frac{v^2}{1} = 1,$$
uma **elipse** (os dois autovalores são positivos).

**(c)** Semieixo $\sqrt6$ na direção do eixo $u$, isto é, de $(1,-2)$; semieixo $1$ na direção de $(2,1)$.`,
    rubrica: [
      { item: "a", descricao: "Monta a matriz simétrica com 2 fora da diagonal (metade do coeficiente de xy)", pontos: 2 },
      { item: "a", descricao: "Encontra os autovalores 1 e 6 e os autovetores", pontos: 2 },
      { item: "a", descricao: "Normaliza e monta Q ortogonal", pontos: 1.5 },
      { item: "b", descricao: "Faz a mudança X = QY e obtém u² + 6v² = 6", pontos: 2 },
      { item: "b", descricao: "Identifica a elipse", pontos: 1 },
      { item: "c", descricao: "Dá semieixos √6 e 1 com as direções corretas", pontos: 1.5 },
    ],
  },
];

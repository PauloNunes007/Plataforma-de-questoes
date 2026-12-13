// Álgebra Linear — lote 4 (2026-12-12): só médio/difícil. Questões em que a
// propriedade certa resolve e a conta bruta atrapalha (determinante por
// propriedades, Cayley-Hamilton, autovalores para potência, forma quadrática).
// Autorais.
//
// Conferência: cada resposta é recalculada com matrizes concretas (eliminação,
// potência por multiplicação repetida, varredura na esfera), nunca repetindo a
// propriedade usada na resolução.
//
// Rode: node listas_questoes/gerado/scripts/algebra_linear_lote4.mjs
import { q, finalizar, R, simpson, bissecao, otimizar } from "./calculo23_kit.mjs";

const AL = "Álgebra Linear";
const TS = "Sistemas Lineares, Matrizes e Determinantes";
const TE = "Espaços Vetoriais";
const TT = "Transformações Lineares";
const TO = "Operadores Lineares";
const TD = "Diagonalização de Matrizes Simétricas";
const { sqrt, sin, cos, PI } = Math;

// ---- utilitários de matriz (só para a conferência) ------------------------
const mul = (A, B) => A.map((l) => B[0].map((_, j) => l.reduce((s, a, k) => s + a * B[k][j], 0)));
const transp = (A) => A[0].map((_, j) => A.map((l) => l[j]));
const esc = (k, A) => A.map((l) => l.map((x) => k * x));
function det(A) {
  const M = A.map((l) => l.slice());
  const n = M.length;
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    if (Math.abs(M[p][c]) < 1e-14) return 0;
    if (p !== c) {
      [M[p], M[c]] = [M[c], M[p]];
      d = -d;
    }
    d *= M[c][c];
    for (let i = c + 1; i < n; i++) {
      const f = M[i][c] / M[c][c];
      for (let j = c; j < n; j++) M[i][j] -= f * M[c][j];
    }
  }
  return d;
}
function posto(A) {
  const M = A.map((l) => l.slice());
  let r = 0;
  for (let c = 0; c < M[0].length && r < M.length; c++) {
    let p = r;
    for (let i = r + 1; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    if (Math.abs(M[p][c]) < 1e-10) continue;
    [M[p], M[r]] = [M[r], M[p]];
    for (let i = 0; i < M.length; i++) {
      if (i === r) continue;
      const f = M[i][c] / M[r][c];
      for (let j = c; j < M[0].length; j++) M[i][j] -= f * M[r][j];
    }
    r++;
  }
  return r;
}
function inversa(A) {
  const n = A.length;
  const M = A.map((l, i) => [...l, ...A.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    [M[p], M[c]] = [M[c], M[p]];
    const piv = M[c][c];
    for (let j = 0; j < 2 * n; j++) M[c][j] /= piv;
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      const f = M[i][c];
      for (let j = 0; j < 2 * n; j++) M[i][j] -= f * M[c][j];
    }
  }
  return M.map((l) => l.slice(n));
}
const potencia = (A, k) => {
  let P = A.map((l, i) => l.map((_, j) => (i === j ? 1 : 0)));
  for (let i = 0; i < k; i++) P = mul(P, A);
  return P;
};
const traco = (A) => A.reduce((s, l, i) => s + l[i], 0);

// ===========================================================================
// Sistemas, matrizes e determinantes
// ===========================================================================
q(
  AL, TS, "Parâmetro que torna o sistema impossível", "medio",
  R`Para qual valor de $a$ o sistema $\begin{cases}x+y+z=1\\x+2y+3z=2\\2x+3y+az=4\end{cases}$ NÃO tem solução?`,
  R`$4$`,
  [R`$3$`, R`$5$`, R`$-4$`, R`$0$`],
  R`O determinante da matriz dos coeficientes é $1(2a-9)-1(a-6)+1(3-4)=a-4$, que zera em $a=4$. Com $a=4$, a terceira equação menos as duas primeiras dá $0x+0y+0z=4-1-2=1$: contradição, sistema impossível. Determinante zero só diz que o sistema NÃO é de solução única; quem decide entre "impossível" e "infinitas" é o lado direito.`,
  4,
  () => bissecao((a) => det([[1, 1, 1], [1, 2, 3], [2, 3, a]]), -10, 10)
);

q(
  AL, TS, "Determinante por propriedades", "medio",
  R`Seja $A$ uma matriz $3\times3$ com $\det A=3$. Quanto vale $\det\!\left(-2\,A^{2}A^{T}\right)$?`,
  R`$-216$`,
  [R`$216$`, R`$-54$`, R`$-162$`, R`$-72$`],
  R`Multiplicar uma matriz $3\times3$ por $-2$ multiplica o determinante por $(-2)^{3}=-8$, não por $-2$. Além disso $\det(A^{2})=9$ e $\det(A^{T})=\det A=3$. Total: $-8\cdot9\cdot3=-216$. Quem usa $-2$ em vez de $(-2)^{3}$ chega em $-54$.`,
  -216,
  () => {
    const A = [[1, 2, 0], [0, 1, 4], [1, 0, 1]]; // det = 9
    const k = Math.cbrt(3 / det(A));
    const B = esc(k, A); // det B = 3
    return det(esc(-2, mul(mul(B, B), transp(B))));
  },
  { tol: 1e-6 }
);

q(
  AL, TS, "Vandermonde sem expandir", "medio",
  R`Quanto vale $\det\begin{pmatrix}1&1&1\\1&2&4\\1&4&16\end{pmatrix}$?`,
  R`$6$`,
  [R`$8$`, R`$12$`, R`$4$`, R`$24$`],
  R`É uma matriz de Vandermonde nos valores $a=1$, $b=2$, $c=4$ (cada coluna tem $1$, o valor e o seu quadrado). O determinante é o produto das diferenças: $(b-a)(c-a)(c-b)=1\cdot3\cdot2=6$.`,
  6,
  () => det([[1, 1, 1], [1, 2, 4], [1, 4, 16]])
);

q(
  AL, TS, "Matriz idempotente diferente da identidade", "medio",
  R`Seja $A$ uma matriz quadrada com $A^{2}=A$ e $A\neq I$. Quanto vale $\det A$?`,
  R`$0$`,
  [R`$1$`, R`$-1$`, R`$2$`, R`$\dfrac{1}{2}$`],
  R`De $A^{2}=A$ vem $\det(A)^{2}=\det A$, logo $\det A\in\{0,1\}$. Se fosse $1$, $A$ seria inversível e, multiplicando $A^{2}=A$ por $A^{-1}$, teríamos $A=I$, o que foi excluído. Então $\det A=0$. Exemplo: a projeção $\begin{pmatrix}1&0\\0&0\end{pmatrix}$.`,
  0,
  () => {
    const u = [[1], [2], [2]];
    const P = esc(1 / 9, mul(u, transp(u))); // projeção sobre u, P² = P
    return Math.abs(det(P)) < 1e-12 ? 0 : det(P);
  }
);

// ===========================================================================
// Espaços vetoriais
// ===========================================================================
q(
  AL, TE, "Dimensão de um subespaço de polinômios", "medio",
  R`Seja $W=\{p\in P_{3}:\ p(1)=0\ \text{e}\ p'(1)=0\}$, onde $P_3$ são os polinômios de grau no máximo $3$. Qual a dimensão de $W$?`,
  R`$2$`,
  [R`$1$`, R`$3$`, R`$4$`, R`$0$`],
  R`$P_3$ tem dimensão $4$. As condições $p(1)=0$ e $p'(1)=0$ são duas equações lineares independentes nos coeficientes, então $\dim W=4-2=2$. Uma base: $(x-1)^{2}$ e $x(x-1)^{2}$, já que $p$ ter raiz dupla em $1$ é o mesmo que $(x-1)^{2}$ dividir $p$.`,
  2,
  () => 4 - posto([[1, 1, 1, 1], [0, 1, 2, 3]]) // p(1) e p'(1) em a0+a1x+a2x²+a3x³
);

q(
  AL, TE, "Valores do parâmetro que tornam LD", "dificil",
  R`Os vetores $(1,2,k)$, $(0,1,1)$ e $(k,0,1)$ são linearmente dependentes para exatamente dois valores reais de $k$. Qual é o PRODUTO desses dois valores?`,
  R`$-1$`,
  [R`$1$`, R`$2$`, R`$-2$`, R`$0$`],
  R`São LD quando o determinante da matriz que os tem como linhas é zero: $1(1-0)-2(0-k)+k(0-k)=1+2k-k^{2}$. As raízes de $k^{2}-2k-1=0$ são $1\pm\sqrt2$, e o produto delas é $-1$ (Girard: $c/a$). Não é preciso achar as raízes.`,
  -1,
  () => {
    const f = (k) => det([[1, 2, k], [0, 1, 1], [k, 0, 1]]);
    return bissecao(f, -2, 0) * bissecao(f, 1, 4);
  }
);

q(
  AL, TE, "Dimensão da interseção pela fórmula de Grassmann", "medio",
  R`Em $\mathbb{R}^{4}$, sejam $U=\operatorname{span}\{(1,0,1,0),(0,1,0,1)\}$ e $W=\operatorname{span}\{(1,1,0,0),(0,0,1,1)\}$. Qual a dimensão de $U\cap W$?`,
  R`$1$`,
  [R`$0$`, R`$2$`, R`$3$`, R`$4$`],
  R`Cada um tem dimensão $2$. Os quatro vetores juntos geram $U+W$, mas $(1,0,1,0)+(0,1,0,1)=(1,1,1,1)=(1,1,0,0)+(0,0,1,1)$, então são dependentes e $\dim(U+W)=3$. Por Grassmann, $\dim(U\cap W)=2+2-3=1$; a interseção é a reta gerada por $(1,1,1,1)$.`,
  1,
  () => 2 + 2 - posto([[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 0, 0], [0, 0, 1, 1]])
);

// ===========================================================================
// Transformações lineares
// ===========================================================================
q(
  AL, TT, "Núcleo e imagem pelo teorema do posto", "medio",
  R`Seja $T:\mathbb{R}^{3}\to\mathbb{R}^{3}$, $T(x,y,z)=(x+y,\ y+z,\ x-z)$. Qual a dimensão da imagem de $T$?`,
  R`$2$`,
  [R`$3$`, R`$1$`, R`$0$`, R`$4$`],
  R`O núcleo: $x+y=0$, $y+z=0$, $x-z=0$ dá $x=-y$, $z=-y$, e a terceira equação vira $-y+y=0$, sempre verdadeira. Então o núcleo é a reta gerada por $(1,-1,1)$, de dimensão $1$, e pelo teorema do núcleo e da imagem, $\dim\operatorname{Im}T=3-1=2$. Note que a terceira coordenada é (primeira) $-$ (segunda): a imagem é um plano.`,
  2,
  () => posto([[1, 1, 0], [0, 1, 1], [1, 0, -1]])
);

q(
  AL, TT, "Composição de rotação com reflexão", "dificil",
  R`Seja $R$ a rotação de $90^\circ$ no sentido anti-horário e $S$ a reflexão em torno da reta $y=x$, ambas em $\mathbb{R}^{2}$. A composição $R\circ S$ (primeiro $S$, depois $R$) é:`,
  R`a reflexão em torno do eixo $y$`,
  [R`a reflexão em torno do eixo $x$`, R`a rotação de $180^\circ$`, R`a reflexão em torno da reta $y=-x$`, R`a rotação de $90^\circ$ no sentido horário`],
  R`$S=\begin{pmatrix}0&1\\1&0\end{pmatrix}$ e $R=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$, então $RS=\begin{pmatrix}-1&0\\0&1\end{pmatrix}$: troca o sinal de $x$ e mantém $y$, que é a reflexão em torno do eixo $y$. Faz sentido: $\det(RS)=\det R\det S=1\cdot(-1)=-1$, então só podia ser uma reflexão, nunca uma rotação. Na ordem inversa, $SR$ é a reflexão no eixo $x$.`,
  1,
  () => {
    const M = mul([[0, -1], [1, 0]], [[0, 1], [1, 0]]);
    return M[0][0] === -1 && M[0][1] === 0 && M[1][0] === 0 && M[1][1] === 1 ? 1 : 0;
  },
  { semLatex: true }
);

// ===========================================================================
// Operadores lineares
// ===========================================================================
q(
  AL, TO, "Traço de uma potência pelos autovalores", "dificil",
  R`Seja $A=\begin{pmatrix}4&1\\2&3\end{pmatrix}$. Quanto vale o traço de $A^{10}$?`,
  R`$2^{10}+5^{10}$`,
  [R`$7^{10}$`, R`$5^{10}$`, R`$2\cdot5^{10}$`, R`$5^{10}-2^{10}$`],
  R`O polinômio característico é $\lambda^{2}-7\lambda+10=(\lambda-2)(\lambda-5)$. Os autovalores de $A^{10}$ são $2^{10}$ e $5^{10}$, e o traço é a soma dos autovalores: $2^{10}+5^{10}$. Elevar o traço ($7^{10}$) é o erro clássico: traço não é multiplicativo.`,
  2 ** 10 + 5 ** 10,
  () => traco(potencia([[4, 1], [2, 3]], 10)),
  { tol: 1e-3 }
);

q(
  AL, TO, "Autovalores a partir de traço e determinante", "dificil",
  R`Uma matriz $A$ de ordem $3$ tem traço $6$, determinante $6$ e $1$ como autovalor. Quanto vale $\det(A-4I)$?`,
  R`$-6$`,
  [R`$6$`, R`$-2$`, R`$0$`, R`$-24$`],
  R`Sejam $1,\lambda_2,\lambda_3$ os autovalores: $\lambda_2+\lambda_3=6-1=5$ e $\lambda_2\lambda_3=\tfrac61=6$, logo são $2$ e $3$. Os autovalores de $A-4I$ são $-3,-2,-1$, e o determinante é o produto: $(-3)(-2)(-1)=-6$.`,
  -6,
  () => {
    const P = [[1, 1, 0], [0, 1, 1], [1, 0, 1]];
    const A = mul(mul(P, [[1, 0, 0], [0, 2, 0], [0, 0, 3]]), inversa(P));
    return det(A.map((l, i) => l.map((x, j) => x - (i === j ? 4 : 0))));
  },
  { tol: 1e-8 }
);

q(
  AL, TO, "Cayley-Hamilton para reduzir uma potência", "dificil",
  R`Seja $A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$. Existem números $p$ e $q$ tais que $A^{3}=pA+qI$. Quanto vale $p+q$?`,
  R`$37$`,
  [R`$27$`, R`$10$`, R`$35$`, R`$47$`],
  R`Por Cayley-Hamilton, $A$ satisfaz o seu polinômio característico $\lambda^{2}-5\lambda-2$: $A^{2}=5A+2I$. Então $A^{3}=A\cdot A^{2}=5A^{2}+2A=5(5A+2I)+2A=27A+10I$. Logo $p+q=37$.`,
  37,
  () => {
    const A = [[1, 2], [3, 4]];
    const A3 = potencia(A, 3);
    const p = A3[0][1] / A[0][1];
    const q2 = A3[0][0] - p * A[0][0];
    return p + q2;
  },
  { tol: 1e-9 }
);

// ===========================================================================
// Diagonalização de matrizes simétricas
// ===========================================================================
q(
  AL, TD, "Área de uma elipse inclinada", "dificil",
  R`Qual a área da região limitada pela elipse $5x^{2}+4xy+2y^{2}=1$?`,
  R`$\dfrac{\pi}{\sqrt{6}}$`,
  [R`$\dfrac{\pi}{6}$`, R`$\pi\sqrt{6}$`, R`$\dfrac{\pi}{\sqrt{10}}$`, R`$\dfrac{\pi}{7}$`],
  R`A forma é $v^{T}Av$ com $A=\begin{pmatrix}5&2\\2&2\end{pmatrix}$, simétrica. Seus autovalores são raízes de $\lambda^{2}-7\lambda+6$: $\lambda=6$ e $\lambda=1$. Numa base ortonormal de autovetores (uma rotação, que não muda área) a elipse é $6u^{2}+w^{2}=1$, com semieixos $\tfrac{1}{\sqrt6}$ e $1$. Área: $\pi\cdot\tfrac{1}{\sqrt6}\cdot1=\tfrac{\pi}{\sqrt6}$. Atalho: área $=\dfrac{\pi}{\sqrt{\det A}}$.`,
  PI / sqrt(6),
  () => simpson((x) => {
    // 2y² + 4xy + 5x² - 1 = 0 → largura em y para cada x
    const disc = 16 * x * x - 8 * (5 * x * x - 1);
    return disc > 0 ? sqrt(disc) / 2 : 0;
  }, -1 / sqrt(3), 1 / sqrt(3), 40000),
  { tol: 1e-4 }
);

q(
  AL, TD, "Máximo de uma forma quadrática na esfera", "medio",
  R`Qual o valor MÁXIMO de $Q(x,y,z)=2x^{2}+2y^{2}+2z^{2}+2xy+2yz+2xz$ sobre a esfera $x^{2}+y^{2}+z^{2}=1$?`,
  R`$4$`,
  [R`$2$`, R`$6$`, R`$3$`, R`$1$`],
  R`$Q=v^{T}Av$ com $A=\begin{pmatrix}2&1&1\\1&2&1\\1&1&2\end{pmatrix}=I+J$, onde $J$ é a matriz só de uns. $J$ tem autovalores $3,0,0$; então $A$ tem $4,1,1$. Para $|v|=1$ o máximo de $v^{T}Av$ é o maior autovalor, $4$, atingido em $v=\tfrac{1}{\sqrt3}(1,1,1)$.`,
  4,
  () => otimizar((p, t) => {
    const v = [sin(p) * cos(t), sin(p) * sin(t), cos(p)];
    const [x, y, z] = v;
    return 2 * (x * x + y * y + z * z) + 2 * (x * y + y * z + x * z);
  }, [[0, PI], [0, 2 * PI]], "max").valor,
  { tol: 1e-4 }
);

q(
  AL, TD, "Quantos inteiros deixam a matriz positiva definida", "medio",
  R`Para quantos valores INTEIROS de $k$ a matriz $\begin{pmatrix}2&k\\k&8\end{pmatrix}$ é positiva definida?`,
  R`$7$`,
  [R`$9$`, R`$8$`, R`$3$`, R`$5$`],
  R`Pelo critério de Sylvester: o menor $2>0$ e o determinante $16-k^{2}>0$, ou seja, $|k|<4$. Os inteiros são $-3,\dots,3$: sete valores. Com $k=\pm4$ o determinante zera e a matriz é só semidefinida.`,
  7,
  () => {
    let n = 0;
    for (let k = -10; k <= 10; k++) {
      const tr = 10;
      const d = 16 - k * k;
      const l1 = (tr - sqrt(tr * tr - 4 * d)) / 2; // menor autovalor
      if (l1 > 1e-12) n++;
    }
    return n;
  }
);

finalizar("algebra_linear_lote4.json", 20261222);

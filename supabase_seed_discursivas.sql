-- GERADO por web/scripts/gerar-seed-discursivas.mjs — não edite à mão.
-- Fonte: listas_questoes/discursivas/*.mjs (83 questões).
-- Roda depois de supabase_discursivas.sql. Idempotente (upsert por chave).

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere o sistema nas incógnitas $x, y, z$:
$$\begin{cases} x + y + kz = 1\\ x + ky + z = 1\\ kx + y + z = 1\end{cases}$$
Determine para quais valores reais de $k$ o sistema é (i) possível e determinado, (ii) possível e indeterminado, (iii) impossível. No caso (i), dê a solução em função de $k$.$q$, $q$**Determinante da matriz dos coeficientes:**
$$\det\begin{pmatrix}1&1&k\\1&k&1\\k&1&1\end{pmatrix} = -(k-1)^2(k+2).$$
(Por exemplo: somando as três linhas, cada coluna soma $k+2$; fatorando e escalonando sai $(k+2)(k-1)^2$ a menos de sinal.)

**(i)** Se $k\neq1$ e $k\neq-2$, o determinante é não nulo e o sistema é SPD. Por simetria (trocar $x,y,z$ entre si permuta as equações), a solução única satisfaz $x = y = z$. Na 1ª equação: $(k+2)x = 1$, logo
$$x = y = z = \frac{1}{k+2}.$$

**(ii)** $k = 1$: as três equações viram $x + y + z = 1$. Posto 1 com 3 incógnitas: SPI (dois parâmetros livres).

**(iii)** $k = -2$: somando as três equações, o lado esquerdo vira $(1+1-2)(x+y+z) = 0$ e o direito vira $3$. Então $0 = 3$: sistema impossível.$q$, $q$(i) $k \neq 1$ e $k\neq -2$, com $x = y = z = \tfrac{1}{k+2}$; (ii) $k = 1$; (iii) $k = -2$.$q$,
       $q$[{"id":"c1","item":null,"descricao":"Calcula o determinante (k − 1)²(k + 2) a menos de sinal","pontos":3},{"id":"c2","item":null,"descricao":"Conclui SPD para k ≠ 1 e k ≠ −2","pontos":1.5},{"id":"c3","item":null,"descricao":"Encontra a solução x = y = z = 1/(k + 2)","pontos":2},{"id":"c4","item":null,"descricao":"Analisa k = 1: equações iguais, SPI","pontos":1.5},{"id":"c5","item":null,"descricao":"Analisa k = −2 mostrando a inconsistência (ex.: soma das equações dá 0 = 3)","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Discussão de sistema com parâmetro$q$,
       null, null, null, null,
       20, null, 'fca8a89683d4f194'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Sistemas Lineares, Matrizes e Determinantes$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $A$ uma matriz quadrada real tal que $A^2 - 3A + 2I = 0$.

(a) Mostre que $A$ é invertível e escreva $A^{-1}$ como combinação de $A$ e $I$.

(b) Quais são os únicos valores possíveis para os autovalores de $A$? Justifique.

(c) Sendo $A$ de ordem $3$ e $\operatorname{tr}(A) = 4$, calcule $\det A$, supondo $A$ diagonalizável.$q$, $q$**(a)** De $A^2 - 3A = -2I$ vem $A(A - 3I) = -2I$, logo
$$A\cdot\frac{3I - A}{2} = I.$$
Então $A$ é invertível (a matriz $\frac{3I - A}{2}$ também comuta com $A$, então serve dos dois lados) e $A^{-1} = \frac12(3I - A)$.

**(b)** Se $Av = \lambda v$ com $v\neq0$, então $(A^2 - 3A + 2I)v = (\lambda^2 - 3\lambda + 2)v = 0$. Como $v\neq0$, $\lambda^2 - 3\lambda + 2 = 0$, ou seja, $\lambda = 1$ ou $\lambda = 2$.

**(c)** Os autovalores (com multiplicidade) são $1$ ou $2$ e somam o traço, $4$. Com três autovalores em $\{1,2\}$ somando $4$: $1 + 1 + 2$. Logo $\det A = 1\cdot1\cdot2 = 2$.$q$, $q$(a) $A^{-1} = \tfrac12(3I - A)$  (b) $1$ ou $2$  (c) $\det A = 2$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Fatora A(A − 3I) = −2I e exibe a inversa","pontos":2.5},{"id":"c2","item":"a","descricao":"Escreve A⁻¹ = (3I − A)/2","pontos":1},{"id":"c3","item":"b","descricao":"Aplica a relação a um autovetor: (λ² − 3λ + 2)v = 0","pontos":2},{"id":"c4","item":"b","descricao":"Conclui λ ∈ {1, 2}","pontos":1},{"id":"c5","item":"c","descricao":"Usa traço = soma dos autovalores para achar 1, 1, 2","pontos":2},{"id":"c6","item":"c","descricao":"Usa det = produto dos autovalores e obtém 2","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Propriedades de matrizes (prova)$q$,
       null, null, null, null,
       15, null, 'e7a2405f03e96e0c'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Sistemas Lineares, Matrizes e Determinantes$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Em $\mathbb R^4$, sejam
$$U = \{(x,y,z,w) : x + y + z + w = 0\}\quad\text{e}\quad W = \operatorname{span}\{(1,1,0,0),\,(0,1,1,1)\}.$$

(a) Encontre uma base e a dimensão de $U$.

(b) Encontre uma base de $U\cap W$.

(c) Calcule $\dim(U + W)$. A soma $U + W$ é direta? Justifique.$q$, $q$**(a)** $U$ é o núcleo de um funcional não nulo em $\mathbb R^4$, então $\dim U = 3$. Resolvendo $x = -y - z - w$, com $y, z, w$ livres, uma base é
$$(-1,1,0,0),\; (-1,0,1,0),\; (-1,0,0,1)$$
(ou seus opostos).

**(b)** Um vetor de $W$ é $a(1,1,0,0) + b(0,1,1,1) = (a,\; a+b,\; b,\; b)$. Ele está em $U$ se
$$a + (a+b) + b + b = 2a + 3b = 0 \;\Rightarrow\; a = -\tfrac32 b.$$
Com $b = -2$: $a = 3$ e o vetor é $(3,\,1,\,-2,\,-2)$. Logo $U\cap W = \operatorname{span}\{(3,1,-2,-2)\}$, de dimensão $1$.

**(c)** $\dim W = 2$ (os geradores não são múltiplos). Pela fórmula de Grassmann:
$$\dim(U+W) = \dim U + \dim W - \dim(U\cap W) = 3 + 2 - 1 = 4.$$
Então $U + W = \mathbb R^4$. A soma **não** é direta, porque $U\cap W\neq\{0\}$.$q$, $q$(a) $\dim U = 3$, base $\{(1,-1,0,0),(1,0,-1,0),(1,0,0,-1)\}$. (b) $U\cap W = \operatorname{span}\{(3,1,-2,-2)\}$. (c) $\dim(U+W) = 4$; a soma não é direta.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Encontra uma base de U com 3 vetores LI e dim U = 3","pontos":2},{"id":"c2","item":"b","descricao":"Escreve o vetor genérico de W e impõe a equação de U","pontos":2},{"id":"c3","item":"b","descricao":"Encontra a relação 2a + 3b = 0 e um gerador da interseção","pontos":2},{"id":"c4","item":"c","descricao":"Aplica a fórmula da dimensão da soma (Grassmann) com dim W = 2","pontos":2},{"id":"c5","item":"c","descricao":"Conclui dim = 4 e que a soma não é direta por U ∩ W ≠ {0}","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Soma e interseção de subespaços$q$,
       null, null, null, null,
       20, null, '5f320d6d4c3f4d20'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Espaços Vetoriais$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $T:\mathbb R^3\to\mathbb R^3$ dada por $T(x,y,z) = (x + 2y - z,\; y + z,\; x + 3y)$.

(a) Encontre uma base para o núcleo $N(T)$ e uma base para a imagem $\operatorname{Im}(T)$.

(b) Verifique o Teorema do Núcleo e da Imagem.

(c) $T$ é injetora? Sobrejetora? O vetor $(1, 1, 3)$ pertence à imagem? Justifique.$q$, $q$**(a) Núcleo:** $T(x,y,z) = 0$ dá
$$x + 2y - z = 0,\quad y + z = 0,\quad x + 3y = 0.$$
Da 2ª, $z = -y$; da 3ª, $x = -3y$. Na 1ª: $-3y + 2y + y = 0$, sempre verdadeira. Então $N(T) = \{(-3y, y, -y)\} = \operatorname{span}\{(3,-1,1)\}$, de dimensão $1$.

**Imagem:** é gerada pelas colunas $T(e_1) = (1,0,1)$, $T(e_2) = (2,1,3)$, $T(e_3) = (-1,1,0)$. Como $T(e_3) = T(e_2) - 3T(e_1)$, uma base é $\{(1,0,1),(2,1,3)\}$. O vetor normal ao plano gerado é $(1,0,1)\times(2,1,3) = (-1,-1,1)$, então $\operatorname{Im}(T)$ é o plano $x + y - z = 0$.

**(b)** $\dim N(T) + \dim\operatorname{Im}(T) = 1 + 2 = 3 = \dim\mathbb R^3$. ✓

**(c)** Não é injetora ($N(T)\neq\{0\}$) e não é sobrejetora ($\dim\operatorname{Im} = 2 < 3$). Para $(1,1,3)$: $1 + 1 - 3 = -1\neq0$, então ele **não** está na imagem.$q$, $q$(a) $N(T) = \operatorname{span}\{(3,-1,1)\}$; $\operatorname{Im}(T) = \operatorname{span}\{(1,0,1),(2,1,3)\}$, ou seja, o plano $x + y - z = 0$. (b) $1 + 2 = 3$. (c) Nem injetora nem sobrejetora; $(1,1,3)$ não está na imagem.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Resolve T(v) = 0 e obtém o núcleo gerado por (3, −1, 1)","pontos":2.5},{"id":"c2","item":"a","descricao":"Identifica uma base da imagem (2 vetores LI entre as colunas)","pontos":2.5},{"id":"c3","item":"b","descricao":"Verifica 1 + 2 = 3","pontos":1},{"id":"c4","item":"c","descricao":"Conclui que T não é injetora nem sobrejetora, com justificativa","pontos":2},{"id":"c5","item":"c","descricao":"Decide corretamente que (1, 1, 3) não pertence à imagem, com justificativa","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Núcleo, imagem e teorema do posto$q$,
       null, null, null, null,
       20, null, '0e4a65b63b614f46'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Transformações Lineares$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $A = \begin{pmatrix} 4 & -2\\ 1 & 1\end{pmatrix}$.

(a) Encontre os autovalores e autovetores de $A$.

(b) Encontre $P$ invertível e $D$ diagonal com $A = PDP^{-1}$.

(c) Calcule $A^{n}$ para $n\in\mathbb N$ (expressão explícita para cada entrada).$q$, $q$**(a)** $\det(A - \lambda I) = (4-\lambda)(1-\lambda) + 2 = \lambda^2 - 5\lambda + 6 = (\lambda-2)(\lambda-3)$.
- $\lambda = 2$: $(A - 2I)v = 0 \Rightarrow \begin{pmatrix}2&-2\\1&-1\end{pmatrix}v = 0 \Rightarrow v = (1,1)$.
- $\lambda = 3$: $\begin{pmatrix}1&-2\\1&-2\end{pmatrix}v = 0 \Rightarrow v = (2,1)$.

**(b)** Com os autovetores como colunas:
$$P = \begin{pmatrix}1&2\\1&1\end{pmatrix},\quad D = \begin{pmatrix}2&0\\0&3\end{pmatrix},\quad P^{-1} = \frac{1}{-1}\begin{pmatrix}1&-2\\-1&1\end{pmatrix} = \begin{pmatrix}-1&2\\1&-1\end{pmatrix}.$$

**(c)** $A^n = PD^nP^{-1}$:
$$PD^n = \begin{pmatrix}2^n & 2\cdot3^n\\ 2^n & 3^n\end{pmatrix},\qquad A^n = \begin{pmatrix}2^n & 2\cdot3^n\\ 2^n & 3^n\end{pmatrix}\begin{pmatrix}-1&2\\1&-1\end{pmatrix} = \begin{pmatrix} 2\cdot3^n - 2^n & 2^{n+1} - 2\cdot3^n\\ 3^n - 2^n & 2^{n+1} - 3^n\end{pmatrix}.$$
(Confere em $n = 1$: $\begin{pmatrix}4&-2\\1&1\end{pmatrix}$ ✓.)$q$, $q$(a) $\lambda = 2$, $v = (1,1)$; $\lambda = 3$, $v = (2,1)$. (c) $A^n = \begin{pmatrix} 2\cdot3^n - 2^n & 2^{n+1} - 2\cdot3^n\\ 3^n - 2^n & 2^{n+1} - 3^n\end{pmatrix}$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Polinômio característico e autovalores 2 e 3","pontos":2},{"id":"c2","item":"a","descricao":"Autovetores (1, 1) e (2, 1) (ou múltiplos)","pontos":2},{"id":"c3","item":"b","descricao":"Monta P e D coerentes e calcula P⁻¹ corretamente","pontos":2},{"id":"c4","item":"c","descricao":"Usa Aⁿ = P Dⁿ P⁻¹","pontos":1.5},{"id":"c5","item":"c","descricao":"Efetua o produto e chega à expressão correta de Aⁿ","pontos":2.5}]$q$::jsonb, $q$dificil$q$, $q$Diagonalização e potências$q$,
       null, null, null, null,
       20, null, 'cc956a5e4faa43a4'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Operadores Lineares$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $T:\mathbb R^2\to\mathbb R^2$ a **reflexão** em relação à reta $y = 2x$.

(a) Sem fazer contas pesadas, escreva a matriz de $T$ na base $\beta = \{(1,2),\,(-2,1)\}$ e explique o porquê.

(b) Obtenha a matriz de $T$ na base canônica.

(c) Calcule $T(3, 1)$.$q$, $q$**(a)** O vetor $(1,2)$ está sobre a reta, então $T(1,2) = (1,2)$. O vetor $(-2,1)$ é perpendicular à reta, então $T(-2,1) = -(-2,1)$. Logo
$$[T]_\beta = \begin{pmatrix}1&0\\0&-1\end{pmatrix}.$$

**(b)** Com $P = \begin{pmatrix}1&-2\\2&1\end{pmatrix}$ (vetores de $\beta$ nas colunas), $\det P = 5$ e $P^{-1} = \frac15\begin{pmatrix}1&2\\-2&1\end{pmatrix}$:
$$[T] = P\,[T]_\beta\,P^{-1} = \begin{pmatrix}1&2\\2&-1\end{pmatrix}\cdot\frac15\begin{pmatrix}1&2\\-2&1\end{pmatrix} = \frac15\begin{pmatrix}-3&4\\4&3\end{pmatrix}.$$

**(c)** $T(3,1) = \frac15(-9 + 4,\; 12 + 3) = (-1,\; 3)$.
(Confere: o ponto médio $(1, 2)$ está na reta e $(3,1) - (-1,3) = (4,-2)$ é perpendicular a ela.)$q$, $q$(a) $[T]_\beta = \operatorname{diag}(1,-1)$. (b) $\tfrac15\begin{pmatrix}-3&4\\4&3\end{pmatrix}$. (c) $(-1, 3)$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Reconhece (1,2) fixo e (−2,1) invertido pela reflexão","pontos":2},{"id":"c2","item":"a","descricao":"Escreve [T]β = diag(1, −1)","pontos":1},{"id":"c3","item":"b","descricao":"Monta P e P⁻¹ corretamente","pontos":2},{"id":"c4","item":"b","descricao":"Efetua P[T]βP⁻¹ e obtém (1/5)[[−3, 4], [4, 3]]","pontos":3},{"id":"c5","item":"c","descricao":"Calcula T(3,1) = (−1, 3)","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Matriz de operador em outra base$q$,
       null, null, null, null,
       15, null, 'fca55d304c19ed4c'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Operadores Lineares$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere a cônica
$$5x^2 + 4xy + 2y^2 = 6.$$

(a) Escreva a forma quadrática como $X^TAX$ com $A$ simétrica e diagonalize $A$ ortogonalmente, isto é, encontre $Q$ ortogonal e $D$ diagonal com $A = QDQ^T$.

(b) Use uma mudança de variáveis para eliminar o termo $xy$ e identifique a cônica.

(c) Dê o comprimento dos semieixos e as direções dos eixos principais.$q$, $q$**(a)**
$$A = \begin{pmatrix}5&2\\2&2\end{pmatrix},\qquad \det(A - \lambda I) = (5-\lambda)(2-\lambda) - 4 = \lambda^2 - 7\lambda + 6 = (\lambda-1)(\lambda-6).$$
- $\lambda = 1$: $\begin{pmatrix}4&2\\2&1\end{pmatrix}v = 0 \Rightarrow v = (1,-2)$.
- $\lambda = 6$: $\begin{pmatrix}-1&2\\2&-4\end{pmatrix}v = 0 \Rightarrow v = (2,1)$.

Esses vetores são ortogonais (como deve ser numa matriz simétrica). Normalizando:
$$Q = \frac{1}{\sqrt5}\begin{pmatrix}1&2\\-2&1\end{pmatrix},\qquad D = \begin{pmatrix}1&0\\0&6\end{pmatrix}.$$

**(b)** Com $X = QY$, $Y = (u,v)$: $X^TAX = Y^TDY = u^2 + 6v^2$. A equação vira
$$u^2 + 6v^2 = 6 \iff \frac{u^2}{6} + \frac{v^2}{1} = 1,$$
uma **elipse** (os dois autovalores são positivos).

**(c)** Semieixo $\sqrt6$ na direção do eixo $u$, isto é, de $(1,-2)$; semieixo $1$ na direção de $(2,1)$.$q$, $q$(a) autovalores $1$ e $6$, autovetores unitários $\tfrac1{\sqrt5}(1,-2)$ e $\tfrac1{\sqrt5}(2,1)$. (b) $u^2 + 6v^2 = 6$: elipse. (c) semieixos $\sqrt6$ (direção $(1,-2)$) e $1$ (direção $(2,1)$).$q$,
       $q$[{"id":"c1","item":"a","descricao":"Monta a matriz simétrica com 2 fora da diagonal (metade do coeficiente de xy)","pontos":2},{"id":"c2","item":"a","descricao":"Encontra os autovalores 1 e 6 e os autovetores","pontos":2},{"id":"c3","item":"a","descricao":"Normaliza e monta Q ortogonal","pontos":1.5},{"id":"c4","item":"b","descricao":"Faz a mudança X = QY e obtém u² + 6v² = 6","pontos":2},{"id":"c5","item":"b","descricao":"Identifica a elipse","pontos":1},{"id":"c6","item":"c","descricao":"Dá semieixos √6 e 1 com as direções corretas","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$Diagonalização ortogonal e cônicas$q$,
       null, null, null, null,
       25, null, '8497fde118c3c095'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Diagonalização de Matrizes Simétricas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Calcule os limites abaixo, justificando cada passagem.

(a) $$\lim_{x \to 2} \frac{x^3 - 8}{x^2 - 4}$$

(b) $$\lim_{x \to 0} \frac{\sqrt{1+x} - 1}{x}$$$q$, $q$**(a)** Substituindo $x = 2$ obtemos $\frac{0}{0}$, uma indeterminação. Fatorando numerador (diferença de cubos) e denominador (diferença de quadrados):
$$\frac{x^3-8}{x^2-4} = \frac{(x-2)(x^2+2x+4)}{(x-2)(x+2)} = \frac{x^2+2x+4}{x+2}, \quad x \neq 2.$$
Como as funções coincidem perto de $2$, o limite é
$$\lim_{x\to 2}\frac{x^2+2x+4}{x+2} = \frac{4+4+4}{4} = 3.$$

**(b)** Também dá $\frac{0}{0}$. Multiplicando pelo conjugado:
$$\frac{\sqrt{1+x}-1}{x}\cdot\frac{\sqrt{1+x}+1}{\sqrt{1+x}+1} = \frac{(1+x)-1}{x\left(\sqrt{1+x}+1\right)} = \frac{1}{\sqrt{1+x}+1}, \quad x\neq 0.$$
Logo o limite vale $\frac{1}{\sqrt{1}+1} = \frac{1}{2}$.$q$, $q$(a) $3$   (b) $\tfrac{1}{2}$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Reconhece a indeterminação 0/0 e decide simplificar","pontos":1},{"id":"c2","item":"a","descricao":"Fatora corretamente x³−8 e x²−4 e cancela o fator (x−2)","pontos":2},{"id":"c3","item":"a","descricao":"Calcula o limite da expressão simplificada e obtém 3","pontos":2},{"id":"c4","item":"b","descricao":"Multiplica e divide pelo conjugado √(1+x)+1","pontos":2},{"id":"c5","item":"b","descricao":"Simplifica o numerador para x e cancela com o denominador","pontos":1.5},{"id":"c6","item":"b","descricao":"Obtém o valor 1/2","pontos":1.5}]$q$::jsonb, $q$facil$q$, $q$Indeterminação 0/0$q$,
       null, null, null, null,
       10, null, '0602da503cdf367a'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Limites$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$(a) Determine o valor de $k$ para que a função
$$f(x) = \begin{cases} \dfrac{\operatorname{sen}(3x)}{x}, & x \neq 0 \\[4pt] k, & x = 0 \end{cases}$$
seja contínua em $x = 0$.

(b) Use o Teorema do Valor Intermediário para mostrar que a equação $x^3 + x - 1 = 0$ possui pelo menos uma raiz no intervalo $(0, 1)$.$q$, $q$**(a)** $f$ é contínua em $0$ se, e somente se, $\lim_{x\to 0} f(x) = f(0) = k$. Usando o limite fundamental $\lim_{u\to 0}\frac{\operatorname{sen} u}{u} = 1$ com $u = 3x$:
$$\lim_{x\to 0}\frac{\operatorname{sen}(3x)}{x} = \lim_{x\to 0} 3\cdot\frac{\operatorname{sen}(3x)}{3x} = 3\cdot 1 = 3.$$
Portanto $k = 3$.

**(b)** Seja $g(x) = x^3 + x - 1$. Por ser polinomial, $g$ é contínua em $[0,1]$. Temos
$$g(0) = -1 < 0 \qquad\text{e}\qquad g(1) = 1 + 1 - 1 = 1 > 0.$$
Como $0$ está entre $g(0)$ e $g(1)$, o Teorema do Valor Intermediário garante que existe $c \in (0,1)$ com $g(c) = 0$, isto é, uma raiz da equação.$q$, $q$(a) $k = 3$   (b) $g(0) = -1 < 0$ e $g(1) = 1 > 0$, com $g$ contínua ⇒ existe raiz em $(0,1)$.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escreve a condição de continuidade: limite em 0 igual a f(0)","pontos":2},{"id":"c2","item":"a","descricao":"Calcula o limite usando o limite fundamental sen(u)/u → 1","pontos":2},{"id":"c3","item":"a","descricao":"Conclui k = 3","pontos":1},{"id":"c4","item":"b","descricao":"Afirma que g é contínua em [0,1] (hipótese do TVI)","pontos":2},{"id":"c5","item":"b","descricao":"Calcula g(0) = −1 e g(1) = 1 (sinais opostos)","pontos":2},{"id":"c6","item":"b","descricao":"Conclui pelo TVI a existência de raiz em (0,1)","pontos":1}]$q$::jsonb, $q$medio$q$, $q$Teorema do Valor Intermediário$q$,
       null, null, null, null,
       12, null, '8600875ddcf44a1e'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Continuidade$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $f(x) = \dfrac{1}{x}$.

(a) Usando a **definição** de derivada, calcule $f'(x)$ para $x \neq 0$.

(b) Determine a equação da reta tangente ao gráfico de $f$ no ponto de abscissa $x = 2$.$q$, $q$**(a)** Pela definição,
$$f'(x) = \lim_{h\to 0}\frac{f(x+h)-f(x)}{h} = \lim_{h\to 0}\frac{\frac{1}{x+h}-\frac{1}{x}}{h}.$$
Somando as frações do numerador: $\frac{1}{x+h}-\frac{1}{x} = \frac{x-(x+h)}{x(x+h)} = \frac{-h}{x(x+h)}$. Logo
$$f'(x) = \lim_{h\to 0}\frac{-h}{h\,x(x+h)} = \lim_{h\to 0}\frac{-1}{x(x+h)} = -\frac{1}{x^2}.$$

**(b)** O ponto é $\left(2, f(2)\right) = \left(2, \tfrac12\right)$ e a inclinação é $f'(2) = -\tfrac14$. Assim
$$y - \tfrac12 = -\tfrac14(x-2) \;\Longrightarrow\; y = -\frac{x}{4} + 1.$$$q$, $q$(a) $f'(x) = -\dfrac{1}{x^2}$   (b) $y = -\dfrac{x}{4} + 1$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escreve o quociente de Newton com f(x+h) = 1/(x+h)","pontos":2},{"id":"c2","item":"a","descricao":"Soma as frações corretamente, chegando a −h/(x(x+h))","pontos":2},{"id":"c3","item":"a","descricao":"Cancela h e passa o limite corretamente","pontos":2},{"id":"c4","item":"a","descricao":"Obtém f'(x) = −1/x²","pontos":1},{"id":"c5","item":"b","descricao":"Identifica o ponto (2, 1/2) e a inclinação f'(2) = −1/4","pontos":1.5},{"id":"c6","item":"b","descricao":"Escreve a equação da reta tangente y = −x/4 + 1","pontos":1.5}]$q$::jsonb, $q$facil$q$, $q$Derivada pela definição e reta tangente$q$,
       null, null, null, null,
       12, null, '2b3bbd5e2405bde8'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$A Derivada$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$(a) Calcule a derivada de $y = e^{x^2}\operatorname{sen}(3x)$.

(b) A curva $x^2 y + y^3 = 10$ passa pelo ponto $(1, 2)$. Usando derivação implícita, calcule $\dfrac{dy}{dx}$ nesse ponto.$q$, $q$**(a)** Regra do produto, com a regra da cadeia em cada fator: $\left(e^{x^2}\right)' = 2x\,e^{x^2}$ e $\left(\operatorname{sen} 3x\right)' = 3\cos 3x$. Logo
$$y' = 2x\,e^{x^2}\operatorname{sen}(3x) + 3\,e^{x^2}\cos(3x) = e^{x^2}\left(2x\operatorname{sen}3x + 3\cos 3x\right).$$

**(b)** Derivando os dois lados em relação a $x$ (com $y = y(x)$), usando a regra do produto em $x^2y$ e a da cadeia em $y^3$:
$$2xy + x^2\,y' + 3y^2\,y' = 0 \;\Longrightarrow\; y' = \frac{-2xy}{x^2 + 3y^2}.$$
No ponto $(1,2)$: $y' = \dfrac{-2\cdot 1\cdot 2}{1 + 3\cdot 4} = -\dfrac{4}{13}$.$q$, $q$(a) $y' = 2x\,e^{x^2}\operatorname{sen}(3x) + 3e^{x^2}\cos(3x)$   (b) $\dfrac{dy}{dx}\Big|_{(1,2)} = -\dfrac{4}{13}$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Aplica a regra do produto","pontos":2},{"id":"c2","item":"a","descricao":"Deriva e^{x²} pela regra da cadeia (2x·e^{x²})","pontos":1.5},{"id":"c3","item":"a","descricao":"Deriva sen(3x) pela regra da cadeia (3cos 3x)","pontos":1.5},{"id":"c4","item":"b","descricao":"Deriva implicitamente, com produto em x²y e cadeia em y³","pontos":2},{"id":"c5","item":"b","descricao":"Isola y' = −2xy/(x² + 3y²)","pontos":1.5},{"id":"c6","item":"b","descricao":"Substitui o ponto e obtém −4/13","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Regra da cadeia e derivação implícita$q$,
       null, null, null, null,
       15, null, '808500f05c341060'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Cálculo das Derivadas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma caixa **sem tampa**, de base quadrada, deve ter volume de $32\ \text{m}^3$. Determine as dimensões da caixa que **minimizam** a quantidade de material usado (a área total das faces), justificando que se trata de um mínimo.$q$, $q$Sejam $x$ o lado da base e $h$ a altura ($x, h > 0$). A área sem tampa é
$$A = x^2 + 4xh.$$
Da restrição de volume, $x^2 h = 32 \Rightarrow h = \dfrac{32}{x^2}$. Substituindo:
$$A(x) = x^2 + \frac{128}{x}, \qquad x > 0.$$
Derivando: $A'(x) = 2x - \dfrac{128}{x^2}$. Fazendo $A'(x) = 0$: $2x^3 = 128 \Rightarrow x^3 = 64 \Rightarrow x = 4$.

Justificativa: $A''(x) = 2 + \dfrac{256}{x^3} > 0$ para todo $x > 0$, então $x = 4$ é mínimo (e, sendo o único ponto crítico no domínio, é mínimo global).

Logo $x = 4\ \text{m}$ e $h = \dfrac{32}{16} = 2\ \text{m}$, com área $A(4) = 16 + 32 = 48\ \text{m}^2$.$q$, $q$Base $4\ \text{m} \times 4\ \text{m}$ e altura $2\ \text{m}$ (área mínima $48\ \text{m}^2$).$q$,
       $q$[{"id":"c1","item":null,"descricao":"Modela a área sem tampa A = x² + 4xh","pontos":2},{"id":"c2","item":null,"descricao":"Usa o volume para eliminar h e escreve A(x) = x² + 128/x","pontos":2},{"id":"c3","item":null,"descricao":"Deriva A(x) corretamente","pontos":1.5},{"id":"c4","item":null,"descricao":"Encontra o ponto crítico x = 4","pontos":1.5},{"id":"c5","item":null,"descricao":"Justifica que é mínimo (2ª derivada ou estudo de sinal)","pontos":1.5},{"id":"c6","item":null,"descricao":"Conclui as dimensões 4 × 4 × 2 m","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Otimização$q$,
       null, null, null, null,
       15, null, '5a80c2526c75acd2'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Derivada$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma escada de $5\ \text{m}$ está apoiada numa parede vertical. A base da escada escorrega, afastando-se da parede a $1\ \text{m/s}$. Com que velocidade o topo da escada desce no instante em que a base está a $3\ \text{m}$ da parede?$q$, $q$Sejam $x(t)$ a distância da base à parede e $y(t)$ a altura do topo. Pelo Teorema de Pitágoras,
$$x^2 + y^2 = 25.$$
Derivando em relação a $t$:
$$2x\frac{dx}{dt} + 2y\frac{dy}{dt} = 0 \;\Longrightarrow\; \frac{dy}{dt} = -\frac{x}{y}\frac{dx}{dt}.$$
Quando $x = 3$: $y = \sqrt{25 - 9} = 4$. Com $\frac{dx}{dt} = 1$:
$$\frac{dy}{dt} = -\frac{3}{4}\cdot 1 = -\frac34\ \text{m/s}.$$
O sinal negativo indica que a altura diminui: o topo desce a $0{,}75\ \text{m/s}$.$q$, $q$O topo desce a $\tfrac{3}{4}\ \text{m/s}$ (isto é, $\tfrac{dy}{dt} = -\tfrac34\ \text{m/s}$).$q$,
       $q$[{"id":"c1","item":null,"descricao":"Relaciona as variáveis por Pitágoras: x² + y² = 25","pontos":2},{"id":"c2","item":null,"descricao":"Deriva implicitamente em relação ao tempo","pontos":2.5},{"id":"c3","item":null,"descricao":"Calcula y = 4 no instante pedido","pontos":1.5},{"id":"c4","item":null,"descricao":"Substitui os valores e resolve para dy/dt","pontos":2},{"id":"c5","item":null,"descricao":"Interpreta o sinal: o topo desce a 3/4 m/s","pontos":2}]$q$::jsonb, $q$facil$q$, $q$Taxas relacionadas$q$,
       null, null, null, null,
       10, null, '800d9e108f2b904f'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Derivada$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere $f(x) = x\,e^{-x}$.

(a) Determine os intervalos de crescimento e decrescimento de $f$ e seus extremos locais.

(b) Estude a concavidade e encontre os pontos de inflexão.

(c) Calcule $\displaystyle\lim_{x\to+\infty} f(x)$ e $\displaystyle\lim_{x\to-\infty} f(x)$, indicando eventuais assíntotas horizontais.$q$, $q$**(a)** $f'(x) = e^{-x} - x e^{-x} = e^{-x}(1-x)$. Como $e^{-x} > 0$, o sinal de $f'$ é o de $1 - x$: $f' > 0$ para $x < 1$ e $f' < 0$ para $x > 1$. Logo $f$ cresce em $(-\infty, 1)$, decresce em $(1, +\infty)$ e tem **máximo local** em $x = 1$, com $f(1) = 1/e$.

**(b)** $f''(x) = -e^{-x}(1-x) - e^{-x} = e^{-x}(x - 2)$. Então $f'' < 0$ em $(-\infty, 2)$ (côncava para baixo) e $f'' > 0$ em $(2, +\infty)$ (côncava para cima). Há **inflexão** em $\left(2, \tfrac{2}{e^2}\right)$.

**(c)** Quando $x\to+\infty$, $f(x) = \frac{x}{e^x}$ é da forma $\frac{\infty}{\infty}$. Por L'Hospital:
$$\lim_{x\to+\infty}\frac{x}{e^x} = \lim_{x\to+\infty}\frac{1}{e^x} = 0,$$
logo $y = 0$ é assíntota horizontal à direita. Quando $x\to-\infty$, $x\to-\infty$ e $e^{-x}\to+\infty$, então $f(x)\to-\infty$ (não há assíntota horizontal à esquerda).$q$, $q$(a) Cresce em $(-\infty, 1)$, decresce em $(1, +\infty)$; máximo local em $(1, 1/e)$. (b) Côncava para baixo em $(-\infty, 2)$, para cima em $(2,+\infty)$; inflexão em $(2, 2/e^2)$. (c) $0$ e $-\infty$; assíntota $y = 0$ quando $x\to+\infty$.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula f'(x) = e^{−x}(1 − x)","pontos":1.5},{"id":"c2","item":"a","descricao":"Estuda o sinal de f' e conclui máximo local em (1, 1/e)","pontos":2},{"id":"c3","item":"b","descricao":"Calcula f''(x) = e^{−x}(x − 2)","pontos":1.5},{"id":"c4","item":"b","descricao":"Estuda a concavidade e acha a inflexão em (2, 2/e²)","pontos":2},{"id":"c5","item":"c","descricao":"Resolve o limite em +∞ por L'Hospital (ou argumento equivalente)","pontos":2},{"id":"c6","item":"c","descricao":"Calcula o limite em −∞ e identifica a assíntota y = 0","pontos":1}]$q$::jsonb, $q$dificil$q$, $q$Esboço de gráfico e L'Hospital$q$,
       null, null, null, null,
       20, null, '630e8bec2d743553'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Derivada$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$(a) Calcule $\displaystyle\int x\cos(x^2)\,dx$.

(b) Seja $F(x) = \displaystyle\int_0^{x^2} e^{-t^2}\,dt$. Calcule $F'(x)$.

(c) Calcule $\displaystyle\int_0^{\pi/2} \operatorname{sen}x\,\cos^2 x\,dx$.$q$, $q$**(a)** Com $u = x^2$, $du = 2x\,dx$:
$$\int x\cos(x^2)\,dx = \frac12\int\cos u\,du = \frac12\operatorname{sen}(x^2) + C.$$

**(b)** Pelo Teorema Fundamental do Cálculo, se $G(u) = \int_0^u e^{-t^2}dt$ então $G'(u) = e^{-u^2}$. Como $F(x) = G(x^2)$, pela regra da cadeia:
$$F'(x) = e^{-(x^2)^2}\cdot 2x = 2x\,e^{-x^4}.$$

**(c)** Com $u = \cos x$, $du = -\operatorname{sen}x\,dx$; os limites passam a $u(0) = 1$ e $u(\pi/2) = 0$:
$$\int_0^{\pi/2}\operatorname{sen}x\cos^2x\,dx = -\int_1^0 u^2\,du = \int_0^1 u^2\,du = \frac13.$$$q$, $q$(a) $\tfrac12\operatorname{sen}(x^2) + C$   (b) $F'(x) = 2x\,e^{-x^4}$   (c) $\tfrac13$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escolhe a substituição u = x² com du = 2x dx","pontos":1.5},{"id":"c2","item":"a","descricao":"Obtém ½ sen(x²) + C (com a constante)","pontos":1.5},{"id":"c3","item":"b","descricao":"Aplica o TFC junto com a regra da cadeia (fator 2x)","pontos":2},{"id":"c4","item":"b","descricao":"Obtém F'(x) = 2x·e^{−x⁴}","pontos":1},{"id":"c5","item":"c","descricao":"Faz u = cos x e troca os limites de integração corretamente","pontos":2},{"id":"c6","item":"c","descricao":"Obtém o valor 1/3","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Substituição e Teorema Fundamental do Cálculo$q$,
       null, null, null, null,
       15, null, 'd80c4caca824aaf2'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Integral Indefinida$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $R$ a região limitada pelas curvas $y = x^2$ e $y = 2x$.

(a) Calcule a área de $R$.

(b) Calcule o volume do sólido obtido pela rotação de $R$ em torno do eixo $x$.$q$, $q$As curvas se cruzam quando $x^2 = 2x$, isto é, em $x = 0$ e $x = 2$. Em $[0,2]$ temos $2x \ge x^2$ (por exemplo, em $x = 1$: $2 > 1$).

**(a)**
$$A = \int_0^2 \left(2x - x^2\right)dx = \left[x^2 - \frac{x^3}{3}\right]_0^2 = 4 - \frac83 = \frac43.$$

**(b)** Pelo método das arruelas, raio externo $R(x) = 2x$ e interno $r(x) = x^2$:
$$V = \pi\int_0^2\left[(2x)^2 - (x^2)^2\right]dx = \pi\int_0^2\left(4x^2 - x^4\right)dx = \pi\left[\frac{4x^3}{3} - \frac{x^5}{5}\right]_0^2 = \pi\left(\frac{32}{3} - \frac{32}{5}\right) = \frac{64\pi}{15}.$$$q$, $q$(a) $\tfrac43$   (b) $\tfrac{64\pi}{15}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Encontra as interseções x = 0 e x = 2","pontos":1.5},{"id":"c2","item":"a","descricao":"Identifica qual curva está por cima (2x ≥ x²)","pontos":1},{"id":"c3","item":"a","descricao":"Monta a integral da área ∫₀² (2x − x²) dx","pontos":1.5},{"id":"c4","item":"a","descricao":"Obtém a área 4/3","pontos":1.5},{"id":"c5","item":"b","descricao":"Usa arruelas com raios externo 2x e interno x²","pontos":2},{"id":"c6","item":"b","descricao":"Monta a integral π∫₀² (4x² − x⁴) dx","pontos":1},{"id":"c7","item":"b","descricao":"Obtém o volume 64π/15","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Área entre curvas e volume de revolução$q$,
       null, null, null, null,
       18, null, '6ac4c73e7d64289b'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Integral Definida$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Calcule as integrais:

(a) $\displaystyle\int x\,e^{2x}\,dx$

(b) $\displaystyle\int \frac{dx}{x^2 - x - 2}$$q$, $q$**(a)** Por partes, com $u = x$ e $dv = e^{2x}dx$, temos $du = dx$ e $v = \tfrac12 e^{2x}$:
$$\int x e^{2x}dx = \frac{x}{2}e^{2x} - \int\frac12 e^{2x}dx = \frac{x}{2}e^{2x} - \frac14 e^{2x} + C.$$

**(b)** Fatorando, $x^2 - x - 2 = (x-2)(x+1)$. Procuramos $A, B$ com
$$\frac{1}{(x-2)(x+1)} = \frac{A}{x-2} + \frac{B}{x+1} \;\Longrightarrow\; 1 = A(x+1) + B(x-2).$$
Em $x = 2$: $1 = 3A \Rightarrow A = \tfrac13$. Em $x = -1$: $1 = -3B \Rightarrow B = -\tfrac13$. Logo
$$\int\frac{dx}{x^2-x-2} = \frac13\ln|x-2| - \frac13\ln|x+1| + C = \frac13\ln\left|\frac{x-2}{x+1}\right| + C.$$$q$, $q$(a) $\dfrac{x}{2}e^{2x} - \dfrac{1}{4}e^{2x} + C$   (b) $\dfrac13\ln\left|\dfrac{x-2}{x+1}\right| + C$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escolhe u = x e dv = e^{2x} dx (com v = ½e^{2x})","pontos":1.5},{"id":"c2","item":"a","descricao":"Aplica a fórmula de integração por partes","pontos":2},{"id":"c3","item":"a","descricao":"Obtém (x/2)e^{2x} − (1/4)e^{2x} + C","pontos":1.5},{"id":"c4","item":"b","descricao":"Fatora o denominador como (x − 2)(x + 1)","pontos":1},{"id":"c5","item":"b","descricao":"Determina A = 1/3 e B = −1/3","pontos":2},{"id":"c6","item":"b","descricao":"Integra em logaritmos e chega à resposta","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Integração por partes e frações parciais$q$,
       null, null, null, null,
       15, null, 'db305d8fe327d96e'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Técnicas de Integração$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Decida se cada integral imprópria converge ou diverge. Se convergir, calcule seu valor.

(a) $\displaystyle\int_1^{+\infty}\frac{dx}{x^2}$   (b) $\displaystyle\int_0^{1}\frac{dx}{\sqrt{x}}$   (c) $\displaystyle\int_1^{+\infty}\frac{dx}{x}$$q$, $q$**(a)**
$$\int_1^{+\infty}\frac{dx}{x^2} = \lim_{b\to+\infty}\left[-\frac1x\right]_1^b = \lim_{b\to+\infty}\left(1 - \frac1b\right) = 1.$$
Converge e vale $1$.

**(b)** O integrando não é limitado perto de $0$:
$$\int_0^1\frac{dx}{\sqrt x} = \lim_{a\to 0^+}\left[2\sqrt x\right]_a^1 = \lim_{a\to0^+}\left(2 - 2\sqrt a\right) = 2.$$
Converge e vale $2$.

**(c)**
$$\int_1^{+\infty}\frac{dx}{x} = \lim_{b\to+\infty}\left[\ln x\right]_1^b = \lim_{b\to+\infty}\ln b = +\infty.$$
Diverge.$q$, $q$(a) converge, vale $1$   (b) converge, vale $2$   (c) diverge$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escreve a integral como limite com b → +∞","pontos":2},{"id":"c2","item":"a","descricao":"Obtém o valor 1","pontos":1.5},{"id":"c3","item":"b","descricao":"Escreve como limite lateral a → 0⁺","pontos":2},{"id":"c4","item":"b","descricao":"Obtém o valor 2","pontos":1.5},{"id":"c5","item":"c","descricao":"Calcula o limite de ln b quando b → +∞","pontos":2},{"id":"c6","item":"c","descricao":"Conclui que a integral diverge","pontos":1}]$q$::jsonb, $q$facil$q$, $q$Convergência$q$,
       null, null, null, null,
       12, null, '6c7551fc87a411f9'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Integral Imprópria$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Resolva o problema de valor inicial
$$y' + 2y = e^{-x}, \qquad y(0) = 3.$$$q$, $q$É uma EDO linear de 1ª ordem, $y' + p(x)y = q(x)$, com $p(x) = 2$. O fator integrante é
$$\mu(x) = e^{\int 2\,dx} = e^{2x}.$$
Multiplicando a equação por $e^{2x}$:
$$e^{2x}y' + 2e^{2x}y = e^{x} \;\Longleftrightarrow\; \left(e^{2x}y\right)' = e^{x}.$$
Integrando: $e^{2x}y = e^{x} + C$, logo a solução geral é
$$y(x) = e^{-x} + Ce^{-2x}.$$
Com $y(0) = 3$: $1 + C = 3 \Rightarrow C = 2$. Portanto $y(x) = e^{-x} + 2e^{-2x}$.$q$, $q$$y(x) = e^{-x} + 2e^{-2x}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Reconhece a EDO linear de 1ª ordem","pontos":1},{"id":"c2","item":null,"descricao":"Calcula o fator integrante e^{2x}","pontos":2},{"id":"c3","item":null,"descricao":"Reescreve o lado esquerdo como (e^{2x}y)'","pontos":2},{"id":"c4","item":null,"descricao":"Integra corretamente o lado direito (e^{x} + C)","pontos":2},{"id":"c5","item":null,"descricao":"Escreve a solução geral y = e^{−x} + Ce^{−2x}","pontos":1},{"id":"c6","item":null,"descricao":"Aplica a condição inicial e obtém C = 2","pontos":2}]$q$::jsonb, $q$facil$q$, $q$EDO linear — fator integrante$q$,
       null, null, null, null,
       12, null, 'd0fae434616280e8'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Equações Diferenciais de Primeira Ordem$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Encontre a solução geral da equação diferencial
$$y'' - 3y' + 2y = 2x.$$$q$, $q$**Homogênea.** A equação característica é $r^2 - 3r + 2 = 0$, ou $(r-1)(r-2) = 0$, com raízes $r = 1$ e $r = 2$. Logo
$$y_h = C_1e^{x} + C_2e^{2x}.$$

**Particular.** Como o lado direito é polinômio de grau 1 (e $0$ não é raiz característica), tentamos $y_p = Ax + B$, com $y_p' = A$ e $y_p'' = 0$:
$$0 - 3A + 2(Ax + B) = 2x \;\Longrightarrow\; 2Ax + (2B - 3A) = 2x.$$
Igualando coeficientes: $2A = 2 \Rightarrow A = 1$ e $2B - 3A = 0 \Rightarrow B = \tfrac32$.

**Solução geral:** $y = y_h + y_p = C_1e^{x} + C_2e^{2x} + x + \tfrac32$.$q$, $q$$y(x) = C_1e^{x} + C_2e^{2x} + x + \tfrac32$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Escreve a equação característica r² − 3r + 2 = 0","pontos":2},{"id":"c2","item":null,"descricao":"Encontra as raízes 1 e 2 e a solução homogênea","pontos":2},{"id":"c3","item":null,"descricao":"Propõe a forma correta y_p = Ax + B","pontos":1.5},{"id":"c4","item":null,"descricao":"Substitui y_p na equação","pontos":1.5},{"id":"c5","item":null,"descricao":"Determina A = 1 e B = 3/2","pontos":2},{"id":"c6","item":null,"descricao":"Escreve a solução geral y = y_h + y_p","pontos":1}]$q$::jsonb, $q$medio$q$, $q$Coeficientes a determinar$q$,
       null, null, null, null,
       15, null, '39b0b2cda6d6b947'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Equações Diferenciais de Segunda Ordem$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $f(x, y) = x^2y + e^{xy}$.

(a) Calcule $\nabla f(1, 0)$.

(b) Calcule a derivada direcional de $f$ em $(1, 0)$ na direção do vetor $\vec v = (3, 4)$.

(c) Determine a equação do plano tangente ao gráfico $z = f(x,y)$ no ponto $(1, 0, f(1,0))$.$q$, $q$**(a)** As derivadas parciais são
$$f_x = 2xy + y\,e^{xy}, \qquad f_y = x^2 + x\,e^{xy}.$$
Em $(1,0)$: $f_x = 0$ e $f_y = 1 + 1 = 2$, logo $\nabla f(1,0) = (0, 2)$.

**(b)** O vetor $\vec v$ não é unitário: $|\vec v| = 5$, então $\vec u = \left(\tfrac35, \tfrac45\right)$ e
$$D_{\vec u}f(1,0) = \nabla f(1,0)\cdot\vec u = 0\cdot\tfrac35 + 2\cdot\tfrac45 = \frac85.$$

**(c)** $f(1,0) = 0 + e^0 = 1$. O plano tangente é
$$z = f(1,0) + f_x(1,0)(x-1) + f_y(1,0)(y-0) = 1 + 2y.$$$q$, $q$(a) $(0, 2)$   (b) $\tfrac85$   (c) $z = 1 + 2y$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula f_x = 2xy + y·e^{xy}","pontos":1.5},{"id":"c2","item":"a","descricao":"Calcula f_y = x² + x·e^{xy}","pontos":1.5},{"id":"c3","item":"a","descricao":"Avalia o gradiente em (1,0): (0, 2)","pontos":1},{"id":"c4","item":"b","descricao":"Normaliza o vetor v (u = (3/5, 4/5))","pontos":1.5},{"id":"c5","item":"b","descricao":"Obtém D_u f = 8/5","pontos":1.5},{"id":"c6","item":"c","descricao":"Calcula f(1,0) = 1","pontos":1},{"id":"c7","item":"c","descricao":"Escreve o plano tangente z = 1 + 2y","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Gradiente, derivada direcional e plano tangente$q$,
       null, null, null, null,
       15, null, '29a94ada06d7dd10'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Funções de Duas e Três Variáveis$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Encontre e classifique todos os pontos críticos de
$$f(x, y) = x^3 + y^3 - 3xy.$$$q$, $q$**Pontos críticos.**
$$f_x = 3x^2 - 3y = 0 \Rightarrow y = x^2, \qquad f_y = 3y^2 - 3x = 0 \Rightarrow x = y^2.$$
Substituindo: $x = x^4 \Rightarrow x(x^3 - 1) = 0 \Rightarrow x = 0$ ou $x = 1$. Os pontos são $(0,0)$ e $(1,1)$.

**Classificação.** $f_{xx} = 6x$, $f_{yy} = 6y$, $f_{xy} = -3$, então
$$D(x,y) = f_{xx}f_{yy} - f_{xy}^2 = 36xy - 9.$$
- Em $(0,0)$: $D = -9 < 0$ ⇒ **ponto de sela**.
- Em $(1,1)$: $D = 27 > 0$ e $f_{xx} = 6 > 0$ ⇒ **mínimo local**, com $f(1,1) = 1 + 1 - 3 = -1$.$q$, $q$$(0,0)$ é ponto de sela; $(1,1)$ é mínimo local, com $f(1,1) = -1$.$q$,
       $q$[{"id":"c1","item":null,"descricao":"Calcula as derivadas parciais de primeira ordem","pontos":1.5},{"id":"c2","item":null,"descricao":"Monta e resolve o sistema f_x = 0, f_y = 0","pontos":1.5},{"id":"c3","item":null,"descricao":"Encontra os dois pontos críticos (0,0) e (1,1)","pontos":2},{"id":"c4","item":null,"descricao":"Calcula as derivadas de 2ª ordem e D = 36xy − 9","pontos":1.5},{"id":"c5","item":null,"descricao":"Classifica (0,0) como ponto de sela","pontos":1.5},{"id":"c6","item":null,"descricao":"Classifica (1,1) como mínimo local com f = −1","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Teste da segunda derivada$q$,
       null, null, null, null,
       18, null, '02f615d1ec530d79'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Máximos e Mínimos$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Calcule
$$\iint_D e^{x^2 + y^2}\,dA,$$
onde $D$ é o disco $x^2 + y^2 \le 1$.$q$, $q$Em coordenadas polares, $x^2 + y^2 = r^2$ e $dA = r\,dr\,d\theta$ (o fator $r$ é o jacobiano). O disco é $0 \le r \le 1$, $0 \le \theta \le 2\pi$:
$$\iint_D e^{x^2+y^2}dA = \int_0^{2\pi}\!\!\int_0^1 e^{r^2}\,r\,dr\,d\theta.$$
Com $u = r^2$, $du = 2r\,dr$: $\displaystyle\int_0^1 e^{r^2}r\,dr = \frac12\int_0^1 e^u du = \frac{e-1}{2}$. Logo
$$\iint_D e^{x^2+y^2}dA = 2\pi\cdot\frac{e-1}{2} = \pi(e-1).$$$q$, $q$$\pi(e - 1)$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Passa para coordenadas polares incluindo o jacobiano r","pontos":3},{"id":"c2","item":null,"descricao":"Usa os limites 0 ≤ r ≤ 1 e 0 ≤ θ ≤ 2π","pontos":2},{"id":"c3","item":null,"descricao":"Integra em r com a substituição u = r²","pontos":2.5},{"id":"c4","item":null,"descricao":"Obtém π(e − 1)","pontos":2.5}]$q$::jsonb, $q$medio$q$, $q$Coordenadas polares$q$,
       null, null, null, null,
       12, null, 'e5102046bb215128'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integrais Duplas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Use o Teorema de Green para calcular
$$\oint_C y^2\,dx + 3xy\,dy,$$
onde $C$ é a fronteira da região $D = \{(x,y) : x^2 + y^2 \le 4,\ y \ge 0\}$, percorrida no sentido anti-horário.$q$, $q$Com $P = y^2$ e $Q = 3xy$, o Teorema de Green dá
$$\oint_C P\,dx + Q\,dy = \iint_D\left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right)dA = \iint_D (3y - 2y)\,dA = \iint_D y\,dA.$$
Em polares, $D$ é $0\le r\le 2$, $0\le\theta\le\pi$:
$$\iint_D y\,dA = \int_0^{\pi}\!\!\int_0^2 (r\operatorname{sen}\theta)\,r\,dr\,d\theta = \left(\int_0^\pi\operatorname{sen}\theta\,d\theta\right)\left(\int_0^2 r^2dr\right) = 2\cdot\frac83 = \frac{16}{3}.$$$q$, $q$$\tfrac{16}{3}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Identifica P = y² e Q = 3xy e enuncia Green com a orientação correta","pontos":2},{"id":"c2","item":null,"descricao":"Calcula ∂Q/∂x − ∂P/∂y = y","pontos":2},{"id":"c3","item":null,"descricao":"Descreve D em polares (0 ≤ r ≤ 2, 0 ≤ θ ≤ π) com o jacobiano","pontos":2.5},{"id":"c4","item":null,"descricao":"Resolve a integral dupla","pontos":2},{"id":"c5","item":null,"descricao":"Obtém 16/3","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$Teorema de Green$q$,
       null, null, null, null,
       18, null, 'cdce972e33897e47'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integral de Linha$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Determine as constantes reais $a$ e $b$ para que
$$\lim_{x \to 0} \frac{\sqrt{ax + b} - 2}{x} = 1.$$
Justifique por que $b$ só pode assumir um valor antes de calcular $a$.$q$, $q$**Por que $b$ fica determinado.** O denominador tende a $0$. Se o numerador tendesse a um valor $L \neq 0$, o quociente explodiria e o limite não seria $1$. Logo é **necessário** que
$$\lim_{x\to 0}\left(\sqrt{ax+b}-2\right) = \sqrt{b} - 2 = 0 \;\Rightarrow\; b = 4.$$

**Cálculo de $a$.** Com $b = 4$, multiplicamos pelo conjugado:
$$\frac{\sqrt{ax+4}-2}{x}\cdot\frac{\sqrt{ax+4}+2}{\sqrt{ax+4}+2} = \frac{ax}{x\left(\sqrt{ax+4}+2\right)} = \frac{a}{\sqrt{ax+4}+2}, \quad x \neq 0.$$
Então
$$\lim_{x\to0}\frac{a}{\sqrt{ax+4}+2} = \frac{a}{4} = 1 \;\Rightarrow\; a = 4.$$

(Alternativa: o limite é a derivada de $g(x) = \sqrt{ax+4}$ em $0$, $g'(0) = \frac{a}{2\sqrt 4} = \frac a4$.)$q$, $q$$b = 4$ e $a = 4$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Argumenta que o numerador precisa tender a 0 (senão o limite seria infinito)","pontos":3},{"id":"c2","item":null,"descricao":"Conclui b = 4","pontos":2},{"id":"c3","item":null,"descricao":"Racionaliza (ou usa a derivada) e simplifica o quociente corretamente","pontos":3},{"id":"c4","item":null,"descricao":"Iguala a/4 = 1 e obtém a = 4","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Limite com parâmetros$q$,
       null, null, null, null,
       15, null, '2339e2c68d4ef290'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Limites$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $f(x) = x^5 - 3x + 1$.

(a) Usando o Teorema do Valor Intermediário, mostre que a equação $f(x) = 0$ tem **pelo menos três** raízes reais, indicando intervalos que as contêm.

(b) Mostre que ela tem **exatamente** três raízes reais.$q$, $q$**(a)** $f$ é polinomial, logo contínua em $\mathbb{R}$. Calculando:
$$f(-2) = -25,\quad f(-1) = 3,\quad f(0) = 1,\quad f(1) = -1,\quad f(2) = 27.$$
Há troca de sinal em $[-2,-1]$, $[0,1]$ e $[1,2]$. Pelo TVI existe uma raiz em cada um dos intervalos abertos $(-2,-1)$, $(0,1)$, $(1,2)$, que são disjuntos: pelo menos três raízes distintas.

**(b)** Suponha que $f$ tivesse quatro raízes $r_1<r_2<r_3<r_4$. Aplicando o Teorema de Rolle em cada $[r_i, r_{i+1}]$, $f'$ teria pelo menos **três** zeros. Mas
$$f'(x) = 5x^4 - 3 = 0 \iff x^4 = \tfrac35 \iff x = \pm\sqrt[4]{3/5},$$
só dois zeros reais. Contradição: $f$ tem no máximo três raízes. Com (a), exatamente três.$q$, $q$(a) uma raiz em cada um de $(-2,-1)$, $(0,1)$ e $(1,2)$. (b) $f'$ tem só dois zeros, então por Rolle $f$ tem no máximo três raízes.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Afirma a continuidade de f (hipótese do TVI)","pontos":1},{"id":"c2","item":"a","descricao":"Calcula valores de f com sinais opostos nos extremos de três intervalos disjuntos","pontos":2},{"id":"c3","item":"a","descricao":"Conclui pelo TVI a existência de três raízes distintas","pontos":2},{"id":"c4","item":"b","descricao":"Usa Rolle: 4 raízes de f implicariam 3 zeros de f'","pontos":2.5},{"id":"c5","item":"b","descricao":"Mostra que f'(x) = 5x⁴ − 3 tem só dois zeros reais e conclui","pontos":2.5}]$q$::jsonb, $q$dificil$q$, $q$Teorema do Valor Intermediário e Rolle$q$,
       null, null, null, null,
       20, null, 'ae44dedbc4156453'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Continuidade$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um cone circular reto está inscrito numa esfera de raio $R$ (o vértice e a circunferência da base estão sobre a esfera). Determine a altura do cone de **volume máximo** e esse volume máximo. Justifique que o ponto encontrado é de fato um máximo.$q$, $q$Seja $h$ a altura do cone e $r$ o raio da base. Pondo o centro da esfera na origem e o vértice em $(0, R)$, a base fica na altura $R - h$. Como a borda da base está na esfera:
$$r^2 + (R-h)^2 = R^2 \;\Rightarrow\; r^2 = 2Rh - h^2 = h(2R-h).$$
O volume, em função de $h \in (0, 2R)$:
$$V(h) = \frac{\pi}{3} r^2 h = \frac{\pi}{3}\left(2Rh^2 - h^3\right).$$
Derivando:
$$V'(h) = \frac{\pi}{3}\left(4Rh - 3h^2\right) = \frac{\pi}{3}\,h\,(4R - 3h) = 0 \;\Rightarrow\; h = \frac{4R}{3}$$
(o zero $h=0$ está fora do domínio).

**É máximo:** $V''(h) = \frac{\pi}{3}(4R - 6h)$, e $V''\!\left(\frac{4R}{3}\right) = \frac{\pi}{3}(-4R) < 0$. Além disso $V \to 0$ nos extremos $h\to0$ e $h\to 2R$, então o máximo local é global.

$$V_{\max} = \frac{\pi}{3}\left(2R\cdot\frac{16R^2}{9} - \frac{64R^3}{27}\right) = \frac{\pi}{3}\cdot\frac{32R^3}{27} = \frac{32\pi R^3}{81}.$$$q$, $q$$h = \tfrac{4R}{3}$ e $V_{\max} = \tfrac{32\pi R^3}{81}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Relaciona r e h pela geometria da esfera: r² = h(2R − h)","pontos":3},{"id":"c2","item":null,"descricao":"Escreve V(h) em uma variável com domínio 0 < h < 2R","pontos":1.5},{"id":"c3","item":null,"descricao":"Deriva e encontra o ponto crítico h = 4R/3","pontos":2},{"id":"c4","item":null,"descricao":"Justifica que é máximo (2ª derivada ou análise de sinal/extremos)","pontos":1.5},{"id":"c5","item":null,"descricao":"Calcula V máximo = 32πR³/81","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Otimização geométrica$q$,
       null, null, null, null,
       20, null, '266dc85e4f2888ca'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Derivada$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Use o Teorema do Valor Médio para provar que, para todo $x > 0$,
$$\frac{x}{1+x} < \ln(1+x) < x.$$$q$, $q$Seja $g(t) = \ln(1+t)$, contínua em $[0,x]$ e derivável em $(0,x)$, com $g'(t) = \frac{1}{1+t}$. Pelo TVM existe $c \in (0, x)$ tal que
$$\frac{g(x) - g(0)}{x - 0} = g'(c) \;\Rightarrow\; \ln(1+x) = \frac{x}{1+c}.$$
Como $0 < c < x$, temos $1 < 1 + c < 1 + x$, logo
$$\frac{1}{1+x} < \frac{1}{1+c} < 1.$$
Multiplicando por $x > 0$ (não inverte as desigualdades):
$$\frac{x}{1+x} < \frac{x}{1+c} = \ln(1+x) < x. \qquad\blacksquare$$$q$, $q$TVM em $[0,x]$ para $\ln(1+t)$: $\ln(1+x) = \frac{x}{1+c}$ com $0<c<x$, e $\frac{1}{1+x} < \frac{1}{1+c} < 1$.$q$,
       $q$[{"id":"c1","item":null,"descricao":"Escolhe a função ln(1+t) no intervalo [0, x] e verifica as hipóteses do TVM","pontos":2.5},{"id":"c2","item":null,"descricao":"Escreve ln(1+x) = x/(1+c) com 0 < c < x","pontos":2.5},{"id":"c3","item":null,"descricao":"Limita 1/(1+c) entre 1/(1+x) e 1 a partir de 0 < c < x","pontos":3},{"id":"c4","item":null,"descricao":"Multiplica por x > 0 e conclui a dupla desigualdade","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Teorema do Valor Médio (desigualdades)$q$,
       null, null, null, null,
       15, null, '92c1b320e7dcefa2'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Derivada$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$(a) Calcule
$$\lim_{x \to 0} \frac{1}{x^3}\int_0^{x} \sin(t^2)\,dt.$$

(b) Seja $H(x) = \displaystyle\int_0^{x} (t^2 - 1)\,e^{-t^2}\,dt$. Determine os intervalos em que $H$ é crescente e decrescente e classifique seus pontos críticos.$q$, $q$**(a)** Numerador e denominador tendem a $0$. Pelo TFC, $\frac{d}{dx}\int_0^x \sin(t^2)\,dt = \sin(x^2)$. Por L'Hospital:
$$\lim_{x\to0}\frac{\sin(x^2)}{3x^2} = \frac13\lim_{u\to0}\frac{\sin u}{u} = \frac13.$$

**(b)** Pelo TFC (o integrando é contínuo), $H'(x) = (x^2-1)\,e^{-x^2}$. Como $e^{-x^2} > 0$, o sinal de $H'$ é o de $x^2 - 1$:
- $H' > 0$ para $|x| > 1$: $H$ crescente em $(-\infty,-1]$ e em $[1, \infty)$;
- $H' < 0$ para $|x| < 1$: $H$ decrescente em $[-1, 1]$.

Pontos críticos $x = \pm1$: em $x=-1$, $H'$ passa de $+$ para $-$ (**máximo local**); em $x = 1$, de $-$ para $+$ (**mínimo local**).$q$, $q$(a) $\tfrac13$. (b) $H$ cresce em $(-\infty,-1]$ e $[1,\infty)$, decresce em $[-1,1]$; máximo local em $x=-1$ e mínimo local em $x = 1$.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Identifica a indeterminação 0/0 e aplica L'Hospital","pontos":1.5},{"id":"c2","item":"a","descricao":"Deriva a integral pelo TFC: sin(x²)","pontos":2},{"id":"c3","item":"a","descricao":"Conclui o limite 1/3","pontos":1.5},{"id":"c4","item":"b","descricao":"Obtém H'(x) = (x² − 1)e^(−x²) pelo TFC","pontos":2},{"id":"c5","item":"b","descricao":"Estuda o sinal (e^(−x²) > 0) e dá os intervalos de crescimento/decrescimento","pontos":1.5},{"id":"c6","item":"b","descricao":"Classifica x = −1 como máximo local e x = 1 como mínimo local","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Teorema Fundamental do Cálculo$q$,
       null, null, null, null,
       15, null, '479d8bab21f9d03e'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Integral Indefinida$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $\mathcal R$ a região do primeiro quadrante limitada pelas curvas $y = x$ e $y = x^3$.

(a) Calcule o volume do sólido obtido girando $\mathcal R$ em torno do eixo $x$.

(b) Calcule o volume do sólido obtido girando $\mathcal R$ em torno da reta $y = 1$.$q$, $q$As curvas se cortam em $x = 0$ e $x = 1$, e em $[0,1]$ vale $x^3 \le x$.

**(a)** Método dos anéis: raio externo $x$, interno $x^3$:
$$V = \pi\int_0^1 \left(x^2 - x^6\right)dx = \pi\left(\frac13 - \frac17\right) = \frac{4\pi}{21}.$$

**(b)** Agora o eixo é $y=1$, **acima** da região. A distância de uma curva ao eixo é $1 - y$, então a curva mais baixa ($y = x^3$) gera o raio **externo**:
$$R_{\text{ext}} = 1 - x^3,\qquad R_{\text{int}} = 1 - x.$$
$$V = \pi\int_0^1\left[(1-x^3)^2 - (1-x)^2\right]dx = \pi\int_0^1\left(2x - x^2 - 2x^3 + x^6\right)dx$$
$$= \pi\left(1 - \frac13 - \frac12 + \frac17\right) = \frac{13\pi}{42}.$$$q$, $q$(a) $\tfrac{4\pi}{21}$   (b) $\tfrac{13\pi}{42}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Encontra as interseções x = 0 e x = 1 e identifica qual curva está por cima","pontos":1},{"id":"c2","item":"a","descricao":"Monta a integral dos anéis π∫(x² − x⁶)dx","pontos":2},{"id":"c3","item":"a","descricao":"Calcula 4π/21","pontos":1.5},{"id":"c4","item":"b","descricao":"Identifica os raios em relação a y = 1: externo 1 − x³ e interno 1 − x","pontos":2.5},{"id":"c5","item":"b","descricao":"Monta e expande corretamente o integrando","pontos":1.5},{"id":"c6","item":"b","descricao":"Calcula 13π/42","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$Volume de revolução em torno de reta$q$,
       null, null, null, null,
       20, null, '2f2898331fd9925e'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Integral Definida$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Calcule as integrais:

(a) $$\int \frac{dx}{x^2\sqrt{x^2+4}}$$

(b) $$\int \frac{x^2 + 2x - 1}{x^3 - x}\,dx$$$q$, $q$**(a)** Substituição $x = 2\tan\theta$, $dx = 2\sec^2\theta\,d\theta$, $\sqrt{x^2+4} = 2\sec\theta$ (com $-\frac\pi2<\theta<\frac\pi2$):
$$\int\frac{2\sec^2\theta\,d\theta}{4\tan^2\theta\cdot2\sec\theta} = \frac14\int\frac{\sec\theta}{\tan^2\theta}\,d\theta = \frac14\int\frac{\cos\theta}{\sin^2\theta}\,d\theta = -\frac{1}{4\sin\theta} + C.$$
Do triângulo, $\sin\theta = \frac{x}{\sqrt{x^2+4}}$, logo o resultado é $-\dfrac{\sqrt{x^2+4}}{4x} + C$.

**(b)** $x^3 - x = x(x-1)(x+1)$. Escrevemos
$$\frac{x^2+2x-1}{x(x-1)(x+1)} = \frac{A}{x} + \frac{B}{x-1} + \frac{C}{x+1}.$$
Pelos zeros: $x=0 \Rightarrow A = \frac{-1}{(-1)(1)} = 1$; $x = 1 \Rightarrow B = \frac{2}{1\cdot 2} = 1$; $x=-1 \Rightarrow C = \frac{-2}{(-1)(-2)} = -1$. Então
$$\int\left(\frac1x + \frac1{x-1} - \frac1{x+1}\right)dx = \ln|x| + \ln|x-1| - \ln|x+1| + C.$$$q$, $q$(a) $-\dfrac{\sqrt{x^2+4}}{4x} + C$   (b) $\ln|x| + \ln|x-1| - \ln|x+1| + C$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escolhe a substituição x = 2 tg θ e transforma dx e a raiz","pontos":2},{"id":"c2","item":"a","descricao":"Simplifica para (1/4)∫cos θ / sen²θ dθ e integra","pontos":1.5},{"id":"c3","item":"a","descricao":"Volta para x pelo triângulo: −√(x²+4)/(4x) + C","pontos":1.5},{"id":"c4","item":"b","descricao":"Fatora o denominador e monta a decomposição em frações parciais","pontos":1.5},{"id":"c5","item":"b","descricao":"Encontra A = 1, B = 1, C = −1","pontos":2},{"id":"c6","item":"b","descricao":"Integra e escreve o resultado com logaritmos e constante","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$Substituição trigonométrica e frações parciais$q$,
       null, null, null, null,
       20, null, '4735d026f1555a13'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Técnicas de Integração$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um tanque contém inicialmente $100$ L de água com $10$ kg de sal dissolvido. Entra no tanque salmoura com concentração de $0{,}2$ kg/L a uma vazão de $5$ L/min, e a mistura (mantida homogênea) sai à mesma vazão.

(a) Escreva e resolva a EDO para a quantidade de sal $Q(t)$, em kg, no instante $t$ (em minutos).

(b) Em quanto tempo o tanque terá $15$ kg de sal?

(c) O que acontece com $Q(t)$ quando $t \to \infty$? Interprete fisicamente.$q$, $q$**(a)** O volume fica constante em $100$ L. Taxa de entrada de sal: $0{,}2\cdot5 = 1$ kg/min. Taxa de saída: concentração $\frac{Q}{100}$ vezes $5$ L/min $= \frac{Q}{20}$. Então
$$\frac{dQ}{dt} = 1 - \frac{Q}{20},\qquad Q(0) = 10.$$
EDO separável (ou linear): $\frac{dQ}{20 - Q} = \frac{dt}{20} \Rightarrow -\ln|20-Q| = \frac{t}{20} + C \Rightarrow 20 - Q = Ke^{-t/20}$. De $Q(0)=10$: $K = 10$. Logo
$$Q(t) = 20 - 10\,e^{-t/20}.$$

**(b)** $15 = 20 - 10e^{-t/20} \Rightarrow e^{-t/20} = \frac12 \Rightarrow t = 20\ln 2 \approx 13{,}9$ min.

**(c)** $Q(t) \to 20$ kg. Em $100$ L isso é $0{,}2$ kg/L: o tanque tende à concentração da salmoura que entra, como esperado.$q$, $q$(a) $Q(t) = 20 - 10e^{-t/20}$  (b) $t = 20\ln 2 \approx 13{,}9$ min  (c) $Q \to 20$ kg (concentração de entrada)$q$,
       $q$[{"id":"c1","item":"a","descricao":"Modela taxa de entrada (1 kg/min) e de saída (Q/20) corretamente","pontos":3},{"id":"c2","item":"a","descricao":"Resolve a EDO e aplica Q(0) = 10 obtendo Q = 20 − 10e^(−t/20)","pontos":3},{"id":"c3","item":"b","descricao":"Resolve e^(−t/20) = 1/2 e obtém t = 20 ln 2","pontos":2},{"id":"c4","item":"c","descricao":"Calcula o limite 20 kg e interpreta como a concentração de entrada","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Modelo de mistura$q$,
       null, null, null, null,
       20, null, '06b16bf3070bd975'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Equações Diferenciais de Primeira Ordem$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Resolva o problema de valor inicial
$$y'' + 4y = 8\cos(2x),\qquad y(0) = 0,\quad y'(0) = 0,$$
e explique por que a tentativa $y_p = A\cos(2x) + B\sin(2x)$ **não** funciona. O que acontece com a amplitude da solução quando $x \to \infty$?$q$, $q$**Homogênea:** $r^2 + 4 = 0 \Rightarrow r = \pm 2i$, então $y_h = c_1\cos 2x + c_2\sin 2x$.

**Por que a tentativa simples falha:** $\cos 2x$ e $\sin 2x$ já resolvem a homogênea, então $A\cos2x + B\sin2x$ dá $y''+4y = 0 \neq 8\cos2x$. É preciso multiplicar por $x$:
$$y_p = x\,(A\cos 2x + B\sin 2x).$$
Calculando $y_p'' + 4y_p = -4A\sin 2x + 4B\cos 2x$. Igualando a $8\cos 2x$: $A = 0$, $B = 2$. Logo $y_p = 2x\sin 2x$.

**Condições iniciais:** $y = c_1\cos2x + c_2\sin2x + 2x\sin2x$.
$y(0) = c_1 = 0$. $y'(x) = 2c_2\cos2x + 2\sin2x + 4x\cos2x$, então $y'(0) = 2c_2 = 0$.
$$y(x) = 2x\sin(2x).$$

**Comportamento:** a forçante tem a mesma frequência natural do sistema (ressonância). A "amplitude" $2x$ cresce sem limite: a solução oscila com envoltória linear $\pm2x$.$q$, $q$$y = 2x\sin(2x)$; a amplitude cresce sem limite (ressonância).$q$,
       $q$[{"id":"c1","item":null,"descricao":"Resolve a homogênea: y_h = c₁cos 2x + c₂sen 2x","pontos":1.5},{"id":"c2","item":null,"descricao":"Explica que a tentativa simples é solução da homogênea e por isso falha","pontos":2},{"id":"c3","item":null,"descricao":"Usa y_p = x(A cos 2x + B sen 2x) e encontra A = 0, B = 2","pontos":3},{"id":"c4","item":null,"descricao":"Aplica as condições iniciais e obtém y = 2x sen 2x","pontos":2},{"id":"c5","item":null,"descricao":"Interpreta: amplitude cresce indefinidamente (ressonância)","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$Ressonância$q$,
       null, null, null, null,
       20, null, '7a1acf1176ea3c53'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Equações Diferenciais de Segunda Ordem$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere a curva $\vec r(t) = \left(e^t\cos t,\; e^t\sin t,\; e^t\right)$.

(a) Calcule o comprimento da curva entre $t = 0$ e $t = 1$.

(b) Mostre que o vetor velocidade faz um ângulo **constante** com o eixo $z$ e determine esse ângulo.$q$, $q$**(a)** Derivando:
$$\vec r\,'(t) = \left(e^t(\cos t - \sin t),\; e^t(\sin t + \cos t),\; e^t\right).$$
$$|\vec r\,'(t)|^2 = e^{2t}\left[(\cos t-\sin t)^2 + (\sin t+\cos t)^2 + 1\right] = e^{2t}(2 + 1) = 3e^{2t}.$$
Logo $|\vec r\,'(t)| = \sqrt3\,e^t$ e
$$L = \int_0^1\sqrt3\,e^t\,dt = \sqrt3\,(e - 1).$$

**(b)** Com $\vec k = (0,0,1)$:
$$\cos\alpha = \frac{\vec r\,'(t)\cdot\vec k}{|\vec r\,'(t)|} = \frac{e^t}{\sqrt3\,e^t} = \frac{1}{\sqrt3},$$
que não depende de $t$. O ângulo é $\alpha = \arccos(1/\sqrt3) \approx 54{,}7^\circ$.$q$, $q$(a) $\sqrt3\,(e-1)$   (b) $\cos\alpha = \tfrac{1}{\sqrt3}$, ou seja, $\alpha = \arccos\tfrac{1}{\sqrt3} \approx 54{,}7^\circ$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Deriva corretamente as três componentes (regra do produto)","pontos":2.5},{"id":"c2","item":"a","descricao":"Simplifica |r'(t)| = √3 eᵗ","pontos":2},{"id":"c3","item":"a","descricao":"Integra e obtém √3(e − 1)","pontos":1.5},{"id":"c4","item":"b","descricao":"Usa o produto escalar com k para o cosseno do ângulo","pontos":2},{"id":"c5","item":"b","descricao":"Mostra que cos α = 1/√3 independe de t e dá o ângulo","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Comprimento de arco e ângulo constante$q$,
       null, null, null, null,
       15, null, '763817062cb5bf6f'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Funções Vetoriais e Curvas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Sejam $A = (1,0,0)$, $B = (0,2,0)$, $C = (0,0,3)$ e $P = (2,1,3)$.

(a) Encontre a equação do plano $\pi$ que passa por $A$, $B$ e $C$.

(b) Calcule a distância de $P$ ao plano $\pi$.

(c) Determine o ponto de $\pi$ mais próximo de $P$.$q$, $q$**(a)** $\vec{AB} = (-1,2,0)$, $\vec{AC} = (-1,0,3)$. Normal:
$$\vec n = \vec{AB}\times\vec{AC} = (6,\,3,\,2).$$
Plano: $6(x-1) + 3y + 2z = 0 \Rightarrow 6x + 3y + 2z = 6$. (Confere: é o plano $\frac x1+\frac y2+\frac z3 = 1$.)

**(b)**
$$d = \frac{|6\cdot2 + 3\cdot1 + 2\cdot3 - 6|}{\sqrt{36+9+4}} = \frac{15}{7}.$$

**(c)** O ponto mais próximo $Q$ está na reta por $P$ na direção de $\vec n$: $Q = P - \lambda\vec n$. Impondo $Q\in\pi$:
$$6(2-6\lambda) + 3(1-3\lambda) + 2(3-2\lambda) = 6 \Rightarrow 21 - 49\lambda = 6 \Rightarrow \lambda = \frac{15}{49}.$$
$$Q = \left(2 - \tfrac{90}{49},\; 1 - \tfrac{45}{49},\; 3 - \tfrac{30}{49}\right) = \left(\tfrac{8}{49},\; \tfrac{4}{49},\; \tfrac{117}{49}\right).$$
(Confere: $|PQ| = \lambda|\vec n| = \frac{15}{49}\cdot7 = \frac{15}{7}$.)$q$, $q$(a) $6x + 3y + 2z = 6$  (b) $\tfrac{15}{7}$  (c) $\left(\tfrac{8}{49}, \tfrac{4}{49}, \tfrac{117}{49}\right)$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Obtém um vetor normal pelo produto vetorial (6, 3, 2) ou equivalente","pontos":2},{"id":"c2","item":"a","descricao":"Escreve a equação 6x + 3y + 2z = 6","pontos":1.5},{"id":"c3","item":"b","descricao":"Aplica a fórmula da distância ponto-plano corretamente","pontos":1.5},{"id":"c4","item":"b","descricao":"Obtém d = 15/7","pontos":1},{"id":"c5","item":"c","descricao":"Parametriza a reta por P na direção normal e impõe que o ponto esteja no plano","pontos":2},{"id":"c6","item":"c","descricao":"Encontra Q = (8/49, 4/49, 117/49)","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Plano por três pontos, distância e projeção$q$,
       null, null, null, null,
       15, null, '8f7bee368d03accd'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Superfícies$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere
$$f(x,y) = \begin{cases}\dfrac{x y^2}{x^2 + y^4}, & (x,y)\neq(0,0)\\[2mm] 0, & (x,y) = (0,0).\end{cases}$$

(a) Mostre que $f$ **não** é contínua em $(0,0)$.

(b) Mostre que, apesar disso, **todas** as derivadas direcionais de $f$ em $(0,0)$ existem, e calcule-as em função do vetor unitário $\vec u = (a,b)$.

(c) O que esse exemplo ensina sobre a relação entre existir derivada direcional em toda direção e ser diferenciável?$q$, $q$**(a)** Ao longo de $y = 0$: $f(x,0) = 0 \to 0$. Ao longo da parábola $x = y^2$ ($y\neq0$):
$$f(y^2, y) = \frac{y^2\cdot y^2}{y^4 + y^4} = \frac12.$$
Dois caminhos dão limites diferentes, então o limite em $(0,0)$ não existe e $f$ não é contínua ali.

**(b)** Pela definição, com $\vec u = (a,b)$, $a^2+b^2 = 1$:
$$D_{\vec u}f(0,0) = \lim_{t\to0}\frac{f(ta,tb) - 0}{t} = \lim_{t\to0}\frac{1}{t}\cdot\frac{t^3ab^2}{t^2a^2 + t^4b^4} = \lim_{t\to0}\frac{ab^2}{a^2 + t^2b^4}.$$
- Se $a \neq 0$: o limite é $\dfrac{ab^2}{a^2} = \dfrac{b^2}{a}$.
- Se $a = 0$: $f(0, tb) = 0$ para todo $t$, então a derivada é $0$.

Todas existem.

**(c)** Diferenciável implica contínua. Como $f$ não é contínua em $(0,0)$, não é diferenciável, mesmo tendo derivada em todas as direções. Derivadas direcionais só "olham" retas pela origem, e a descontinuidade aparece numa curva (a parábola).$q$, $q$(a) Pela reta $y=0$ o limite é $0$; pela parábola $x = y^2$ é $\tfrac12$. (b) $D_{\vec u}f(0,0) = \tfrac{b^2}{a}$ se $a\neq0$, e $0$ se $a = 0$. (c) Não basta: $f$ não é nem contínua, logo não é diferenciável.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escolhe dois caminhos adequados (incluindo uma curva do tipo x = y²)","pontos":2},{"id":"c2","item":"a","descricao":"Calcula os limites diferentes (0 e 1/2) e conclui a descontinuidade","pontos":2},{"id":"c3","item":"b","descricao":"Usa a definição de derivada direcional com f(ta, tb)/t","pontos":2},{"id":"c4","item":"b","descricao":"Obtém b²/a para a ≠ 0 e trata o caso a = 0","pontos":2},{"id":"c5","item":"c","descricao":"Conclui que f não é diferenciável e explica que derivadas direcionais não bastam","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Limite por caminhos e derivadas direcionais$q$,
       null, null, null, null,
       20, null, '713657d30ad5b06b'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Funções de Duas e Três Variáveis$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$A temperatura numa placa é $T(x,y) = x^2 - xy + y^2$.

(a) No ponto $(1,2)$, em que direção $T$ cresce mais rápido, e qual é essa taxa máxima? Em quais direções a taxa de variação de $T$ é zero?

(b) Uma formiga anda sobre o círculo $\vec r(t) = (\cos t, \sin t)$. Use a regra da cadeia para calcular $\frac{dT}{dt}$.

(c) Em quais pontos do círculo a formiga sente a temperatura máxima e a mínima? Quais são esses valores?$q$, $q$**(a)** $\nabla T = (2x - y,\; -x + 2y)$, então $\nabla T(1,2) = (0, 3)$. A taxa máxima é $|\nabla T| = 3$, na direção de $\nabla T$, isto é, $\vec u = (0,1)$. A taxa é zero nas direções perpendiculares ao gradiente: $\vec u = (\pm1, 0)$.

**(b)** Pela regra da cadeia:
$$\frac{dT}{dt} = T_x\,x'(t) + T_y\,y'(t) = (2\cos t - \sin t)(-\sin t) + (-\cos t + 2\sin t)(\cos t)$$
$$= -2\sin t\cos t + \sin^2 t - \cos^2 t + 2\sin t\cos t = \sin^2t - \cos^2t = -\cos(2t).$$

**(c)** Sobre o círculo, $T = 1 - \cos t\sin t = 1 - \tfrac12\sin(2t)$. Os pontos críticos ($\cos 2t = 0$) são $t = \frac\pi4, \frac{3\pi}4, \frac{5\pi}4, \frac{7\pi}4$.
- Máximo $T = \frac32$ quando $\sin2t = -1$: $t = \frac{3\pi}4$ e $\frac{7\pi}4$, pontos $\left(-\frac1{\sqrt2},\frac1{\sqrt2}\right)$ e $\left(\frac1{\sqrt2},-\frac1{\sqrt2}\right)$.
- Mínimo $T = \frac12$ quando $\sin 2t = 1$: $t = \frac\pi4$ e $\frac{5\pi}4$, pontos $\left(\frac1{\sqrt2},\frac1{\sqrt2}\right)$ e $\left(-\frac1{\sqrt2},-\frac1{\sqrt2}\right)$.$q$, $q$(a) direção $(0,1)$, taxa $3$; taxa nula nas direções $(\pm1, 0)$. (b) $\frac{dT}{dt} = -\cos(2t)$. (c) Máx. $\tfrac32$ em $\pm\left(\tfrac{-1}{\sqrt2}, \tfrac{1}{\sqrt2}\right)$; mín. $\tfrac12$ em $\pm\left(\tfrac{1}{\sqrt2}, \tfrac{1}{\sqrt2}\right)$.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula ∇T(1,2) = (0, 3), a direção e a taxa máximas","pontos":2},{"id":"c2","item":"a","descricao":"Identifica as direções de taxa zero (perpendiculares ao gradiente)","pontos":1},{"id":"c3","item":"b","descricao":"Aplica a regra da cadeia com T_x, T_y e as derivadas de x(t), y(t)","pontos":2},{"id":"c4","item":"b","descricao":"Simplifica para −cos(2t)","pontos":1},{"id":"c5","item":"c","descricao":"Encontra os pontos críticos sobre o círculo","pontos":2},{"id":"c6","item":"c","descricao":"Classifica máximo 3/2 e mínimo 1/2 com os pontos correspondentes","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Gradiente e regra da cadeia$q$,
       null, null, null, null,
       20, null, 'a405aba64390f565'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Funções de Duas e Três Variáveis$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Determine o volume máximo de uma caixa retangular com faces paralelas aos planos coordenados inscrita no elipsoide
$$\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1,$$
usando multiplicadores de Lagrange. Explique por que o ponto encontrado dá o máximo.$q$, $q$Por simetria, a caixa tem vértice $(x,y,z)$ no primeiro octante e volume $V = 8xyz$, com a restrição $g = \frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2} = 1$.

$\nabla V = \lambda\nabla g$:
$$8yz = \frac{2\lambda x}{a^2},\qquad 8xz = \frac{2\lambda y}{b^2},\qquad 8xy = \frac{2\lambda z}{c^2}.$$
Multiplicando a 1ª por $x$, a 2ª por $y$, a 3ª por $z$:
$$8xyz = \frac{2\lambda x^2}{a^2} = \frac{2\lambda y^2}{b^2} = \frac{2\lambda z^2}{c^2}.$$
Como queremos $xyz > 0$, temos $\lambda\neq0$ e então $\frac{x^2}{a^2} = \frac{y^2}{b^2} = \frac{z^2}{c^2}$. Pela restrição, cada um vale $\frac13$:
$$x = \frac{a}{\sqrt3},\quad y = \frac{b}{\sqrt3},\quad z = \frac{c}{\sqrt3}.$$
$$V = 8\cdot\frac{abc}{3\sqrt3} = \frac{8abc}{3\sqrt3}.$$

**Por que é máximo:** a restrição no primeiro octante fechado é um conjunto compacto e $V$ é contínua, então há máximo absoluto. Na borda (alguma coordenada nula) $V = 0$, e o único candidato interior é o ponto acima, com $V > 0$. Logo ele é o máximo.$q$, $q$$V_{\max} = \dfrac{8abc}{3\sqrt3}$, no vértice $\left(\tfrac{a}{\sqrt3}, \tfrac{b}{\sqrt3}, \tfrac{c}{\sqrt3}\right)$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Modela V = 8xyz com a restrição do elipsoide","pontos":2},{"id":"c2","item":null,"descricao":"Monta corretamente o sistema ∇V = λ∇g","pontos":2},{"id":"c3","item":null,"descricao":"Manipula o sistema até x²/a² = y²/b² = z²/c² = 1/3","pontos":3},{"id":"c4","item":null,"descricao":"Obtém o ponto e V máximo = 8abc/(3√3)","pontos":2},{"id":"c5","item":null,"descricao":"Justifica que é máximo (compacidade / V = 0 na borda)","pontos":1}]$q$::jsonb, $q$dificil$q$, $q$Multiplicadores de Lagrange$q$,
       null, null, null, null,
       25, null, 'ebec36056efad1f7'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Máximos e Mínimos$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Calcule
$$\int_0^1\!\int_{\sqrt y}^{1} e^{x^3}\,dx\,dy.$$
Esboce a região de integração e explique por que é necessário inverter a ordem.$q$, $q$$e^{x^3}$ não tem primitiva elementar em $x$, então a ordem dada não se resolve diretamente.

**Região:** $0 \le y \le 1$ e $\sqrt y \le x \le 1$, ou seja, entre a parábola $y = x^2$ (pois $x = \sqrt y$) e a reta $x = 1$, acima de $y = 0$. Descrita na outra ordem:
$$0 \le x \le 1,\qquad 0 \le y \le x^2.$$
Então
$$\int_0^1\!\int_0^{x^2} e^{x^3}\,dy\,dx = \int_0^1 x^2 e^{x^3}\,dx = \left[\frac{e^{x^3}}{3}\right]_0^1 = \frac{e-1}{3}.$$$q$, $q$$\dfrac{e - 1}{3}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Explica que e^(x³) não tem primitiva elementar, por isso inverte a ordem","pontos":1.5},{"id":"c2","item":null,"descricao":"Descreve/esboça a região corretamente (entre y = x² e x = 1)","pontos":2.5},{"id":"c3","item":null,"descricao":"Reescreve os limites na nova ordem: 0 ≤ x ≤ 1, 0 ≤ y ≤ x²","pontos":3},{"id":"c4","item":null,"descricao":"Integra x²e^(x³) por substituição e obtém (e − 1)/3","pontos":3}]$q$::jsonb, $q$medio$q$, $q$Inversão da ordem de integração$q$,
       null, null, null, null,
       15, null, 'ad7ad108c916523f'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integrais Duplas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $R$ o paralelogramo limitado pelas retas $x + y = 0$, $x + y = 2$, $x - y = 0$ e $x - y = 1$. Usando a mudança de variáveis $u = x + y$, $v = x - y$, calcule
$$\iint_R (x+y)^2\,e^{x-y}\,dA.$$$q$, $q$Com $u = x+y$ e $v = x - y$, a região vira o retângulo $0\le u\le 2$, $0\le v\le 1$.

Invertendo: $x = \frac{u+v}{2}$, $y = \frac{u-v}{2}$. Jacobiano:
$$\frac{\partial(x,y)}{\partial(u,v)} = \begin{vmatrix}\tfrac12 & \tfrac12\\ \tfrac12 & -\tfrac12\end{vmatrix} = -\frac12 \;\Rightarrow\; dA = \frac12\,du\,dv.$$
(Ou: $\frac{\partial(u,v)}{\partial(x,y)} = -2$, cujo inverso em módulo é $\frac12$.)

$$\iint_R (x+y)^2e^{x-y}\,dA = \frac12\int_0^1\!\int_0^2 u^2e^v\,du\,dv = \frac12\cdot\frac83\cdot(e-1) = \frac{4(e-1)}{3}.$$$q$, $q$$\dfrac{4(e-1)}{3}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Transforma a região no retângulo 0 ≤ u ≤ 2, 0 ≤ v ≤ 1","pontos":2.5},{"id":"c2","item":null,"descricao":"Calcula o jacobiano e usa o módulo |J| = 1/2","pontos":3},{"id":"c3","item":null,"descricao":"Reescreve o integrando como u²eᵛ","pontos":1.5},{"id":"c4","item":null,"descricao":"Integra e obtém 4(e − 1)/3","pontos":3}]$q$::jsonb, $q$dificil$q$, $q$Mudança de variáveis (jacobiano)$q$,
       null, null, null, null,
       20, null, '1f898f6f56569266'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integrais Duplas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Calcule o volume do sólido que fica **dentro** da esfera $x^2+y^2+z^2 = 4$ e **acima** do cone $z = \sqrt{x^2+y^2}$.$q$, $q$Em coordenadas esféricas, a esfera é $\rho = 2$ e o cone $z = \sqrt{x^2+y^2}$ é $\rho\cos\phi = \rho\sin\phi$, ou seja, $\phi = \frac\pi4$. "Acima do cone" é $0\le\phi\le\frac\pi4$.
$$V = \int_0^{2\pi}\!\int_0^{\pi/4}\!\int_0^2 \rho^2\sin\phi\,d\rho\,d\phi\,d\theta = 2\pi\cdot\left[-\cos\phi\right]_0^{\pi/4}\cdot\frac{8}{3}$$
$$= 2\pi\left(1 - \frac{\sqrt2}{2}\right)\frac83 = \frac{8\pi}{3}\left(2-\sqrt2\right).$$$q$, $q$$\dfrac{8\pi}{3}\left(2 - \sqrt2\right)$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Escreve esfera e cone em esféricas (ρ = 2 e φ = π/4)","pontos":3},{"id":"c2","item":null,"descricao":"Monta os limites 0 ≤ ρ ≤ 2, 0 ≤ φ ≤ π/4, 0 ≤ θ ≤ 2π","pontos":2},{"id":"c3","item":null,"descricao":"Usa o elemento de volume ρ² sen φ","pontos":2},{"id":"c4","item":null,"descricao":"Calcula (8π/3)(2 − √2)","pontos":3}]$q$::jsonb, $q$medio$q$, $q$Coordenadas esféricas$q$,
       null, null, null, null,
       15, null, 'a2d087ac3e3a281b'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integrais Triplas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um sólido ocupa a região entre o paraboloide $z = x^2 + y^2$ e o plano $z = 4$. Sua densidade é $\delta(x,y,z) = z$. Calcule a massa do sólido.$q$, $q$As superfícies se encontram em $x^2+y^2 = 4$, isto é, $r = 2$. Em cilíndricas: $0\le\theta\le2\pi$, $0\le r\le 2$, $r^2\le z\le 4$.
$$M = \int_0^{2\pi}\!\int_0^2\!\int_{r^2}^4 z\,r\,dz\,dr\,d\theta = 2\pi\int_0^2 r\cdot\frac{16 - r^4}{2}\,dr = \pi\int_0^2\left(16r - r^5\right)dr$$
$$= \pi\left(32 - \frac{64}{6}\right) = \pi\cdot\frac{64}{3} = \frac{64\pi}{3}.$$$q$, $q$$M = \dfrac{64\pi}{3}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Encontra a projeção r ≤ 2 (interseção das superfícies)","pontos":2},{"id":"c2","item":null,"descricao":"Monta a integral em cilíndricas com r² ≤ z ≤ 4 e o fator r","pontos":3},{"id":"c3","item":null,"descricao":"Integra em z corretamente: (16 − r⁴)/2","pontos":2},{"id":"c4","item":null,"descricao":"Conclui M = 64π/3","pontos":3}]$q$::jsonb, $q$medio$q$, $q$Massa em coordenadas cilíndricas$q$,
       null, null, null, null,
       15, null, '7feec995ebe11b62'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integrais Triplas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $\vec F(x,y,z) = \left(2xy + z^3,\; x^2,\; 3xz^2\right)$.

(a) Mostre que $\vec F$ é conservativo.

(b) Encontre uma função potencial $f$ com $\nabla f = \vec F$.

(c) Calcule $\displaystyle\int_C \vec F\cdot d\vec r$ ao longo de **qualquer** curva suave $C$ de $(1,1,1)$ até $(2,-1,1)$.$q$, $q$**(a)**
$$\nabla\times\vec F = \left(\partial_y(3xz^2) - \partial_z(x^2),\; \partial_z(2xy+z^3) - \partial_x(3xz^2),\; \partial_x(x^2) - \partial_y(2xy+z^3)\right)$$
$$= (0 - 0,\; 3z^2 - 3z^2,\; 2x - 2x) = \vec 0.$$
Como $\mathbb R^3$ é simplesmente conexo e $\vec F$ é de classe $C^1$, $\vec F$ é conservativo.

**(b)** $f_x = 2xy + z^3 \Rightarrow f = x^2y + xz^3 + g(y,z)$. Então $f_y = x^2 + g_y = x^2 \Rightarrow g = g(z)$, e $f_z = 3xz^2 + g'(z) = 3xz^2 \Rightarrow g$ constante. Logo $f = x^2y + xz^3$.

**(c)** Pelo teorema fundamental das integrais de linha:
$$\int_C\vec F\cdot d\vec r = f(2,-1,1) - f(1,1,1) = (-4 + 2) - (1 + 1) = -4.$$$q$, $q$(a) $\nabla\times\vec F = \vec 0$ em $\mathbb R^3$. (b) $f = x^2y + xz^3$. (c) $-4$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula o rotacional e mostra que é nulo","pontos":2},{"id":"c2","item":"a","descricao":"Menciona o domínio (R³ simplesmente conexo) para concluir","pontos":1},{"id":"c3","item":"b","descricao":"Integra parcialmente e ajusta a função g","pontos":2},{"id":"c4","item":"b","descricao":"Obtém f = x²y + xz³ (+ constante)","pontos":1.5},{"id":"c5","item":"c","descricao":"Usa f(fim) − f(início), justificando a independência do caminho","pontos":2},{"id":"c6","item":"c","descricao":"Obtém −4","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Campo conservativo e potencial$q$,
       null, null, null, null,
       15, null, 'df15d508b3e0b9b2'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integral de Linha$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Calcule o fluxo do campo $\vec F(x,y,z) = (x, y, z)$ através do hemisfério superior $S: x^2+y^2+z^2 = 4$, $z \ge 0$, orientado com a normal apontando para **fora** da esfera (para cima). Faça pela definição de integral de superfície, sem usar o Teorema de Gauss.$q$, $q$Na esfera de raio $2$, a normal unitária para fora é $\vec n = \frac{(x,y,z)}{2}$. Então, sobre $S$,
$$\vec F\cdot\vec n = \frac{x^2+y^2+z^2}{2} = \frac{4}{2} = 2.$$
O integrando é constante, então
$$\iint_S\vec F\cdot\vec n\,dS = 2\cdot\text{Área}(S) = 2\cdot\frac{4\pi\cdot2^2}{2} = 2\cdot 8\pi = 16\pi.$$

(Pela parametrização esférica $\vec r(\phi,\theta)$, com $|\vec r_\phi\times\vec r_\theta| = 4\sin\phi$, dá o mesmo: $\int_0^{2\pi}\!\int_0^{\pi/2} 2\cdot4\sin\phi\,d\phi\,d\theta = 16\pi$.)$q$, $q$$16\pi$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Identifica a normal unitária para fora (x, y, z)/2","pontos":3},{"id":"c2","item":null,"descricao":"Calcula F·n = 2 sobre a superfície","pontos":2.5},{"id":"c3","item":null,"descricao":"Calcula a área do hemisfério (8π) ou monta a integral parametrizada","pontos":2.5},{"id":"c4","item":null,"descricao":"Obtém o fluxo 16π","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Fluxo pela definição$q$,
       null, null, null, null,
       15, null, 'd727a70613fef1ff'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integrais de Superfície$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $C$ a curva de interseção do cilindro $x^2 + y^2 = 1$ com o plano $x + y + z = 1$, percorrida no sentido anti-horário quando vista de cima. Use o Teorema de Stokes para calcular
$$\oint_C \left(-y^3\,dx + x^3\,dy - z^3\,dz\right).$$$q$, $q$Com $\vec F = (-y^3,\; x^3,\; -z^3)$:
$$\nabla\times\vec F = \left(0 - 0,\; 0 - 0,\; 3x^2 + 3y^2\right) = \left(0,0,3(x^2+y^2)\right).$$
Tomamos como superfície $S$ a parte do plano $z = 1 - x - y$ dentro do cilindro, orientada para cima (compatível com o sentido anti-horário visto de cima). Para um gráfico $z = g(x,y)$ com normal para cima, $\vec N = (-g_x, -g_y, 1) = (1,1,1)$, e
$$\iint_S(\nabla\times\vec F)\cdot d\vec S = \iint_{D}\left(0,0,3(x^2+y^2)\right)\cdot(1,1,1)\,dA = \iint_{x^2+y^2\le1}3(x^2+y^2)\,dA.$$
Em polares:
$$3\int_0^{2\pi}\!\int_0^1 r^2\cdot r\,dr\,d\theta = 3\cdot2\pi\cdot\frac14 = \frac{3\pi}{2}.$$$q$, $q$$\dfrac{3\pi}{2}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Calcula o rotacional (0, 0, 3x² + 3y²)","pontos":2.5},{"id":"c2","item":null,"descricao":"Escolhe a superfície (parte do plano) e a orientação compatível com a curva","pontos":2},{"id":"c3","item":null,"descricao":"Monta o fluxo do rotacional com o vetor normal (1, 1, 1)","pontos":2.5},{"id":"c4","item":null,"descricao":"Integra em polares sobre o disco e obtém 3π/2","pontos":3}]$q$::jsonb, $q$dificil$q$, $q$Circulação numa curva de interseção$q$,
       null, null, null, null,
       20, null, '1fa5bcdd23d8b58b'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Teorema de Stokes$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Use o Teorema da Divergência para calcular o fluxo para fora de $\vec F(x,y,z) = \left(x^3, y^3, z^3\right)$ através da esfera $x^2+y^2+z^2 = a^2$.$q$, $q$$\nabla\cdot\vec F = 3x^2 + 3y^2 + 3z^2 = 3\rho^2$. Pelo Teorema de Gauss, o fluxo é a integral da divergência na bola $B$:
$$\iint_S\vec F\cdot\vec n\,dS = \iiint_B 3\rho^2\,dV = \int_0^{2\pi}\!\int_0^{\pi}\!\int_0^a 3\rho^2\cdot\rho^2\sin\phi\,d\rho\,d\phi\,d\theta$$
$$= 3\cdot2\pi\cdot2\cdot\frac{a^5}{5} = \frac{12\pi a^5}{5}.$$$q$, $q$$\dfrac{12\pi a^5}{5}$$q$,
       $q$[{"id":"c1","item":null,"descricao":"Calcula a divergência 3(x² + y² + z²)","pontos":2.5},{"id":"c2","item":null,"descricao":"Aplica o Teorema de Gauss trocando o fluxo pela integral tripla na bola","pontos":2},{"id":"c3","item":null,"descricao":"Monta a integral em esféricas com ρ² sen φ","pontos":2.5},{"id":"c4","item":null,"descricao":"Obtém 12πa⁵/5","pontos":3}]$q$::jsonb, $q$medio$q$, $q$Fluxo através de esfera$q$,
       null, null, null, null,
       15, null, '4f6fecaadc7d2dc3'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Teorema de Gauss$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma pedra é lançada do alto de um penhasco de $45$ m de altura com velocidade de $20$ m/s, formando $37^\circ$ **acima** da horizontal. Use $g = 10$ m/s², $\sin37^\circ = 0{,}6$ e $\cos 37^\circ = 0{,}8$.

(a) Quanto tempo a pedra leva até atingir o solo abaixo do penhasco?

(b) A que distância horizontal da base do penhasco ela cai?

(c) Com que velocidade (módulo e direção) ela chega ao solo?$q$, $q$Componentes iniciais: $v_{0x} = 20\cdot0{,}8 = 16$ m/s, $v_{0y} = 20\cdot0{,}6 = 12$ m/s (para cima). Origem no topo do penhasco, eixo $y$ para cima; o solo está em $y = -45$ m.

**(a)**
$$-45 = 12t - 5t^2 \;\Rightarrow\; 5t^2 - 12t - 45 = 0 \;\Rightarrow\; t = \frac{12 + \sqrt{144 + 900}}{10} = \frac{12 + \sqrt{1044}}{10} \approx \frac{12 + 32{,}3}{10} \approx 4{,}43\ \text{s}.$$
(A raiz negativa não tem sentido físico.)

**(b)** $x = v_{0x}\,t = 16\cdot4{,}43 \approx 71$ m.

**(c)** $v_x = 16$ m/s (constante). $v_y = 12 - 10\cdot4{,}43 \approx -32{,}3$ m/s. Então
$$|v| = \sqrt{16^2 + 32{,}3^2} \approx 36\ \text{m/s},\qquad \tan\theta = \frac{32{,}3}{16} \approx 2{,}02 \Rightarrow \theta \approx 64^\circ$$
abaixo da horizontal. (Confere por energia: $v^2 = 20^2 + 2\cdot10\cdot45 = 1300$, $v \approx 36$ m/s.)$q$, $q$(a) $t \approx 4{,}4$ s  (b) $x \approx 71$ m  (c) $|v| \approx 36$ m/s, cerca de $64^\circ$ abaixo da horizontal$q$,
       $q$[{"id":"c1","item":null,"descricao":"Decompõe a velocidade inicial: 16 m/s e 12 m/s","pontos":1.5},{"id":"c2","item":"a","descricao":"Monta a equação do movimento vertical com o solo em −45 m","pontos":2},{"id":"c3","item":"a","descricao":"Resolve a equação do 2º grau escolhendo a raiz positiva (≈ 4,4 s)","pontos":1.5},{"id":"c4","item":"b","descricao":"Calcula o alcance ≈ 71 m usando o MU horizontal","pontos":1.5},{"id":"c5","item":"c","descricao":"Calcula v_y final e o módulo ≈ 36 m/s (ou por energia)","pontos":2},{"id":"c6","item":"c","descricao":"Dá a direção ≈ 64° abaixo da horizontal","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Lançamento oblíquo de um penhasco$q$,
       null, null, null, null,
       20, null, 'b363e034386d2906'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Cinemática em Duas Dimensões$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um bloco $A$ de $4$ kg está sobre uma mesa horizontal com coeficiente de atrito cinético $\mu_c = 0{,}25$. Ele está ligado por um fio ideal, que passa por uma polia ideal na borda da mesa, a um bloco $B$ de $2$ kg pendurado. O sistema parte do repouso. Use $g = 10$ m/s².

(a) Faça os diagramas de corpo livre de $A$ e $B$.

(b) Calcule a aceleração do sistema e a tração no fio.

(c) Qual o menor coeficiente de atrito **estático** que manteria o sistema em repouso?$q$, $q$**(a)** Em $A$: peso $40$ N para baixo, normal $N = 40$ N para cima, tração $T$ para a polia, atrito cinético $f = \mu_c N = 10$ N oposto ao movimento. Em $B$: peso $20$ N para baixo e tração $T$ para cima.

**(b)** Como $m_Bg = 20$ N é maior que o atrito máximo de $10$ N, o sistema se move ($B$ desce). Segunda lei:
$$A:\; T - 10 = 4a \qquad B:\; 20 - T = 2a.$$
Somando: $10 = 6a \Rightarrow a = \frac53 \approx 1{,}67$ m/s². Então $T = 20 - 2\cdot\frac53 = \frac{50}{3}\approx16{,}7$ N.

(Note que $T < m_Bg$: se a tração fosse igual ao peso de $B$, ele não aceleraria.)

**(c)** Em repouso, $T = m_Bg = 20$ N e o atrito estático em $A$ precisa equilibrar $20$ N:
$$\mu_e\cdot40 \ge 20 \;\Rightarrow\; \mu_e \ge 0{,}5.$$$q$, $q$(b) $a = \tfrac53 \approx 1{,}67$ m/s², $T \approx 16{,}7$ N  (c) $\mu_e = 0{,}5$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Diagramas corretos, com atrito em A e a mesma tração nos dois blocos","pontos":2},{"id":"c2","item":"b","descricao":"Escreve a 2ª lei para cada bloco com o sinal correto","pontos":2.5},{"id":"c3","item":"b","descricao":"Obtém a ≈ 1,67 m/s²","pontos":1.5},{"id":"c4","item":"b","descricao":"Obtém T ≈ 16,7 N","pontos":1.5},{"id":"c5","item":"c","descricao":"Iguala o atrito estático máximo a m_B g e obtém μe = 0,5","pontos":2.5}]$q$::jsonb, $q$medio$q$, $q$Blocos ligados com atrito$q$,
       null, null, null, null,
       20, null, '8c41ee506e206dad'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Dinâmica do Movimento Retilíneo$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma curva de raio $R = 50$ m é inclinada de um ângulo $\theta$ em relação à horizontal.

(a) Mostre que, sem atrito, a velocidade com que um carro faz a curva com segurança é $v_0 = \sqrt{Rg\tan\theta}$. Calcule $\theta$ para $v_0 = 15$ m/s.

(b) Agora suponha atrito com $\mu_e = 0{,}4$ e a inclinação do item (a). Mostre que a velocidade **máxima** é
$$v_{\max} = \sqrt{Rg\,\frac{\sin\theta + \mu_e\cos\theta}{\cos\theta - \mu_e\sin\theta}}$$
e calcule-a. Use $g = 10$ m/s².$q$, $q$**(a)** Sem atrito, atuam o peso $mg$ e a normal $N$, perpendicular à pista. A resultante deve ser horizontal e centrípeta:
$$N\cos\theta = mg,\qquad N\sin\theta = \frac{mv_0^2}{R}.$$
Dividindo: $\tan\theta = \frac{v_0^2}{Rg}$, isto é, $v_0 = \sqrt{Rg\tan\theta}$. Com os dados: $\tan\theta = \frac{225}{500} = 0{,}45$, $\theta \approx 24{,}2^\circ$.

**(b)** Na velocidade máxima o carro tende a escorregar para fora, então o atrito aponta para baixo ao longo da pista, com $f = \mu_eN$:
$$\text{vertical: } N\cos\theta - \mu_eN\sin\theta = mg,$$
$$\text{horizontal: } N\sin\theta + \mu_eN\cos\theta = \frac{mv^2}{R}.$$
Dividindo:
$$\frac{v^2}{Rg} = \frac{\sin\theta + \mu_e\cos\theta}{\cos\theta - \mu_e\sin\theta}.$$
Dividindo numerador e denominador por $\cos\theta$: $\frac{\tan\theta+\mu_e}{1 - \mu_e\tan\theta} = \frac{0{,}45 + 0{,}4}{1 - 0{,}18} = \frac{0{,}85}{0{,}82} \approx 1{,}04$. Então
$$v_{\max} = \sqrt{500\cdot1{,}04} \approx 22{,}8\ \text{m/s}.$$$q$, $q$(a) $\tan\theta = 0{,}45$, $\theta \approx 24^\circ$  (b) $v_{\max} \approx 23$ m/s$q$,
       $q$[{"id":"c1","item":"a","descricao":"Diagrama com peso e normal; resultante horizontal centrípeta","pontos":2},{"id":"c2","item":"a","descricao":"Deduz tg θ = v²/(Rg) e calcula θ ≈ 24°","pontos":2},{"id":"c3","item":"b","descricao":"Identifica que o atrito aponta para baixo da pista na velocidade máxima","pontos":2},{"id":"c4","item":"b","descricao":"Escreve as equações vertical e horizontal com o atrito decomposto","pontos":2},{"id":"c5","item":"b","descricao":"Deduz a expressão e calcula v_max ≈ 23 m/s","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Curva compensada$q$,
       null, null, null, null,
       20, null, '48d823c1cc2fde94'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Dinâmica do Movimento no Plano$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um pequeno bloco de massa $m$ é solto do repouso a uma altura $h$ numa rampa sem atrito. No fim da rampa ele percorre um trecho horizontal de comprimento $d = 2$ m com coeficiente de atrito cinético $\mu = 0{,}2$ e, em seguida, entra num looping circular sem atrito de raio $R = 0{,}5$ m.

(a) Qual a velocidade mínima no topo do looping para que o bloco não perca contato com a pista?

(b) Qual a altura mínima $h$ de onde o bloco deve ser solto?

(c) Com essa altura mínima, qual a força normal no ponto mais **baixo** do looping, em função de $mg$?$q$, $q$**(a)** No topo, a resultante centrípeta é $N + mg = \frac{mv^2}{R}$. No limite de perder contato, $N = 0$:
$$v_{\text{topo}}^2 = gR.$$

**(b)** Pelo teorema trabalho–energia, do ponto de soltura até o topo do looping (altura $2R$), só o atrito do trecho horizontal dissipa energia, $W_{at} = -\mu mgd$:
$$mgh - \mu mg d = mg(2R) + \tfrac12 m v_{\text{topo}}^2 = 2mgR + \tfrac12 mgR.$$
$$h_{\min} = \frac52R + \mu d = 1{,}25 + 0{,}4 = 1{,}65\ \text{m}.$$

**(c)** No ponto mais baixo, pela conservação de energia no looping (sem atrito):
$$\tfrac12mv_b^2 = \tfrac12mv_{\text{topo}}^2 + mg(2R) \Rightarrow v_b^2 = gR + 4gR = 5gR.$$
$$N - mg = \frac{mv_b^2}{R} = 5mg \;\Rightarrow\; N = 6mg.$$$q$, $q$(a) $v_{\text{topo}} = \sqrt{gR}$  (b) $h_{\min} = \tfrac52R + \mu d = 1{,}65$ m  (c) $N = 6mg$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Aplica a condição N = 0 no topo e obtém v² = gR","pontos":2},{"id":"c2","item":"b","descricao":"Inclui o trabalho do atrito −μmgd no balanço de energia","pontos":2.5},{"id":"c3","item":"b","descricao":"Obtém h_min = 5R/2 + μd = 1,65 m","pontos":2},{"id":"c4","item":"c","descricao":"Calcula v² no ponto mais baixo = 5gR","pontos":1.5},{"id":"c5","item":"c","descricao":"Aplica a 2ª lei radial e obtém N = 6mg","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Looping com atrito no trecho reto$q$,
       null, null, null, null,
       20, null, 'e68bc2a78b11f379'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Energia$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma bala de $10$ g atinge um bloco de madeira de $2{,}0$ kg pendurado por fios leves e fica alojada nele. O conjunto sobe até $h = 5{,}0$ cm acima da posição inicial. Use $g = 10$ m/s².

(a) Determine a velocidade da bala antes do impacto. Explique claramente **quais grandezas se conservam em cada etapa** do processo e por quê.

(b) Que fração da energia cinética inicial da bala é dissipada na colisão?$q$, $q$**Etapa 1 – colisão (instantânea):** os fios ficam verticais durante o impacto, então não há força horizontal externa e o **momento linear** horizontal se conserva. A energia cinética **não** se conserva (colisão perfeitamente inelástica: deformação, calor).
$$mv = (m+M)V.$$

**Etapa 2 – subida:** só peso e tração atuam, e a tração não realiza trabalho (perpendicular ao movimento). A **energia mecânica** se conserva; o momento não (o peso e a tração têm resultante não nula).
$$\tfrac12(m+M)V^2 = (m+M)gh \Rightarrow V = \sqrt{2gh} = \sqrt{2\cdot10\cdot0{,}05} = 1{,}0\ \text{m/s}.$$

**(a)**
$$v = \frac{m+M}{m}\,V = \frac{2{,}01}{0{,}01}\cdot1{,}0 = 201\ \text{m/s}.$$

**(b)** $K_i = \tfrac12mv^2$ e $K_f = \tfrac12(m+M)V^2$. Usando $V = \frac{mv}{m+M}$:
$$\frac{K_f}{K_i} = \frac{m}{m+M}\quad\Rightarrow\quad \text{fração dissipada} = \frac{M}{m+M} = \frac{2}{2{,}01}\approx 0{,}995.$$
Cerca de $99{,}5\%$ da energia da bala vira calor e deformação.$q$, $q$(a) $v \approx 201$ m/s  (b) cerca de $99{,}5\%$, isto é, $\tfrac{M}{m+M}$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Justifica conservação do momento na colisão (e não da energia cinética)","pontos":2},{"id":"c2","item":"a","descricao":"Justifica conservação da energia mecânica na subida (e não do momento)","pontos":2},{"id":"c3","item":"a","descricao":"Calcula V = √(2gh) = 1,0 m/s","pontos":1.5},{"id":"c4","item":"a","descricao":"Obtém v ≈ 201 m/s","pontos":1.5},{"id":"c5","item":"b","descricao":"Calcula a razão K_f/K_i = m/(m+M) e a fração dissipada ≈ 99,5%","pontos":3}]$q$::jsonb, $q$dificil$q$, $q$Pêndulo balístico$q$,
       null, null, null, null,
       20, null, '556e3d576e4249fa'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Impulso e Momento Linear$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um cilindro maciço e uniforme ($I = \tfrac12MR^2$) parte do repouso e **rola sem deslizar** descendo um plano inclinado de ângulo $\theta$ e altura $h$.

(a) Usando conservação de energia, mostre que a velocidade do centro de massa na base é $v = \sqrt{\tfrac43gh}$.

(b) Usando as leis de Newton para translação e rotação, encontre a aceleração do centro de massa e a força de atrito.

(c) Qual o menor coeficiente de atrito estático para que o rolamento seja sem deslizamento?

(d) O atrito realiza trabalho neste movimento? Justifique.$q$, $q$**(a)** A energia cinética tem parte de translação e de rotação, com $\omega = v/R$:
$$Mgh = \tfrac12Mv^2 + \tfrac12\cdot\tfrac12MR^2\cdot\frac{v^2}{R^2} = \tfrac34Mv^2 \;\Rightarrow\; v = \sqrt{\tfrac43gh}.$$

**(b)** Translação ao longo do plano: $Mg\sin\theta - f = Ma$. Rotação em torno do CM: $fR = I\alpha = \tfrac12MR^2\cdot\frac aR \Rightarrow f = \tfrac12Ma$. Substituindo:
$$Mg\sin\theta = \tfrac32Ma \;\Rightarrow\; a = \tfrac23g\sin\theta,\qquad f = \tfrac13Mg\sin\theta.$$

**(c)** O atrito é estático: $f \le \mu_eN = \mu_eMg\cos\theta$. Logo
$$\tfrac13Mg\sin\theta \le \mu_eMg\cos\theta \;\Rightarrow\; \mu_e \ge \tfrac13\tan\theta.$$

**(d)** Não. No rolamento sem deslizamento o ponto de contato está instantaneamente em repouso, então a força de atrito não desloca seu ponto de aplicação e não realiza trabalho. Por isso a energia mecânica se conserva no item (a), mesmo havendo atrito.$q$, $q$(a) $v = \sqrt{4gh/3}$  (b) $a = \tfrac23g\sin\theta$, $f = \tfrac13Mg\sin\theta$  (c) $\mu_e \ge \tfrac13\tan\theta$  (d) Não: o ponto de contato tem velocidade nula.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Inclui a energia de rotação com ω = v/R e obtém v = √(4gh/3)","pontos":2.5},{"id":"c2","item":"b","descricao":"Escreve as equações de translação e de rotação corretamente","pontos":2},{"id":"c3","item":"b","descricao":"Obtém a = (2/3)g sen θ e f = (1/3)Mg sen θ","pontos":2},{"id":"c4","item":"c","descricao":"Impõe f ≤ μe N e obtém μe ≥ (1/3) tg θ","pontos":2},{"id":"c5","item":"d","descricao":"Explica que o atrito não trabalha porque o ponto de contato está em repouso","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$Rolamento sem deslizamento$q$,
       null, null, null, null,
       20, null, '5ffb76d059047514'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Rotação de Corpo Rígido$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um satélite de massa $m$ está em órbita circular de raio $r$ em torno da Terra (massa $M$).

(a) Mostre que a velocidade orbital é $v = \sqrt{GM/r}$ e que a energia mecânica total é $E = -\dfrac{GMm}{2r}$.

(b) Quanto trabalho os motores precisam realizar para levar o satélite da órbita de raio $r$ para a órbita de raio $2r$?

(c) Na nova órbita, a velocidade do satélite é maior ou menor? Por que isso não contradiz o fato de os motores terem fornecido energia?$q$, $q$**(a)** A gravidade é a força centrípeta:
$$\frac{GMm}{r^2} = \frac{mv^2}{r} \;\Rightarrow\; v^2 = \frac{GM}{r}.$$
Então $K = \tfrac12mv^2 = \frac{GMm}{2r}$ e $U = -\frac{GMm}{r}$, de modo que
$$E = K + U = -\frac{GMm}{2r}.$$

**(b)**
$$W = E(2r) - E(r) = -\frac{GMm}{4r} + \frac{GMm}{2r} = \frac{GMm}{4r}.$$

**(c)** $v' = \sqrt{GM/2r} = v/\sqrt2$: **menor**. Não há contradição: $K$ caiu de $\frac{GMm}{2r}$ para $\frac{GMm}{4r}$ (variação $-\frac{GMm}{4r}$), mas $U$ subiu de $-\frac{GMm}{r}$ para $-\frac{GMm}{2r}$ (variação $+\frac{GMm}{2r}$). O saldo é $+\frac{GMm}{4r}$, exatamente o trabalho dos motores.$q$, $q$(b) $W = \dfrac{GMm}{4r}$  (c) Menor ($v$ cai por $\sqrt2$): a energia potencial sobe o dobro do que a cinética cai.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Iguala a força gravitacional à centrípeta e obtém v = √(GM/r)","pontos":2},{"id":"c2","item":"a","descricao":"Calcula K e U e obtém E = −GMm/(2r)","pontos":2},{"id":"c3","item":"b","descricao":"Calcula W = ΔE = GMm/(4r)","pontos":2.5},{"id":"c4","item":"c","descricao":"Conclui que a velocidade diminui (fator √2)","pontos":1.5},{"id":"c5","item":"c","descricao":"Explica pelo balanço ΔK < 0 e ΔU > 0 com soma igual ao trabalho","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Órbita circular e energia$q$,
       null, null, null, null,
       20, null, 'bcbbafe59a54c153'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Gravitação$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um bloco de $0{,}5$ kg preso a uma mola de constante $k = 200$ N/m oscila sem atrito numa superfície horizontal. Em $t = 0$ ele está em $x = 0{,}03$ m, movendo-se no sentido **negativo** com velocidade de $0{,}8$ m/s.

(a) Calcule a frequência angular e o período.

(b) Determine a amplitude e a fase inicial, escrevendo $x(t) = A\cos(\omega t + \varphi)$.

(c) Qual a velocidade máxima do bloco e em que posição a energia cinética é igual à potencial?$q$, $q$**(a)** $\omega = \sqrt{k/m} = \sqrt{400} = 20$ rad/s e $T = \frac{2\pi}{\omega} = \frac{\pi}{10}\approx0{,}314$ s.

**(b)** Pela energia (ou por $A^2 = x_0^2 + (v_0/\omega)^2$):
$$A = \sqrt{0{,}03^2 + \left(\frac{0{,}8}{20}\right)^2} = \sqrt{0{,}0009 + 0{,}0016} = 0{,}05\ \text{m}.$$
Com $x(0) = A\cos\varphi = 0{,}03 \Rightarrow \cos\varphi = 0{,}6$ e $v(0) = -A\omega\sin\varphi = -0{,}8 \Rightarrow \sin\varphi = 0{,}8 > 0$. Logo $\varphi = \arctan\frac43 \approx 0{,}93$ rad (primeiro quadrante — o sinal do seno é o que decide entre $\pm0{,}93$).

**(c)** $v_{\max} = A\omega = 0{,}05\cdot20 = 1{,}0$ m/s. Com $K = U$, cada uma vale metade da energia total: $\tfrac12kx^2 = \tfrac14kA^2 \Rightarrow x = \pm\frac{A}{\sqrt2}\approx\pm0{,}035$ m.$q$, $q$(a) $\omega = 20$ rad/s, $T = \tfrac{\pi}{10} \approx 0{,}31$ s  (b) $A = 0{,}05$ m, $\varphi = \arccos(0{,}6) \approx 0{,}93$ rad  (c) $v_{\max} = 1{,}0$ m/s; $x = \pm A/\sqrt2 \approx \pm0{,}035$ m$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula ω = 20 rad/s e T = π/10 s","pontos":2},{"id":"c2","item":"b","descricao":"Obtém A = 0,05 m usando x₀ e v₀","pontos":2.5},{"id":"c3","item":"b","descricao":"Determina φ usando o sinal da velocidade para escolher o quadrante","pontos":2.5},{"id":"c4","item":"c","descricao":"Calcula v_max = 1,0 m/s","pontos":1},{"id":"c5","item":"c","descricao":"Obtém x = ±A/√2 para K = U","pontos":2}]$q$::jsonb, $q$medio$q$, $q$MHS com condições iniciais$q$,
       null, null, null, null,
       20, null, '52d4821c8d56b6a6'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Oscilações$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma carga $q_1 = +4\,\mu\text{C}$ está em $x = 0$ e uma carga $q_2 = -1\,\mu\text{C}$ está em $x = 0{,}3$ m, ambas fixas.

(a) Em que ponto do eixo $x$ uma terceira carga $q_3$ ficaria em equilíbrio (força resultante nula)? Justifique por que não pode ser entre as cargas nem à esquerda de $q_1$.

(b) Esse equilíbrio é estável ou instável para deslocamentos ao longo do eixo $x$, se $q_3 > 0$?$q$, $q$**(a)** O campo resultante precisa ser nulo no ponto (aí a força em qualquer $q_3$ é nula).
- **Entre as cargas:** o campo de $q_1$ (positiva) aponta para a direita e o de $q_2$ (negativa) também aponta para a direita, em direção a ela. Somam, não anulam.
- **À esquerda de $q_1$:** está mais perto da carga de maior módulo, então $|E_1| > |E_2|$ sempre.
- **À direita de $q_2$, em $x > 0{,}3$:** os campos têm sentidos opostos e a carga menor está mais perto, então pode anular:
$$\frac{k\cdot4}{x^2} = \frac{k\cdot1}{(x-0{,}3)^2} \;\Rightarrow\; 2(x - 0{,}3) = x \;\Rightarrow\; x = 0{,}6\ \text{m}.$$

**(b)** Para $x > 0{,}3$, compare os módulos $E_1 \propto \frac{4}{x^2}$ (para a direita) e $E_2 \propto \frac{1}{(x-0{,}3)^2}$ (para a esquerda, rumo a $q_2$).
- Um pouco **à direita** do ponto (ex.: $x = 1$): $4 > \frac{1}{0{,}49}\approx 2{,}04$, o campo resultante aponta para a direita e empurra $q_3 > 0$ para mais longe.
- Um pouco **à esquerda** (ex.: $x = 0{,}5$): $16 < 25$, o campo aponta para a esquerda e puxa $q_3$ para mais perto de $q_2$, também para longe do ponto.

Nos dois lados a força afasta $q_3$ do equilíbrio: ele é **instável** ao longo do eixo. (Para $q_3 < 0$ as forças se invertem e o equilíbrio ao longo do eixo passa a ser estável.)$q$, $q$(a) $x = 0{,}6$ m  (b) Instável: deslocada para qualquer lado, a carga é empurrada para longe do ponto.$q$,
       $q$[{"id":"c1","item":"a","descricao":"Descarta a região entre as cargas (campos no mesmo sentido)","pontos":2},{"id":"c2","item":"a","descricao":"Descarta a região à esquerda de q₁ (carga maior mais próxima)","pontos":2},{"id":"c3","item":"a","descricao":"Iguala os módulos dos campos e obtém x = 0,6 m","pontos":3},{"id":"c4","item":"b","descricao":"Analisa a força para pequenos deslocamentos dos dois lados e conclui corretamente (instável para q₃ > 0)","pontos":3}]$q$::jsonb, $q$medio$q$, $q$Ponto de equilíbrio entre duas cargas$q$,
       null, null, null, null,
       15, null, 'c9d22d8e1eb4da89'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$A Lei de Coulomb$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma esfera isolante de raio $R$ tem densidade volumétrica de carga que cresce com a distância ao centro:
$$\rho(r) = \rho_0\,\frac{r}{R},\qquad 0 \le r \le R.$$

(a) Calcule a carga total $Q$ da esfera em função de $\rho_0$ e $R$.

(b) Use a Lei de Gauss para obter o módulo do campo elétrico $E(r)$ dentro ($r < R$) e fora ($r > R$) da esfera.

(c) Onde o campo é máximo? Esboce $E \times r$.$q$, $q$**(a)** A densidade varia com $r$, então somamos cascas de volume $4\pi r^2dr$:
$$Q = \int_0^R \rho_0\frac rR\,4\pi r^2\,dr = \frac{4\pi\rho_0}{R}\cdot\frac{R^4}{4} = \pi\rho_0R^3.$$

**(b)** Pela simetria esférica, $\vec E$ é radial e tem o mesmo módulo numa superfície gaussiana esférica de raio $r$: $\oint\vec E\cdot d\vec A = E\cdot4\pi r^2$.

*Dentro:* a carga envolvida é
$$q(r) = \int_0^r\rho_0\frac{s}{R}4\pi s^2\,ds = \frac{\pi\rho_0r^4}{R},\qquad E\cdot4\pi r^2 = \frac{\pi\rho_0r^4}{\varepsilon_0R} \Rightarrow E = \frac{\rho_0r^2}{4\varepsilon_0R}.$$

*Fora:* envolve toda a carga, $E\cdot4\pi r^2 = \frac{\pi\rho_0R^3}{\varepsilon_0} \Rightarrow E = \frac{\rho_0R^3}{4\varepsilon_0r^2}$ (igual ao de uma carga pontual $Q$).

**(c)** Dentro $E$ cresce como $r^2$; fora decai como $1/r^2$. Em $r = R$ as duas expressões dão $\frac{\rho_0R}{4\varepsilon_0}$ (o campo é contínuo), e esse é o máximo.$q$, $q$(a) $Q = \pi\rho_0R^3$  (b) $E = \dfrac{\rho_0r^2}{4\varepsilon_0R}$ dentro; $E = \dfrac{\rho_0R^3}{4\varepsilon_0r^2}$ fora  (c) máximo em $r = R$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Integra a densidade em cascas esféricas (não multiplica ρ pelo volume)","pontos":2},{"id":"c2","item":"a","descricao":"Obtém Q = πρ₀R³","pontos":1},{"id":"c3","item":"b","descricao":"Escolhe a gaussiana esférica e justifica E constante sobre ela por simetria","pontos":1.5},{"id":"c4","item":"b","descricao":"Calcula a carga envolvida q(r) = πρ₀r⁴/R e obtém E interno","pontos":2.5},{"id":"c5","item":"b","descricao":"Obtém o campo externo","pontos":1.5},{"id":"c6","item":"c","descricao":"Conclui que o máximo é em r = R, com o esboço (crescendo como r², decaindo como 1/r²)","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$Esfera com densidade não uniforme$q$,
       null, null, null, null,
       20, null, 'd25aa75d8b12f030'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$A Lei de Gauss$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um anel fino de raio $a$ tem carga $Q > 0$ uniformemente distribuída.

(a) Calcule o potencial elétrico $V(z)$ num ponto do eixo do anel, a uma distância $z$ do centro.

(b) A partir de $V(z)$, obtenha o campo elétrico no eixo e determine em que ponto do eixo ele é máximo.

(c) Uma partícula de massa $m$ e carga $q > 0$ é solta do repouso no eixo, em $z = \sqrt3\,a$. Com que velocidade ela chega muito longe do anel?$q$, $q$**(a)** Todo elemento $dq$ do anel está à mesma distância $\sqrt{a^2+z^2}$ do ponto. Como o potencial é escalar, basta somar:
$$V(z) = \int\frac{k\,dq}{\sqrt{a^2+z^2}} = \frac{kQ}{\sqrt{a^2+z^2}}.$$

**(b)** Por simetria só existe a componente $z$:
$$E_z = -\frac{dV}{dz} = \frac{kQz}{(a^2+z^2)^{3/2}}.$$
Derivando em relação a $z$: $\frac{dE_z}{dz} = kQ\frac{(a^2+z^2) - 3z^2}{(a^2+z^2)^{5/2}} = 0 \Rightarrow a^2 = 2z^2 \Rightarrow z = \pm\frac{a}{\sqrt2}$ (no centro e no infinito o campo é nulo).

**(c)** Só a força elétrica (conservativa) trabalha. Em $z = \sqrt3a$, $\sqrt{a^2+3a^2} = 2a$, e $V(\infty) = 0$:
$$qV(\sqrt3a) = \tfrac12mv^2 \;\Rightarrow\; \frac{kQq}{2a} = \frac12mv^2 \;\Rightarrow\; v = \sqrt{\frac{kQq}{ma}}.$$$q$, $q$(a) $V = \dfrac{kQ}{\sqrt{a^2+z^2}}$  (b) $E_z = \dfrac{kQz}{(a^2+z^2)^{3/2}}$, máximo em $z = \pm\dfrac{a}{\sqrt2}$  (c) $v = \sqrt{\dfrac{kQq}{ma}}$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Usa que todos os dq estão à mesma distância e obtém V(z)","pontos":2.5},{"id":"c2","item":"b","descricao":"Obtém E_z = −dV/dz corretamente","pontos":2},{"id":"c3","item":"b","descricao":"Encontra o máximo em z = a/√2","pontos":2},{"id":"c4","item":"c","descricao":"Aplica conservação de energia com V(∞) = 0","pontos":2},{"id":"c5","item":"c","descricao":"Obtém v = √(kQq/(ma))","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Anel carregado: potencial, campo e energia$q$,
       null, null, null, null,
       20, null, 'f99599c502c7da98'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Potencial Elétrico$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um capacitor de placas paralelas tem área $A$ e separação $d$. Um dielétrico de constante $\kappa$ é inserido de duas maneiras diferentes:

(a) uma placa de dielétrico de espessura $d/2$ cobrindo **toda a área**, encostada numa das placas;

(b) um bloco de dielétrico de espessura $d$ cobrindo **metade da área**.

Calcule a capacitância em cada caso, explicando qual associação (série ou paralelo) modela cada um.

(c) Mostre que, para qualquer $\kappa > 1$, a configuração (b) tem capacitância maior que a (a).$q$, $q$Seja $C_0 = \frac{\varepsilon_0A}{d}$.

**(a)** As duas camadas (ar e dielétrico) estão uma depois da outra entre as placas: a mesma carga atravessa as duas e as tensões se somam, então é **série** de dois capacitores de espessura $d/2$:
$$C_{\text{ar}} = \frac{\varepsilon_0A}{d/2} = 2C_0,\qquad C_{\kappa} = 2\kappa C_0,\qquad \frac1{C_a} = \frac{1}{2C_0} + \frac{1}{2\kappa C_0} \Rightarrow C_a = \frac{2\kappa}{1+\kappa}C_0.$$

**(b)** As duas metades estão lado a lado, sujeitas à **mesma tensão** entre as placas: **paralelo** de dois capacitores de área $A/2$:
$$C_b = \frac{\varepsilon_0(A/2)}{d} + \frac{\kappa\varepsilon_0(A/2)}{d} = \frac{1+\kappa}{2}C_0.$$

**(c)**
$$C_b > C_a \iff \frac{1+\kappa}{2} > \frac{2\kappa}{1+\kappa} \iff (1+\kappa)^2 > 4\kappa \iff (\kappa - 1)^2 > 0,$$
verdadeiro para todo $\kappa\neq1$. (Ex.: $\kappa = 3$ dá $C_a = 1{,}5C_0$ e $C_b = 2C_0$.)$q$, $q$(a) $C_a = \dfrac{2\kappa}{1+\kappa}\cdot\dfrac{\varepsilon_0A}{d}$  (b) $C_b = \dfrac{1+\kappa}{2}\cdot\dfrac{\varepsilon_0A}{d}$  (c) $(1+\kappa)^2 > 4\kappa \iff (\kappa-1)^2 > 0$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Identifica a configuração (a) como série, com justificativa","pontos":2},{"id":"c2","item":"a","descricao":"Calcula C_a = 2κC₀/(1+κ)","pontos":2},{"id":"c3","item":"b","descricao":"Identifica a configuração (b) como paralelo, com justificativa","pontos":2},{"id":"c4","item":"b","descricao":"Calcula C_b = (1+κ)C₀/2","pontos":1.5},{"id":"c5","item":"c","descricao":"Reduz a desigualdade a (κ − 1)² > 0","pontos":2.5}]$q$::jsonb, $q$dificil$q$, $q$Dielétrico preenchendo metade do capacitor$q$,
       null, null, null, null,
       20, null, '36fd1d069c4f110e'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Capacitores e Capacitância$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Dois nós, $a$ (em cima) e $b$ (em baixo), são ligados por três ramos em paralelo:
- ramo 1: bateria ideal $\varepsilon_1 = 12$ V em série com $R_1 = 2\,\Omega$, com o polo positivo voltado para $a$;
- ramo 2: bateria ideal $\varepsilon_2 = 6$ V em série com $R_2 = 4\,\Omega$, também com o polo positivo voltado para $a$;
- ramo 3: só o resistor $R_3 = 6\,\Omega$.

(a) Determine a diferença de potencial $V_a - V_b$.

(b) Encontre a corrente (módulo e sentido) em cada ramo.

(c) A bateria $\varepsilon_2$ está fornecendo ou recebendo energia? Qual a potência correspondente?$q$, $q$Seja $V = V_a - V_b$. Escrevendo cada corrente no sentido "subindo para $a$" nos ramos com bateria e "descendo" no resistor:
$$I_1 = \frac{12 - V}{2},\qquad I_2 = \frac{6 - V}{4},\qquad I_3 = \frac{V}{6}.$$

**(a)** Lei dos nós em $a$: o que chega sobe pelos ramos 1 e 2 e sai pelo ramo 3:
$$\frac{12-V}{2} + \frac{6-V}{4} = \frac V6.$$
Multiplicando por 12: $72 - 6V + 18 - 3V = 2V \Rightarrow 11V = 90 \Rightarrow V = \frac{90}{11}\approx8{,}18$ V.

**(b)**
$$I_1 = \frac{12 - 90/11}{2} = \frac{21}{11}\ \text{A},\quad I_2 = \frac{6 - 90/11}{4} = -\frac{6}{11}\ \text{A},\quad I_3 = \frac{15}{11}\ \text{A}.$$
O sinal negativo de $I_2$ quer dizer que a corrente no ramo 2 **desce**: entra pelo polo positivo da bateria 2. Confere: $\frac{21}{11} - \frac{6}{11} = \frac{15}{11}$.

**(c)** A corrente atravessa $\varepsilon_2$ do $+$ para o $-$: a bateria está sendo **carregada** (recebe energia), com potência $\varepsilon_2|I_2| = 6\cdot\frac{6}{11} = \frac{36}{11}\approx3{,}3$ W.$q$, $q$(a) $V_a - V_b = \tfrac{90}{11}\approx 8{,}18$ V  (b) $I_1 = \tfrac{21}{11}\approx1{,}91$ A subindo; $I_2 = \tfrac{6}{11}\approx0{,}55$ A **descendo** pela bateria 2; $I_3 = \tfrac{15}{11}\approx1{,}36$ A descendo  (c) recebendo, $\tfrac{36}{11}\approx3{,}3$ W$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escreve as correntes dos ramos em função da tensão entre os nós (ou monta as malhas)","pontos":2.5},{"id":"c2","item":"a","descricao":"Aplica a lei dos nós e obtém V = 90/11 V","pontos":2},{"id":"c3","item":"b","descricao":"Obtém as três correntes com valores corretos","pontos":2},{"id":"c4","item":"b","descricao":"Interpreta o sinal negativo de I₂ como corrente no sentido oposto","pontos":1.5},{"id":"c5","item":"c","descricao":"Conclui que a bateria 2 recebe energia, com potência ≈ 3,3 W","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Leis de Kirchhoff com bateria sendo carregada$q$,
       null, null, null, null,
       20, null, '079967edc9f666ad'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Circuitos de Corrente Contínua$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um capacitor de $C = 10\,\mu\text{F}$, inicialmente descarregado, é ligado em $t = 0$ a uma bateria ideal de $\varepsilon = 10$ V através de um resistor de $R = 100\,\text{k}\Omega$.

(a) Escreva $q(t)$ e $i(t)$ e calcule a constante de tempo.

(b) Quanto tempo leva para a tensão no capacitor chegar a $9$ V?

(c) Ao fim do carregamento, calcule a energia fornecida pela bateria, a energia armazenada no capacitor e a energia dissipada no resistor. Mostre, integrando $i^2R$, que a energia dissipada **não depende de $R$**.$q$, $q$**(a)** A malha dá $\varepsilon = iR + \frac qC$, com solução
$$q(t) = C\varepsilon\left(1 - e^{-t/\tau}\right),\qquad i(t) = \frac{dq}{dt} = \frac{\varepsilon}{R}e^{-t/\tau},\qquad \tau = RC = 10^5\cdot10^{-5} = 1\ \text{s}.$$

**(b)** $V_C = \varepsilon(1 - e^{-t/\tau}) = 9 \Rightarrow e^{-t/\tau} = 0{,}1 \Rightarrow t = \tau\ln 10 \approx 2{,}30$ s.

**(c)** Carga final $Q = C\varepsilon = 10^{-4}$ C.
- Bateria: $W = \varepsilon Q = C\varepsilon^2 = 10^{-5}\cdot100 = 1{,}0$ mJ.
- Capacitor: $U = \tfrac12C\varepsilon^2 = 0{,}5$ mJ.
- Resistor:
$$\int_0^\infty i^2R\,dt = \frac{\varepsilon^2}{R}\int_0^\infty e^{-2t/RC}\,dt = \frac{\varepsilon^2}{R}\cdot\frac{RC}{2} = \tfrac12C\varepsilon^2 = 0{,}5\ \text{mJ}.$$
O $R$ cancela: um resistor maior dissipa com corrente menor por mais tempo, e o total é sempre metade do que a bateria entrega.$q$, $q$(a) $\tau = RC = 1$ s  (b) $t = \tau\ln10 \approx 2{,}3$ s  (c) bateria $1{,}0$ mJ, capacitor $0{,}5$ mJ, resistor $0{,}5$ mJ ($=\tfrac12C\varepsilon^2$)$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escreve q(t) e i(t) corretos e τ = 1 s","pontos":2.5},{"id":"c2","item":"b","descricao":"Resolve 1 − e^(−t/τ) = 0,9 e obtém t ≈ 2,3 s","pontos":2},{"id":"c3","item":"c","descricao":"Calcula a energia da bateria (Cε²) e a do capacitor (Cε²/2)","pontos":2},{"id":"c4","item":"c","descricao":"Integra i²R e obtém Cε²/2, mostrando que R cancela","pontos":3.5}]$q$::jsonb, $q$dificil$q$, $q$Circuito RC e balanço de energia$q$,
       null, null, null, null,
       20, null, '0886557876b7e439'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Circuitos de Corrente Contínua$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um fio cilíndrico longo de raio $R$ conduz uma corrente $I$ distribuída uniformemente pela seção reta.

(a) Use a Lei de Ampère para obter o módulo de $\vec B$ a uma distância $r$ do eixo, para $r < R$ e para $r > R$.

(b) Em que distâncias do eixo o campo vale **metade** do seu valor máximo?

(c) Descreva a direção das linhas de campo e justifique a escolha da curva amperiana.$q$, $q$**(c) (simetria primeiro)** Pela simetria cilíndrica, $\vec B$ é tangente a circunferências centradas no eixo (regra da mão direita), com módulo que só depende de $r$. Por isso a amperiana é uma circunferência de raio $r$: nela $\vec B\parallel d\vec\ell$ e $|\vec B|$ é constante, então $\oint\vec B\cdot d\vec\ell = B\cdot2\pi r$.

**(a)** *Dentro:* a corrente envolvida é proporcional à área, $I_{\text{env}} = I\frac{r^2}{R^2}$:
$$B\cdot2\pi r = \mu_0I\frac{r^2}{R^2} \Rightarrow B = \frac{\mu_0Ir}{2\pi R^2}.$$
*Fora:* $I_{\text{env}} = I$, $B = \frac{\mu_0I}{2\pi r}$.

**(b)** O máximo é na superfície, $B_{\max} = \frac{\mu_0I}{2\pi R}$. Dentro, $B$ é linear em $r$: metade em $r = R/2$. Fora, $B\propto1/r$: metade em $r = 2R$.$q$, $q$(a) $B = \dfrac{\mu_0Ir}{2\pi R^2}$ dentro; $B = \dfrac{\mu_0I}{2\pi r}$ fora  (b) $r = R/2$ e $r = 2R$  (c) circunferências concêntricas ao eixo$q$,
       $q$[{"id":"c1","item":"c","descricao":"Justifica as linhas circulares e a escolha da amperiana circular","pontos":2},{"id":"c2","item":"a","descricao":"Calcula a corrente envolvida proporcional à área (Ir²/R²)","pontos":2.5},{"id":"c3","item":"a","descricao":"Obtém B interno e B externo","pontos":2.5},{"id":"c4","item":"b","descricao":"Identifica o máximo em r = R e as duas distâncias R/2 e 2R","pontos":3}]$q$::jsonb, $q$medio$q$, $q$Lei de Ampère num fio espesso$q$,
       null, null, null, null,
       15, null, 'a96c4c8e31b43e88'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$O Campo Magnético$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma barra condutora de massa $m$ e comprimento $L$ desliza sem atrito sobre dois trilhos horizontais ligados por um resistor $R$ (despreze as outras resistências). Há um campo magnético uniforme $B$ perpendicular ao plano dos trilhos. Em $t = 0$ a barra tem velocidade $v_0$ e nenhuma outra força atua além da magnética.

(a) Determine a fem induzida, a corrente e a força magnética sobre a barra quando sua velocidade é $v$. Use a Lei de Lenz para justificar o sentido da força.

(b) Obtenha $v(t)$.

(c) Qual a distância total percorrida pela barra até parar?

(d) Mostre que a energia total dissipada no resistor é igual à energia cinética inicial da barra.$q$, $q$**(a)** A área do circuito cresce a uma taxa $Lv$, então $|\varepsilon| = \frac{d\Phi}{dt} = BLv$ e $i = \frac{BLv}{R}$. A força na barra é $F = iLB = \frac{B^2L^2v}{R}$. Pela Lei de Lenz, a corrente induzida se opõe ao aumento de fluxo, e o efeito mecânico disso é **frear** a barra: a força é oposta a $\vec v$.

**(b)**
$$m\frac{dv}{dt} = -\frac{B^2L^2}{R}v \;\Rightarrow\; v(t) = v_0\,e^{-t/\tau},\qquad \tau = \frac{mR}{B^2L^2}.$$

**(c)**
$$x_{\text{total}} = \int_0^\infty v_0e^{-t/\tau}\,dt = v_0\tau = \frac{mv_0R}{B^2L^2}.$$
(A barra para "só no infinito", mas percorre uma distância finita.)

**(d)**
$$\int_0^\infty i^2R\,dt = \int_0^\infty\frac{B^2L^2v_0^2}{R}e^{-2t/\tau}\,dt = \frac{B^2L^2v_0^2}{R}\cdot\frac{\tau}{2} = \frac{B^2L^2v_0^2}{R}\cdot\frac{mR}{2B^2L^2} = \frac12mv_0^2.$$
Toda a energia cinética vira calor no resistor, como exige a conservação de energia.$q$, $q$(a) $\varepsilon = BLv$, $i = \tfrac{BLv}{R}$, $F = \tfrac{B^2L^2v}{R}$ oposta a $v$  (b) $v = v_0e^{-t/\tau}$, $\tau = \tfrac{mR}{B^2L^2}$  (c) $x = \tfrac{mv_0R}{B^2L^2}$  (d) $\int i^2R\,dt = \tfrac12mv_0^2$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Obtém ε = BLv e i = BLv/R","pontos":1.5},{"id":"c2","item":"a","descricao":"Obtém F = B²L²v/R e justifica pelo Lenz que ela freia a barra","pontos":2},{"id":"c3","item":"b","descricao":"Monta a EDO m dv/dt = −(B²L²/R)v e resolve: v = v₀e^(−t/τ)","pontos":2.5},{"id":"c4","item":"c","descricao":"Integra v(t) e obtém x = mv₀R/(B²L²)","pontos":2},{"id":"c5","item":"d","descricao":"Integra i²R e mostra que dá ½mv₀²","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Barra deslizando em trilhos (freio magnético)$q$,
       null, null, null, null,
       25, null, '673fd58aedbfe513'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Indução Eletromagnética$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um circuito RLC série tem $R = 10\,\Omega$, $L = 0{,}10$ H e $C = 10\,\mu\text{F}$, alimentado por uma fonte de tensão eficaz $V_{\text{ef}} = 100$ V com frequência angular ajustável.

(a) Determine a frequência angular de ressonância e a corrente eficaz nessa frequência.

(b) Calcule a tensão eficaz no indutor e no capacitor na ressonância. Elas podem ser **maiores** que a tensão da fonte? Explique por que isso não viola a lei das malhas.

(c) Para $\omega = 500$ rad/s, calcule a impedância, a corrente eficaz e o fator de potência. O circuito é predominantemente indutivo ou capacitivo?$q$, $q$**(a)** $\omega_0 = \frac{1}{\sqrt{LC}} = \frac{1}{\sqrt{0{,}1\cdot10^{-5}}} = \frac{1}{10^{-3}} = 1000$ rad/s. Na ressonância $X_L = X_C$, então $Z = R$ e $I = \frac{100}{10} = 10$ A.

**(b)** $X_L = \omega_0L = 100\,\Omega$ e $X_C = \frac{1}{\omega_0C} = 100\,\Omega$, logo
$$V_L = V_C = 10\cdot100 = 1000\ \text{V},$$
dez vezes a tensão da fonte. A lei das malhas vale para os valores **instantâneos** (ou para os fasores), não para os valores eficazes somados: $v_L$ e $v_C$ estão defasadas de $180^\circ$ e se cancelam a cada instante, sobrando $v_R = v_{\text{fonte}}$. (O fator $\frac{\omega_0L}{R} = 10$ é o fator de qualidade $Q$ do circuito.)

**(c)** $X_L = 500\cdot0{,}1 = 50\,\Omega$ e $X_C = \frac{1}{500\cdot10^{-5}} = 200\,\Omega$.
$$Z = \sqrt{10^2 + (50-200)^2} = \sqrt{100 + 22500} \approx 150{,}3\,\Omega,\qquad I = \frac{100}{150{,}3}\approx0{,}67\ \text{A},\qquad \cos\phi = \frac RZ \approx 0{,}067.$$
Como $X_C > X_L$, o circuito é **capacitivo** (a corrente está adiantada em relação à tensão). Abaixo da ressonância é sempre assim.$q$, $q$(a) $\omega_0 = 1000$ rad/s, $I = 10$ A  (b) $V_L = V_C = 1000$ V  (c) $Z \approx 150$ Ω, $I \approx 0{,}67$ A, $\cos\phi \approx 0{,}067$; capacitivo$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula ω₀ = 1000 rad/s e usa Z = R para obter I = 10 A","pontos":2},{"id":"c2","item":"b","descricao":"Calcula X_L = X_C = 100 Ω e V_L = V_C = 1000 V","pontos":2},{"id":"c3","item":"b","descricao":"Explica com a defasagem de 180° por que isso não viola a lei das malhas","pontos":2},{"id":"c4","item":"c","descricao":"Calcula X_L, X_C e Z ≈ 150 Ω","pontos":2},{"id":"c5","item":"c","descricao":"Obtém I ≈ 0,67 A, cos φ ≈ 0,067 e conclui que é capacitivo","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$RLC série na ressonância$q$,
       null, null, null, null,
       20, null, '5b7076761950adf9'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Oscilações Eletromagnéticas e CA$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma fábrica produz latas cilíndricas fechadas com volume de $1000\ \mathrm{cm}^3$. O material do fundo e da tampa custa o **dobro** (por $\mathrm{cm}^2$) do material da lateral.

(a) Escreva o custo $C$ em função apenas do raio $r$, tomando como $k$ o custo por $\mathrm{cm}^2$ da lateral.

(b) Determine o raio e a altura que minimizam o custo, justificando que se trata de um mínimo.

(c) Mostre que, na lata ótima, a altura é $4$ vezes o raio, e explique por que esse número é diferente do caso em que todas as faces custam o mesmo.$q$, $q$**(a)** Volume: $\pi r^2h=1000$, logo $h=\dfrac{1000}{\pi r^2}$. Fundo e tampa: área $2\pi r^2$ a custo $2k$; lateral: área $2\pi rh$ a custo $k$.
$$C=2k\cdot2\pi r^2+k\cdot2\pi r\cdot\frac{1000}{\pi r^2}=k\left(4\pi r^2+\frac{2000}{r}\right),\quad r>0.$$

**(b)** $C'(r)=k\left(8\pi r-\dfrac{2000}{r^2}\right)=0\iff r^3=\dfrac{250}{\pi}$, ou seja, $r=\sqrt[3]{250/\pi}\approx4{,}30$ cm. Como $C''(r)=k\left(8\pi+\dfrac{4000}{r^3}\right)>0$ para todo $r>0$, $C$ é convexa e esse ponto crítico é o mínimo global (também se vê que $C\to\infty$ quando $r\to0^+$ e quando $r\to\infty$). Altura: $h=\dfrac{1000}{\pi r^2}\approx17{,}2$ cm.

**(c)** $\dfrac{h}{r}=\dfrac{1000}{\pi r^3}=\dfrac{1000}{\pi\cdot250/\pi}=4$. Se todas as faces custassem $k$, teríamos $C=k\left(2\pi r^2+\tfrac{2000}{r}\right)$, mínimo em $r^3=\tfrac{500}{\pi}$ e $\tfrac hr=\tfrac{1000}{500}=2$ (altura igual ao diâmetro). Encarecer fundo e tampa empurra o ótimo para uma lata mais estreita e alta, que usa menos da área cara.$q$, $q$(a) $C(r)=k\left(4\pi r^2+\dfrac{2000}{r}\right)$  (b) $r=\sqrt[3]{250/\pi}\approx4{,}30$ cm, $h\approx17{,}2$ cm  (c) $h/r=4$; com custo igual seria $h/r=2$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Usa o vínculo do volume para escrever h em função de r","pontos":1.5},{"id":"c2","item":"a","descricao":"Monta o custo com peso 2k em fundo+tampa e k na lateral","pontos":1.5},{"id":"c3","item":"b","descricao":"Deriva e resolve C'(r)=0, obtendo r³ = 250/π (r ≈ 4,30 cm)","pontos":2},{"id":"c4","item":"b","descricao":"Justifica que é mínimo (C''>0 ou comportamento nos extremos)","pontos":1.5},{"id":"c5","item":"b","descricao":"Calcula h ≈ 17,2 cm","pontos":1},{"id":"c6","item":"c","descricao":"Mostra h/r = 4 e compara com h/r = 2 do custo uniforme, com interpretação","pontos":2.5}]$q$::jsonb, $q$dificil$q$, $q$Otimização com custo diferente por face$q$,
       null, null, null, null,
       25, null, '00c7d3eeb2c4690d'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Aplicações da Derivada$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere $I(p)=\displaystyle\int_1^{\infty}\frac{\ln x}{x^{p}}\,dx$.

(a) Mostre que $I(p)$ diverge para $p\le1$.

(b) Para $p>1$, calcule $I(p)$ e conclua o valor de $I(2)$.

(c) Use um teste de comparação para decidir se $\displaystyle\int_1^{\infty}\frac{\ln x}{x^{2}+1}\,dx$ converge.$q$, $q$**(a)** Para $x\ge e$, $\ln x\ge1$, então $\dfrac{\ln x}{x^p}\ge\dfrac{1}{x^p}$, e $\int_e^\infty x^{-p}dx$ diverge para $p\le1$. Pelo teste de comparação, $I(p)$ diverge. (Para $p=1$ dá para ver direto: $\int_1^b\tfrac{\ln x}{x}dx=\tfrac{(\ln b)^2}{2}\to\infty$.)

**(b)** Por partes, com $u=\ln x$ e $dv=x^{-p}dx$ ($v=\tfrac{x^{1-p}}{1-p}$):
$$\int_1^b\frac{\ln x}{x^p}dx=\left[\frac{x^{1-p}\ln x}{1-p}\right]_1^b-\frac{1}{1-p}\int_1^bx^{-p}dx=\frac{b^{1-p}\ln b}{1-p}-\frac{b^{1-p}-1}{(1-p)^2}.$$
Para $p>1$, $b^{1-p}\ln b\to0$ (o logaritmo perde para qualquer potência) e $b^{1-p}\to0$, então $I(p)=\dfrac{1}{(1-p)^2}=\dfrac{1}{(p-1)^2}$. Em particular, $I(2)=1$.

**(c)** Para $x\ge1$, $0\le\dfrac{\ln x}{x^2+1}\le\dfrac{\ln x}{x^2}$, e $\int_1^\infty\tfrac{\ln x}{x^2}dx=I(2)=1$ converge. Pelo teste de comparação, a integral converge.$q$, $q$(a) diverge para $p\le1$  (b) $I(p)=\dfrac{1}{(p-1)^2}$, $I(2)=1$  (c) converge$q$,
       $q$[{"id":"c1","item":"a","descricao":"Compara com 1/x^p (ou calcula o caso p=1) e conclui divergência","pontos":2.5},{"id":"c2","item":"b","descricao":"Aplica integração por partes corretamente","pontos":2},{"id":"c3","item":"b","descricao":"Justifica os limites b^(1-p) ln b → 0 e b^(1-p) → 0","pontos":1.5},{"id":"c4","item":"b","descricao":"Obtém I(p) = 1/(p-1)² e I(2) = 1","pontos":1.5},{"id":"c5","item":"c","descricao":"Escolhe a majorante ln x / x² e conclui convergência pelo teste","pontos":2.5}]$q$::jsonb, $q$dificil$q$, $q$Convergência com parâmetro e integração por partes$q$,
       null, null, null, null,
       25, null, '79035d6c18818dd8'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo I$q$) and lower(t.nome) = lower($q$Integral Imprópria$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Resolva em $\mathbb{R}$, justificando cada passo:

(a) $4^{x}-3\cdot2^{x+1}+8=0$.

(b) $\ln x+\ln(x-2)=\ln 3$.

(c) $\log_{1/2}(x-1)>\log_{1/2}(5-x)$.$q$, $q$**(a)** Com $t=2^x>0$: $4^x=t^2$ e $3\cdot2^{x+1}=6t$, então $t^2-6t+8=0$, com raízes $t=2$ e $t=4$, ambas positivas. Logo $2^x=2\Rightarrow x=1$ e $2^x=4\Rightarrow x=2$.

**(b)** Domínio: $x>0$ e $x-2>0$, isto é, $x>2$. Nele, $\ln[x(x-2)]=\ln3\iff x^2-2x-3=0\iff x=3$ ou $x=-1$. Só $x=3$ está no domínio (o $-1$ aparece porque $\ln x+\ln(x-2)=\ln[x(x-2)]$ só vale quando os dois logaritmos existem).

**(c)** Domínio: $x-1>0$ e $5-x>0$, ou seja, $1<x<5$. Como a base $\tfrac12$ é menor que $1$, $\log_{1/2}$ é DECRESCENTE e a desigualdade se inverte: $x-1<5-x\iff x<3$. Com o domínio: $1<x<3$.$q$, $q$(a) $x\in\{1,2\}$  (b) $x=3$  (c) $1<x<3$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Faz a substituição t = 2^x e reescreve 2^(x+1) = 2t","pontos":1.5},{"id":"c2","item":"a","descricao":"Resolve a quadrática, verifica t>0 e obtém x = 1 e x = 2","pontos":2},{"id":"c3","item":"b","descricao":"Determina o domínio x > 2","pontos":1},{"id":"c4","item":"b","descricao":"Resolve e descarta x = −1 pelo domínio","pontos":2},{"id":"c5","item":"c","descricao":"Determina o domínio 1 < x < 5","pontos":1},{"id":"c6","item":"c","descricao":"Inverte a desigualdade pela base < 1 e intersecta com o domínio: 1 < x < 3","pontos":2.5}]$q$::jsonb, $q$medio$q$, $q$Equações e inequações com mudança de variável e domínio$q$,
       null, null, null, null,
       20, null, '615540810a30dafd'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Fundamentos de Cálculo e Geometria$q$) and lower(t.nome) = lower($q$Funções Exponenciais e Logarítmicas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um oscilador obedece $y''+2y'+5y=10\cos t$, com $y(0)=0$ e $y'(0)=0$.

(a) Resolva a equação homogênea associada e classifique o amortecimento.

(b) Encontre uma solução particular e a solução do problema de valor inicial.

(c) Qual a amplitude do movimento depois de muito tempo? Justifique.$q$, $q$**(a)** $r^2+2r+5=0\Rightarrow r=-1\pm2i$. Então $y_h=e^{-t}(c_1\cos2t+c_2\operatorname{sen}2t)$; raízes complexas com parte real negativa: **subamortecido** (oscila decaindo).

**(b)** Como $\cos t$ não é solução da homogênea, tente $y_p=A\cos t+B\operatorname{sen}t$:
$$y_p''+2y_p'+5y_p=(4A+2B)\cos t+(4B-2A)\operatorname{sen}t=10\cos t.$$
Logo $4A+2B=10$ e $4B-2A=0$: $A=2B$, $10B=10$, $B=1$, $A=2$. Então $y=e^{-t}(c_1\cos2t+c_2\operatorname{sen}2t)+2\cos t+\operatorname{sen}t$.
$y(0)=c_1+2=0\Rightarrow c_1=-2$. $y'(0)=-c_1+2c_2+1=0\Rightarrow2+2c_2+1=0\Rightarrow c_2=-\tfrac32$.
$$y(t)=e^{-t}\left(-2\cos2t-\tfrac32\operatorname{sen}2t\right)+2\cos t+\operatorname{sen}t.$$

**(c)** O termo com $e^{-t}$ (transitório) tende a $0$; sobra o regime permanente $2\cos t+\operatorname{sen}t=\sqrt5\cos(t-\varphi)$, com $\tan\varphi=\tfrac12$. A amplitude é $\sqrt{2^2+1^2}=\sqrt5\approx2{,}24$, independente das condições iniciais.$q$, $q$(a) $y_h=e^{-t}(c_1\cos2t+c_2\operatorname{sen}2t)$, subamortecido  (b) $y=e^{-t}\left(-2\cos2t-\tfrac32\operatorname{sen}2t\right)+2\cos t+\operatorname{sen}t$  (c) $\sqrt5$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Raízes −1 ± 2i e solução homogênea correta","pontos":1.5},{"id":"c2","item":"a","descricao":"Classifica como subamortecido","pontos":0.5},{"id":"c3","item":"b","descricao":"Escolhe a forma correta de y_p e monta o sistema","pontos":2},{"id":"c4","item":"b","descricao":"Obtém A = 2 e B = 1","pontos":1.5},{"id":"c5","item":"b","descricao":"Aplica as condições iniciais: c1 = −2, c2 = −3/2","pontos":2},{"id":"c6","item":"c","descricao":"Identifica o transitório que some e a amplitude √5 do regime","pontos":2.5}]$q$::jsonb, $q$dificil$q$, $q$Oscilador amortecido forçado: transitório e regime$q$,
       null, null, null, null,
       30, null, '4fa451e4dad64f7a'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Equações Diferenciais de Segunda Ordem$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Queremos a caixa retangular de maior volume, com faces paralelas aos planos coordenados, inscrita no elipsoide $x^2+\dfrac{y^2}{4}+\dfrac{z^2}{9}=1$.

(a) Formule o problema como otimização com restrição, usando o vértice $(x,y,z)$ do primeiro octante.

(b) Resolva pelo método dos multiplicadores de Lagrange.

(c) Justifique que o ponto encontrado é de fato o máximo.$q$, $q$**(a)** Por simetria, a caixa tem vértices $(\pm x,\pm y,\pm z)$ e volume $V=(2x)(2y)(2z)=8xyz$, com $g(x,y,z)=x^2+\tfrac{y^2}{4}+\tfrac{z^2}{9}=1$ e $x,y,z>0$.

**(b)** $\nabla V=\lambda\nabla g$:
$$8yz=2\lambda x,\qquad 8xz=\tfrac{\lambda y}{2},\qquad 8xy=\tfrac{2\lambda z}{9}.$$
Multiplicando a primeira por $x$, a segunda por $y$ e a terceira por $z$: $8xyz=2\lambda x^2=\tfrac{\lambda y^2}{2}=\tfrac{2\lambda z^2}{9}$, então $x^2=\tfrac{y^2}{4}=\tfrac{z^2}{9}$. Na restrição, cada termo vale $\tfrac13$: $x=\tfrac{1}{\sqrt3}$, $y=\tfrac{2}{\sqrt3}$, $z=\tfrac{3}{\sqrt3}=\sqrt3$. Volume: $V=8\cdot\tfrac{1}{\sqrt3}\cdot\tfrac{2}{\sqrt3}\cdot\sqrt3=\tfrac{16}{\sqrt3}=\tfrac{16\sqrt3}{3}\approx9{,}24$.

**(c)** A parte do elipsoide com $x,y,z\ge0$ é fechada e limitada, e $V$ é contínua, então $V$ atinge máximo ali (Weierstrass). Na borda (algum dos três igual a $0$) o volume é $0$, então o máximo está no interior, onde Lagrange se aplica; o único ponto crítico encontrado é ele. (Em geral, o máximo é $\tfrac{8abc}{3\sqrt3}$.)$q$, $q$(a) maximizar $V=8xyz$ sujeito a $x^2+\tfrac{y^2}{4}+\tfrac{z^2}{9}=1$, $x,y,z>0$  (b) $x=\tfrac{1}{\sqrt3}$, $y=\tfrac{2}{\sqrt3}$, $z=\sqrt3$, $V_{max}=\tfrac{16\sqrt3}{3}$  (c) restrição compacta, $V=0$ na borda do octante$q$,
       $q$[{"id":"c1","item":"a","descricao":"Escreve V = 8xyz e a restrição corretamente","pontos":1.5},{"id":"c2","item":"b","descricao":"Monta as equações de Lagrange","pontos":2},{"id":"c3","item":"b","descricao":"Deduz x² = y²/4 = z²/9 = 1/3","pontos":2},{"id":"c4","item":"b","descricao":"Obtém o ponto e V = 16√3/3","pontos":1.5},{"id":"c5","item":"c","descricao":"Justifica por compacidade (Weierstrass) e V = 0 na borda","pontos":3}]$q$::jsonb, $q$dificil$q$, $q$Caixa inscrita num elipsoide (Lagrange)$q$,
       null, null, null, null,
       25, null, 'eee04668c5e7c3fb'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo II$q$) and lower(t.nome) = lower($q$Máximos e Mínimos$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $C$ a circunferência $x^2+y^2=4$, percorrida no sentido anti-horário, e $\vec F=(-y^3,\ x^3)$.

(a) Calcule $\displaystyle\oint_C\vec F\cdot d\vec r$ diretamente, parametrizando a curva.

(b) Confira o resultado pelo Teorema de Green.

(c) Considere agora $\vec G=\left(\dfrac{y^3}{3},\ x-\dfrac{x^3}{3}\right)$. Entre todas as curvas fechadas simples, orientadas no sentido anti-horário, qual dá a MAIOR circulação de $\vec G$, e qual é esse valor?$q$, $q$**(a)** $x=2\cos t$, $y=2\operatorname{sen}t$, $t\in[0,2\pi]$: $dx=-2\operatorname{sen}t\,dt$, $dy=2\cos t\,dt$.
$$-y^3dx+x^3dy=\left(16\operatorname{sen}^4t+16\cos^4t\right)dt.$$
Como $\int_0^{2\pi}\operatorname{sen}^4t\,dt=\int_0^{2\pi}\cos^4t\,dt=\tfrac{3\pi}{4}$, a integral é $16\cdot\tfrac{3\pi}{2}=24\pi$.

**(b)** $\dfrac{\partial Q}{\partial x}-\dfrac{\partial P}{\partial y}=3x^2+3y^2$. Em polares, $\iint_D3r^2\,dA=3\int_0^{2\pi}\!\!\int_0^2r^3\,dr\,d\theta=3\cdot2\pi\cdot4=24\pi$. ✓

**(c)** Por Green, a circulação de $\vec G$ numa curva que delimita a região $D$ é $\iint_D\left(1-x^2-y^2\right)dA$. Para torná-la máxima, $D$ deve conter todos os pontos onde o integrando é positivo e nenhum onde é negativo: $D$ é o disco $x^2+y^2\le1$, e a curva é a circunferência unitária. Valor: $\int_0^{2\pi}\!\!\int_0^1(1-r^2)r\,dr\,d\theta=2\pi\left(\tfrac12-\tfrac14\right)=\tfrac{\pi}{2}$.$q$, $q$(a) e (b) $24\pi$  (c) a circunferência $x^2+y^2=1$; circulação máxima $\dfrac{\pi}{2}$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Parametriza e reduz a integral a 16(sen⁴t + cos⁴t)","pontos":2},{"id":"c2","item":"a","descricao":"Integra corretamente e obtém 24π","pontos":1.5},{"id":"c3","item":"b","descricao":"Calcula o rotacional escalar 3(x²+y²) e integra em polares: 24π","pontos":2.5},{"id":"c4","item":"c","descricao":"Usa Green para transformar a circulação em ∬(1−x²−y²) dA","pontos":1.5},{"id":"c5","item":"c","descricao":"Argumenta que a região ótima é o disco unitário (sinal do integrando)","pontos":1.5},{"id":"c6","item":"c","descricao":"Calcula o valor máximo π/2","pontos":1}]$q$::jsonb, $q$dificil$q$, $q$Teorema de Green e curva que maximiza a circulação$q$,
       null, null, null, null,
       30, null, '31de822331e3636d'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Integral de Linha$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $E$ o cilindro sólido $x^2+y^2\le1$, $0\le z\le2$, com fronteira $S$ orientada para fora, e $\vec F=(x,\ y,\ z^2)$.

(a) Calcule o fluxo de $\vec F$ através de $S$ pelo Teorema de Gauss.

(b) Calcule o fluxo separadamente pela lateral, pelo topo e pelo fundo.

(c) Confira que (a) e (b) concordam e explique por que o fundo não contribui.$q$, $q$**(a)** $\nabla\cdot\vec F=1+1+2z=2+2z$. Em cilíndricas:
$$\iiint_E(2+2z)\,dV=\underbrace{\pi\cdot1^2}_{\text{área da base}}\int_0^2(2+2z)\,dz=\pi(4+4)=8\pi.$$

**(b)** *Lateral*: $\hat n=(x,y,0)$ (já unitário em $x^2+y^2=1$), $\vec F\cdot\hat n=x^2+y^2=1$; fluxo $=1\cdot$ área $=2\pi\cdot1\cdot2=4\pi$.
*Topo* ($z=2$, $\hat n=\hat k$): $\vec F\cdot\hat n=z^2=4$; fluxo $=4\cdot\pi=4\pi$.
*Fundo* ($z=0$, $\hat n=-\hat k$): $\vec F\cdot\hat n=-z^2=0$; fluxo $0$.

**(c)** $4\pi+4\pi+0=8\pi$, igual a (a). O fundo não contribui porque, em $z=0$, a componente de $\vec F$ normal a ele ($z^2$) se anula: o campo é tangente ao fundo.$q$, $q$(a) $8\pi$  (b) lateral $4\pi$, topo $4\pi$, fundo $0$  (c) total $8\pi$; no fundo $z=0$ e $\vec F\cdot\hat n=-z^2=0$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula a divergência 2 + 2z","pontos":1.5},{"id":"c2","item":"a","descricao":"Monta e calcula a integral tripla: 8π","pontos":2},{"id":"c3","item":"b","descricao":"Lateral: normal correta e fluxo 4π","pontos":2},{"id":"c4","item":"b","descricao":"Topo: fluxo 4π","pontos":1.5},{"id":"c5","item":"b","descricao":"Fundo: normal −k e fluxo 0","pontos":1.5},{"id":"c6","item":"c","descricao":"Confere a soma e explica a contribuição nula do fundo","pontos":1.5}]$q$::jsonb, $q$medio$q$, $q$Verificação face a face num cilindro$q$,
       null, null, null, null,
       25, null, 'dcd936a3ae1d491c'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Cálculo III$q$) and lower(t.nome) = lower($q$Teorema de Gauss$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $A=\begin{pmatrix}3&1&0\\1&3&0\\0&0&2\end{pmatrix}$.

(a) Encontre os autovalores de $A$ e uma base ORTONORMAL de $\mathbb{R}^3$ formada por autovetores.

(b) Escreva $A=PDP^{T}$, com $P$ ortogonal e $D$ diagonal.

(c) Use (b) para identificar a superfície $3x^2+2xy+3y^2+2z^2=8$ e dar os comprimentos dos seus semieixos.$q$, $q$**(a)** $\det(A-\lambda I)=(2-\lambda)\left[(3-\lambda)^2-1\right]=(2-\lambda)(\lambda-2)(\lambda-4)$. Autovalores: $4$ e $2$ (este com multiplicidade $2$).
$\lambda=4$: $(A-4I)v=0$ dá $-x+y=0$, $z=0$: $v_1=\tfrac{1}{\sqrt2}(1,1,0)$.
$\lambda=2$: $(A-2I)v=0$ dá $x+y=0$ ($z$ livre): $v_2=\tfrac{1}{\sqrt2}(1,-1,0)$ e $v_3=(0,0,1)$, já ortogonais entre si. Autovetores de autovalores distintos de uma matriz simétrica são ortogonais, então $\{v_1,v_2,v_3\}$ é ortonormal.

**(b)** $P=\begin{pmatrix}\tfrac{1}{\sqrt2}&\tfrac{1}{\sqrt2}&0\\\tfrac{1}{\sqrt2}&-\tfrac{1}{\sqrt2}&0\\0&0&1\end{pmatrix}$, $D=\operatorname{diag}(4,2,2)$, e $P^{-1}=P^{T}$.

**(c)** A forma é $\mathbf{x}^TA\mathbf{x}$. Com $\mathbf{x}=P\mathbf{u}$ (rotação, que preserva distâncias), ela vira $4u^2+2v^2+2w^2=8$, ou
$$\frac{u^2}{2}+\frac{v^2}{4}+\frac{w^2}{4}=1:$$
um elipsoide de revolução (dois semieixos iguais), com semieixo $\sqrt2$ na direção de $(1,1,0)$ e $2$ nas outras duas.$q$, $q$(a) $\lambda=4$: $\tfrac{1}{\sqrt2}(1,1,0)$; $\lambda=2$: $\tfrac{1}{\sqrt2}(1,-1,0)$ e $(0,0,1)$  (b) $D=\operatorname{diag}(4,2,2)$  (c) elipsoide de revolução, semieixos $\sqrt2$, $2$, $2$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Polinômio característico e autovalores 4, 2, 2","pontos":2},{"id":"c2","item":"a","descricao":"Autovetores corretos e normalizados, base ortonormal","pontos":2.5},{"id":"c3","item":"b","descricao":"Escreve P ortogonal e D coerentes (ordem das colunas compatível)","pontos":1.5},{"id":"c4","item":"c","descricao":"Faz a mudança de variáveis e chega a 4u² + 2v² + 2w² = 8","pontos":2},{"id":"c5","item":"c","descricao":"Identifica elipsoide de revolução e semieixos √2, 2, 2","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Diagonalização ortogonal e classificação de quádrica$q$,
       null, null, null, null,
       30, null, '6aac268b9d838b33'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Diagonalização de Matrizes Simétricas$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Seja $T:P_2\to P_2$ dada por $T(p)(x)=(x+1)\,p'(x)$, onde $P_2$ são os polinômios de grau no máximo $2$.

(a) Mostre que $T$ é linear e encontre sua matriz na base $\{1,x,x^2\}$.

(b) Determine bases do núcleo e da imagem de $T$, e confira o teorema do núcleo e da imagem.

(c) Encontre os autovalores de $T$ e um autovetor (polinômio) para cada um.$q$, $q$**(a)** Linearidade: $T(ap+bq)=(x+1)(ap'+bq')=aT(p)+bT(q)$, pois a derivada é linear. Na base: $T(1)=0$, $T(x)=x+1$, $T(x^2)=(x+1)2x=2x^2+2x$. Colunas com as coordenadas:
$$[T]=\begin{pmatrix}0&1&0\\0&1&2\\0&0&2\end{pmatrix}.$$

**(b)** $T(p)=0\iff p'=0\iff p$ constante: $N(T)=\operatorname{span}\{1\}$, dimensão $1$. A imagem é gerada por $T(x)=x+1$ e $T(x^2)=2x^2+2x$, independentes (graus diferentes): $\operatorname{Im}T=\operatorname{span}\{x+1,\ x^2+x\}$, dimensão $2$. E $1+2=3=\dim P_2$. ✓

**(c)** A matriz é triangular superior, então os autovalores são a diagonal: $0$, $1$, $2$.
$\lambda=0$: $p=1$.
$\lambda=1$: $(x+1)p'=p$ é satisfeita por $p=x+1$.
$\lambda=2$: $p=(x+1)^2$, pois $T(p)=(x+1)\cdot2(x+1)=2(x+1)^2$.
Três autovalores distintos: $T$ é diagonalizável, e na base $\{1,\ x+1,\ (x+1)^2\}$ sua matriz é $\operatorname{diag}(0,1,2)$.$q$, $q$(a) $[T]=\begin{pmatrix}0&1&0\\0&1&2\\0&0&2\end{pmatrix}$  (b) $N(T)=\operatorname{span}\{1\}$, $\operatorname{Im}T=\operatorname{span}\{x+1,\ x^2+x\}$; $1+2=3$  (c) $0\!:\ 1$; $1\!:\ x+1$; $2\!:\ (x+1)^2$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Justifica a linearidade","pontos":1},{"id":"c2","item":"a","descricao":"Calcula as imagens da base e monta a matriz por colunas","pontos":2},{"id":"c3","item":"b","descricao":"Núcleo = constantes, dimensão 1","pontos":1.5},{"id":"c4","item":"b","descricao":"Imagem com base correta, dimensão 2, e confere 1 + 2 = 3","pontos":2},{"id":"c5","item":"c","descricao":"Autovalores 0, 1, 2","pontos":1.5},{"id":"c6","item":"c","descricao":"Autovetores 1, x+1, (x+1)² com verificação","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Operador em polinômios: matriz, núcleo, imagem e autovetores$q$,
       null, null, null, null,
       25, null, '99a40a4c60a03380'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Álgebra Linear$q$) and lower(t.nome) = lower($q$Transformações Lineares$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um cilindro maciço homogêneo ($I=\tfrac12MR^2$) parte do repouso e ROLA SEM DESLIZAR rampa abaixo, num plano inclinado de $30^\circ$, descendo uma altura de $1{,}2$ m. Use $g=10\ \mathrm{m/s^2}$.

(a) Qual a velocidade do centro de massa no pé da rampa?

(b) Qual o menor coeficiente de atrito estático que permite rolar sem deslizar?

(c) Um anel fino ($I=MR^2$) de mesma massa e raio desce a mesma rampa rolando sem deslizar. Quem chega primeiro? Justifique sem calcular os tempos.$q$, $q$**(a)** Rolando sem deslizar, o atrito estático não realiza trabalho (o ponto de contato está em repouso). Energia: $Mgh=\tfrac12Mv^2+\tfrac12I\omega^2$, com $\omega=v/R$:
$$Mgh=\tfrac12Mv^2+\tfrac14Mv^2=\tfrac34Mv^2\Rightarrow v=\sqrt{\tfrac{4gh}{3}}=\sqrt{16}=4{,}0\ \text{m/s}.$$

**(b)** Translação: $Mg\operatorname{sen}\theta-f=Ma$. Rotação: $fR=I\alpha=\tfrac12MR^2\cdot\tfrac aR$, ou $f=\tfrac12Ma$. Juntando: $a=\tfrac23g\operatorname{sen}\theta$ e $f=\tfrac13Mg\operatorname{sen}\theta$. Como $f\le\mu_sN=\mu_sMg\cos\theta$: $\mu_s\ge\tfrac13\tan\theta=\tfrac{\tan30^\circ}{3}\approx0{,}19$.

**(c)** Para o anel, $Mgh=\tfrac12Mv^2+\tfrac12Mv^2$, então $v=\sqrt{gh}\approx3{,}5$ m/s no pé da rampa, menos que o cilindro. Em qualquer altura, o anel tem uma fração maior da energia em ROTAÇÃO (metade, contra um terço do cilindro), então translada mais devagar em todo ponto do percurso; com o mesmo caminho, chega depois. Ganha o cilindro maciço, qualquer que seja a massa ou o raio.$q$, $q$(a) $4{,}0$ m/s  (b) $\mu_{min}=\tfrac{\tan30^\circ}{3}\approx0{,}19$  (c) o cilindro maciço$q$,
       $q$[{"id":"c1","item":"a","descricao":"Conservação de energia incluindo a energia de rotação","pontos":2},{"id":"c2","item":"a","descricao":"Usa ω = v/R e obtém v = 4,0 m/s","pontos":1.5},{"id":"c3","item":"b","descricao":"Equações de translação e rotação com o atrito","pontos":2},{"id":"c4","item":"b","descricao":"Obtém f = (1/3) Mg sen θ e μ ≥ tg θ / 3 ≈ 0,19","pontos":1.5},{"id":"c5","item":"c","descricao":"Compara as velocidades (ou acelerações) e conclui que o cilindro chega primeiro, com justificativa","pontos":3}]$q$::jsonb, $q$dificil$q$, $q$Rolamento sem deslizamento num plano inclinado$q$,
       null, null, null, null,
       25, null, 'f1af5f7f781898c2'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Rotação de Corpo Rígido$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Uma bala de $10$ g é disparada horizontalmente contra um bloco de madeira de $2{,}0$ kg pendurado por fios, e fica alojada nele. O conjunto sobe $20$ cm acima da posição inicial. Use $g=10\ \mathrm{m/s^2}$.

(a) Qual a velocidade do conjunto logo após o impacto?

(b) Qual a velocidade da bala antes do impacto?

(c) Que fração da energia cinética inicial é dissipada na colisão? Por que não se pode usar conservação de energia mecânica do disparo até a altura máxima?$q$, $q$**(a)** Depois do choque, só forças conservativas realizam trabalho (a tração é perpendicular ao movimento): $\tfrac12(m+M)V^2=(m+M)gh$, logo $V=\sqrt{2gh}=\sqrt{4}=2{,}0$ m/s.

**(b)** Durante o choque, que é muito rápido, a resultante HORIZONTAL externa é desprezível: o momento linear se conserva. $mv=(m+M)V\Rightarrow v=\dfrac{2{,}01}{0{,}010}\cdot2{,}0=402$ m/s.

**(c)** $\dfrac{K_f}{K_i}=\dfrac{\tfrac12(m+M)V^2}{\tfrac12mv^2}=\dfrac{m}{m+M}$, então a fração dissipada é $\dfrac{M}{m+M}=\dfrac{2{,}0}{2{,}01}\approx0{,}995$. A colisão é perfeitamente inelástica: quase toda a energia vira calor e deformação na madeira. Por isso a energia mecânica NÃO se conserva do disparo até o topo; ela só se conserva DEPOIS do choque, e o choque tem de ser tratado pelo momento linear.$q$, $q$(a) $2{,}0$ m/s  (b) $402$ m/s  (c) $\tfrac{M}{m+M}=\tfrac{2{,}0}{2{,}01}\approx99{,}5\%$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Usa conservação de energia após o choque: V = 2,0 m/s","pontos":2.5},{"id":"c2","item":"b","descricao":"Aplica conservação do momento no choque, justificando","pontos":2},{"id":"c3","item":"b","descricao":"Obtém v = 402 m/s","pontos":1},{"id":"c4","item":"c","descricao":"Calcula a fração dissipada ≈ 99,5%","pontos":2},{"id":"c5","item":"c","descricao":"Explica por que a energia mecânica não se conserva na colisão","pontos":2.5}]$q$::jsonb, $q$medio$q$, $q$Pêndulo balístico$q$,
       null, null, null, null,
       20, null, '30809ade1a003d07'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física I$q$) and lower(t.nome) = lower($q$Impulso e Momento Linear$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Um capacitor esférico é formado por uma esfera condutora de raio $a=10$ cm, concêntrica a uma casca condutora de raio interno $b=20$ cm, com vácuo entre elas. A esfera interna tem carga $+Q$ e a casca, $-Q$. Use $k=\dfrac{1}{4\pi\varepsilon_0}=9\times10^{9}\ \mathrm{N\,m^2/C^2}$.

(a) Use a Lei de Gauss para obter o campo elétrico para $a<r<b$.

(b) Calcule a diferença de potencial entre os condutores e a capacitância, simbolicamente e em picofarads.

(c) O que acontece com a capacitância quando $b\to\infty$? Interprete.$q$, $q$**(a)** Por simetria esférica, $\vec E$ é radial e depende só de $r$. Uma superfície gaussiana esférica de raio $a<r<b$ envolve só $+Q$: $E\cdot4\pi r^2=\dfrac{Q}{\varepsilon_0}$, logo $E=\dfrac{kQ}{r^2}$.

**(b)** $\Delta V=V_a-V_b=\displaystyle\int_a^b\frac{kQ}{r^2}dr=kQ\left(\frac1a-\frac1b\right)=kQ\,\frac{b-a}{ab}$. Então
$$C=\frac{Q}{\Delta V}=\frac{ab}{k(b-a)}=\frac{0{,}10\cdot0{,}20}{9\times10^9\cdot0{,}10}=\frac{0{,}2}{9\times10^{9}}\approx2{,}2\times10^{-11}\ \text{F}\approx22\ \text{pF}.$$

**(c)** $C=\dfrac{a}{k\,(1-a/b)}\to\dfrac{a}{k}=4\pi\varepsilon_0a\approx11$ pF: é a capacitância de uma esfera ISOLADA (a "outra placa" está no infinito). Aproximar a casca ($b$ menor) aumenta $C$, como num capacitor plano em que se diminui a distância.$q$, $q$(a) $E=\dfrac{kQ}{r^2}$ (radial)  (b) $\Delta V=kQ\left(\tfrac1a-\tfrac1b\right)$, $C=\dfrac{ab}{k(b-a)}\approx22$ pF  (c) $C\to\dfrac{a}{k}=4\pi\varepsilon_0a\approx11$ pF$q$,
       $q$[{"id":"c1","item":"a","descricao":"Argumento de simetria e escolha da superfície gaussiana","pontos":1.5},{"id":"c2","item":"a","descricao":"Obtém E = kQ/r² (só a carga interna conta)","pontos":1.5},{"id":"c3","item":"b","descricao":"Integra o campo e obtém ΔV = kQ(1/a − 1/b)","pontos":2},{"id":"c4","item":"b","descricao":"Obtém C = ab/(k(b−a)) ≈ 22 pF","pontos":2},{"id":"c5","item":"c","descricao":"Calcula o limite 4πε0 a ≈ 11 pF e interpreta como esfera isolada","pontos":3}]$q$::jsonb, $q$dificil$q$, $q$Capacitor esférico pela Lei de Gauss$q$,
       null, null, null, null,
       25, null, 'e5d8a9a2ea189f3c'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Capacitores e Capacitância$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Dois trilhos condutores VERTICAIS, separados por $L=0{,}20$ m, estão ligados no alto por um resistor de $R=0{,}50\ \Omega$. Uma barra de massa $m=20$ g desliza sem atrito ao longo deles, mantendo contato, numa região de campo magnético uniforme $B=0{,}50$ T perpendicular ao plano dos trilhos. A barra é solta do repouso. Despreze as demais resistências e use $g=10\ \mathrm{m/s^2}$.

(a) Mostre que a barra atinge uma velocidade terminal e calcule-a.

(b) Escreva a equação diferencial de $v(t)$ e resolva-a.

(c) Na velocidade terminal, compare a potência dissipada no resistor com a taxa de perda de energia potencial gravitacional.$q$, $q$**(a)** A fem é $\varepsilon=BLv$ e a corrente $I=\tfrac{BLv}{R}$. Pela lei de Lenz, a força magnética na barra se opõe à queda: $F=BIL=\dfrac{B^2L^2v}{R}$. Ela cresce com $v$ até igualar o peso; aí a aceleração zera:
$$\frac{B^2L^2v_T}{R}=mg\Rightarrow v_T=\frac{mgR}{B^2L^2}=\frac{0{,}020\cdot10\cdot0{,}50}{0{,}25\cdot0{,}04}=10\ \text{m/s}.$$

**(b)** $m\dfrac{dv}{dt}=mg-\dfrac{B^2L^2}{R}v$, ou $\dfrac{dv}{dt}=g\left(1-\dfrac{v}{v_T}\right)$. Separando variáveis com $v(0)=0$:
$$v(t)=v_T\left(1-e^{-t/\tau}\right),\qquad\tau=\frac{v_T}{g}=\frac{mR}{B^2L^2}=1{,}0\ \text{s}.$$

**(c)** Em $v_T$: $I=\tfrac{BLv_T}{R}=\tfrac{0{,}5\cdot0{,}2\cdot10}{0{,}5}=2{,}0$ A e $P_R=I^2R=2{,}0$ W. A energia potencial se perde à taxa $mgv_T=0{,}20\cdot10=2{,}0$ W. São iguais: com velocidade constante a energia cinética não muda, e toda a energia gravitacional vira calor no resistor, passando pelo campo magnético.$q$, $q$(a) $v_T=\dfrac{mgR}{B^2L^2}=10$ m/s  (b) $v(t)=10\left(1-e^{-t/1\,\mathrm{s}}\right)$ m/s  (c) as duas valem $2{,}0$ W$q$,
       $q$[{"id":"c1","item":"a","descricao":"fem BLv, corrente e força magnética B²L²v/R com sentido (Lenz)","pontos":2},{"id":"c2","item":"a","descricao":"Iguala ao peso e obtém v_T = 10 m/s","pontos":1.5},{"id":"c3","item":"b","descricao":"Escreve a EDO de v(t)","pontos":1.5},{"id":"c4","item":"b","descricao":"Resolve com v(0)=0 e identifica τ = 1,0 s","pontos":2},{"id":"c5","item":"c","descricao":"Calcula P = I²R = 2,0 W e mgv = 2,0 W e interpreta o balanço","pontos":3}]$q$::jsonb, $q$dificil$q$, $q$Barra caindo em trilhos: velocidade terminal$q$,
       null, null, null, null,
       30, null, '00393401fe7ca644'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Física II$q$) and lower(t.nome) = lower($q$Indução Eletromagnética$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Num recipiente fechado de $1{,}0$ L, a uma temperatura fixa, coloca-se $1{,}0$ mol de $\mathrm{N_2O_4}$, que se dissocia segundo $\mathrm{N_2O_4(g)}\rightleftharpoons2\,\mathrm{NO_2(g)}$, com $K_c=0{,}36$.

(a) Calcule as concentrações de equilíbrio.

(b) Qual o grau de dissociação do $\mathrm{N_2O_4}$?

(c) O volume é reduzido bruscamente à METADE, na mesma temperatura. Calcule o quociente de reação logo após a compressão e diga para que lado o sistema se desloca, explicando pelo princípio de Le Chatelier.$q$, $q$**(a)** Tabela: início $[\mathrm{N_2O_4}]=1{,}0$, $[\mathrm{NO_2}]=0$; reage $x$; equilíbrio $1{,}0-x$ e $2x$.
$$K_c=\frac{(2x)^2}{1{,}0-x}=0{,}36\Rightarrow4x^2+0{,}36x-0{,}36=0\Rightarrow x=\frac{-0{,}36+\sqrt{0{,}1296+5{,}76}}{8}\approx0{,}258.$$
(A outra raiz é negativa.) Então $[\mathrm{NO_2}]=2x\approx0{,}52$ mol/L e $[\mathrm{N_2O_4}]\approx0{,}74$ mol/L. Conferência: $\tfrac{0{,}517^2}{0{,}742}\approx0{,}36$. ✓

**(b)** $\alpha=\dfrac{x}{1{,}0}\approx0{,}26$, ou cerca de $26\%$.

**(c)** Reduzir o volume à metade DOBRA todas as concentrações: $[\mathrm{NO_2}]\approx1{,}03$ e $[\mathrm{N_2O_4}]\approx1{,}48$. Então $Q_c=\dfrac{1{,}03^2}{1{,}48}\approx0{,}72=2K_c$. Como $Q_c>K_c$, há "produto demais": o sistema reage no sentido inverso, formando $\mathrm{N_2O_4}$. É o que diz Le Chatelier: o aumento de pressão é atenuado deslocando o equilíbrio para o lado com MENOS mols de gás ($1$ contra $2$).$q$, $q$(a) $[\mathrm{NO_2}]\approx0{,}52$ mol/L, $[\mathrm{N_2O_4}]\approx0{,}74$ mol/L  (b) $\approx26\%$  (c) $Q_c\approx0{,}72>K_c$: desloca no sentido do $\mathrm{N_2O_4}$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Monta a tabela de equilíbrio e a expressão de Kc","pontos":2},{"id":"c2","item":"a","descricao":"Resolve a quadrática e escolhe a raiz física (x ≈ 0,258)","pontos":2},{"id":"c3","item":"a","descricao":"Dá as concentrações de equilíbrio","pontos":1},{"id":"c4","item":"b","descricao":"Grau de dissociação ≈ 26%","pontos":1},{"id":"c5","item":"c","descricao":"Dobra as concentrações e calcula Qc ≈ 0,72","pontos":2},{"id":"c6","item":"c","descricao":"Compara Qc com Kc e explica o deslocamento por Le Chatelier (mols de gás)","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Equilíbrio N2O4/NO2 e perturbação de volume$q$,
       null, null, null, null,
       25, null, '54c53094d6e82bae'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Química Geral$q$) and lower(t.nome) = lower($q$Termodinâmica, Cinética e Equilíbrio$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere o programa:

```python
a = [[1, 2], [3]]
b = a[:]
b[0].append(9)
b[1] = [7]
print(a)
print(b)
```

**(a)** Escreva exatamente as duas linhas impressas.

**(b)** Explique, em termos de objetos e referências, por que a mudança feita por `b[0].append(9)` aparece em `a` e a feita por `b[1] = [7]` não aparece.

**(c)** Reescreva a segunda linha de modo que nenhuma alteração em `b` (nem nas sublistas) afete `a`, sem usar nenhum módulo. Diga também qual função da biblioteca padrão faz isso para qualquer profundidade de aninhamento.$q$, $q$**(a)**

```
[[1, 2, 9], [3]]
[[1, 2, 9], [7]]
```

**(b)** `a[:]` cria uma lista EXTERNA nova, mas preenchida com as mesmas referências: `b[0]` e `a[0]` são o mesmo objeto `[1, 2]`, assim como `b[1]` e `a[1]`. Isso é uma cópia rasa.

- `b[0].append(9)` MUTA o objeto compartilhado, então a mudança é visível pelos dois nomes.
- `b[1] = [7]` não mexe em objeto nenhum: troca a referência guardada na posição 1 da lista `b` por uma lista nova. A lista `a` continua apontando para o `[3]` original.

A regra geral: mutar um objeto é visível por todos que o referenciam; reatribuir uma posição só afeta o contêiner onde a atribuição foi feita.

**(c)** Basta copiar também cada sublista:

```python
b = [sub[:] for sub in a]
```

Isso resolve um nível de aninhamento. Para qualquer profundidade, `copy.deepcopy(a)` (após `import copy`) percorre a estrutura inteira e duplica cada objeto mutável.$q$, $q$(a) `[[1, 2, 9], [3]]` e `[[1, 2, 9], [7]]`  (b) a fatia copia só a lista de fora; as sublistas são compartilhadas  (c) `b = [sub[:] for sub in a]`; `copy.deepcopy`$q$,
       $q$[{"id":"c1","item":"a","descricao":"Primeira linha correta: [[1, 2, 9], [3]]","pontos":1.5},{"id":"c2","item":"a","descricao":"Segunda linha correta: [[1, 2, 9], [7]]","pontos":1.5},{"id":"c3","item":"b","descricao":"Explica que a fatia copia só a lista externa e as sublistas são compartilhadas","pontos":2},{"id":"c4","item":"b","descricao":"Distingue mutação do objeto (append) de reatribuição da posição (b[1] = ...)","pontos":2},{"id":"c5","item":"c","descricao":"Propõe cópia das sublistas (ex.: [sub[:] for sub in a]) que funciona","pontos":2},{"id":"c6","item":"c","descricao":"Cita copy.deepcopy para aninhamento arbitrário","pontos":1}]$q$::jsonb, $q$dificil$q$, $q$Cópia rasa × cópia profunda de listas aninhadas$q$,
       null, null, null, null,
       15, null, '29c86f0b57d89996'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Programação I$q$) and lower(t.nome) = lower($q$Tipos Agregados$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$A potência $b^e$ (com $e$ inteiro, $e\ge0$) pode ser calculada com poucas multiplicações usando $b^e=\left(b^{\lfloor e/2\rfloor}\right)^2$ quando $e$ é par e $b^e=\left(b^{\lfloor e/2\rfloor}\right)^2\cdot b$ quando $e$ é ímpar.

**(a)** Escreva uma função **recursiva** `pot(b, e)` que implemente essa ideia, sem usar o operador de potência nem `pow`. A função deve fazer **uma única** chamada recursiva por execução.

**(b)** Para `pot(2, 13)`, liste a sequência de valores de `e` com que a função é chamada e conte quantas multiplicações são feitas no total.

**(c)** Um colega escreveu o caso ímpar como `return pot(b, e // 2) * pot(b, e // 2) * b`. O resultado continua correto? O que acontece com o número de chamadas quando $e$ cresce? Justifique.$q$, $q$**(a)** Guardar o resultado da chamada numa variável é o que garante uma chamada só:

```python
def pot(b, e):
    if e == 0:
        return 1
    m = pot(b, e // 2)
    if e % 2 == 0:
        return m * m
    return m * m * b
```

**(b)** As chamadas descem por divisão inteira: $e=13\to6\to3\to1\to0$ (5 chamadas). Na volta, contando multiplicações:

- $e=0$: devolve 1, nenhuma multiplicação;
- $e=1$ (ímpar): $1\cdot1\cdot2$, 2 multiplicações, devolve $2$;
- $e=3$ (ímpar): $2\cdot2\cdot2$, 2 multiplicações, devolve $8$;
- $e=6$ (par): $8\cdot8$, 1 multiplicação, devolve $64$;
- $e=13$ (ímpar): $64\cdot64\cdot2$, 2 multiplicações, devolve $8192=2^{13}$.

Total: $7$ multiplicações, contra $12$ de um laço que multiplica $b$ repetidamente. O número de chamadas é cerca de $\log_2 e+2$.

**(c)** O valor continua correto: as duas chamadas devolvem o mesmo número. Mas cada chamada ímpar passa a abrir DUAS chamadas, que por sua vez abrem duas cada uma, e assim por diante. A árvore de chamadas, que era uma linha de altura $\log_2 e$, vira uma árvore binária com cerca de $2^{\log_2 e}\approx e$ nós (no pior caso, quando os expoentes intermediários são ímpares). Todo o ganho da exponenciação rápida se perde: o custo volta a crescer linearmente com $e$, e ainda com o custo extra das chamadas de função.$q$, $q$(b) chamadas com $e=13,6,3,1,0$; 7 multiplicações (contra 12 do laço ingênuo)  (c) continua correto, mas a recursão dupla gera da ordem de $e$ chamadas em vez de $\log_2 e$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Caso base correto (e == 0 devolve 1)","pontos":1.5},{"id":"c2","item":"a","descricao":"Uma única chamada recursiva com e // 2, guardada numa variável","pontos":1.5},{"id":"c3","item":"a","descricao":"Trata corretamente os casos par e ímpar","pontos":1},{"id":"c4","item":"b","descricao":"Lista a sequência e = 13, 6, 3, 1, 0","pontos":1.5},{"id":"c5","item":"b","descricao":"Conta 7 multiplicações (aceitar contagem coerente com a própria implementação)","pontos":1.5},{"id":"c6","item":"c","descricao":"Afirma que o resultado continua correto","pontos":1},{"id":"c7","item":"c","descricao":"Explica que a chamada dupla multiplica as chamadas e o custo volta a ser da ordem de e","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Recursão: exponenciação rápida$q$,
       null, null, null, null,
       20, null, '9e1eb6f44333dbe7'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Programação I$q$) and lower(t.nome) = lower($q$Subprogramação e Escopo$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Considere o programa:

```python
contador = 0
def incrementa():
    global contador
    contador += 1
    return contador
def fabrica():
    n = 0
    def proximo():
        nonlocal n
        n += 1
        return n
    return proximo
a = fabrica()
b = fabrica()
print(incrementa(), incrementa(), a(), a(), b())
```

**(a)** O que é impresso?

**(b)** Explique por que `b()` não continua a contagem de `a()`, ainda que as duas funções tenham sido criadas pelo mesmo código.

**(c)** Se a linha `nonlocal n` for apagada, o que acontece, e em que momento (na definição de `fabrica`, na chamada `fabrica()` ou na chamada `a()`)? Justifique pela regra de escopo do Python.$q$, $q$**(a)** `1 2 1 2 1`. As duas chamadas a `incrementa` alteram a MESMA variável global (1, depois 2). As duas chamadas a `a` alteram o `n` da primeira execução de `fabrica` (1, depois 2). A chamada a `b` altera outro `n` (1).

**(b)** Cada execução de `fabrica()` cria um quadro novo, com sua própria variável local `n`, e uma função `proximo` nova que guarda uma referência a ESSE `n` (uma closure). `a` e `b` são duas closures diferentes, presas a duas variáveis `n` diferentes. A variável não morre quando `fabrica` termina, porque a closure ainda a referencia.

**(c)** Nada acontece ao definir `fabrica` nem ao chamar `fabrica()`, porque o corpo de `proximo` ainda não roda. Sem `nonlocal`, a atribuição `n += 1` faz de `n` uma variável LOCAL de `proximo` (o Python decide isso para o corpo inteiro da função, na compilação). Quando `a()` é chamada, `n += 1` tenta ler o `n` local antes de ele ter valor: `UnboundLocalError`. O `n` de `fabrica` só seria visível se fosse apenas lido, nunca atribuído.$q$, $q$(a) `1 2 1 2 1`  (b) cada chamada de `fabrica` cria um `n` novo, capturado só pela sua `proximo`  (c) `UnboundLocalError` na chamada `a()`$q$,
       $q$[{"id":"c1","item":"a","descricao":"Saída completa correta: 1 2 1 2 1","pontos":3},{"id":"c2","item":"b","descricao":"Explica que cada chamada de fabrica cria um n novo","pontos":1.5},{"id":"c3","item":"b","descricao":"Explica que proximo captura (closure) o n do seu próprio quadro","pontos":1.5},{"id":"c4","item":"c","descricao":"Identifica UnboundLocalError","pontos":1.5},{"id":"c5","item":"c","descricao":"Situa o erro na chamada a() e não antes","pontos":1},{"id":"c6","item":"c","descricao":"Justifica: atribuição torna n local à função inteira","pontos":1.5}]$q$::jsonb, $q$dificil$q$, $q$global, nonlocal e closures$q$,
       null, null, null, null,
       15, null, '614a5976ba477ec2'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Programação I$q$) and lower(t.nome) = lower($q$Subprogramação e Escopo$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$A função abaixo converte uma quantidade de segundos para o formato `HH:MM:SS`:

```python
def formata(seg):
    h = seg // 3600
    m = seg % 3600 // 60
    s = seg % 60
    return f"{h:02d}:{m:02d}:{s:02d}"
```

**(a)** Qual é o valor de `formata(3725)`? Mostre a conta de cada parte.

**(b)** Qual é o valor de `formata(-1)`? Explique o resultado a partir da definição de `//` e `%` em Python, e mostre que ele é coerente com a identidade `seg == 3600*h + 60*m + s`.

**(c)** Modifique a função para que um valor negativo seja exibido como o positivo correspondente precedido de `-` (por exemplo, `formata(-1)` deve dar `-00:00:01`).$q$, $q$**(a)** $h = 3725 // 3600 = 1$; o resto de $3725$ por $3600$ é $125$, e $125 // 60 = 2$, então $m=2$; $s = 3725 \bmod 60 = 5$. Resultado: `'01:02:05'`.

**(b)** Em Python, `//` arredonda para BAIXO e o resto tem o sinal do divisor, de modo que `a == b*(a//b) + a%b` sempre vale:

- $h = -1 // 3600 = -1$ (o piso de $-0{,}0003$);
- $-1 \bmod 3600 = 3599$, e $3599 // 60 = 59$, logo $m = 59$;
- $s = -1 \bmod 60 = 59$.

O especificador `02d` dá largura mínima 2 contando o sinal, então $h$ aparece como `-1`. Resultado: `'-1:59:59'`. É coerente: $3600\cdot(-1)+60\cdot59+59=-3600+3540+59=-1$. A conta está certa; o que está errado é a APRESENTAÇÃO, que ninguém lê como "menos um segundo".

**(c)** Separar o sinal e trabalhar com o valor absoluto:

```python
def formata(seg):
    sinal = "-" if seg < 0 else ""
    seg = abs(seg)
    h = seg // 3600
    m = seg % 3600 // 60
    s = seg % 60
    return f"{sinal}{h:02d}:{m:02d}:{s:02d}"
```

Com `seg` não negativo, piso e truncamento coincidem e o resultado é o esperado: `formata(-1)` devolve `'-00:00:01'`.$q$, $q$(a) `'01:02:05'`  (b) `'-1:59:59'`, pois $-1 = 3600\cdot(-1)+60\cdot59+59$  (c) separar o sinal e formatar `abs(seg)`$q$,
       $q$[{"id":"c1","item":"a","descricao":"Calcula h = 1, m = 2, s = 5 e obtém '01:02:05'","pontos":2},{"id":"c2","item":"b","descricao":"Obtém '-1:59:59'","pontos":2},{"id":"c3","item":"b","descricao":"Explica // como piso e o sinal do resto em Python","pontos":1.5},{"id":"c4","item":"b","descricao":"Verifica a identidade 3600·h + 60·m + s = -1","pontos":1.5},{"id":"c5","item":"c","descricao":"Separa o sinal e usa o valor absoluto","pontos":2},{"id":"c6","item":"c","descricao":"Função corrigida produz '-00:00:01'","pontos":1}]$q$::jsonb, $q$medio$q$, $q$Divisão inteira e resto na conversão de tempo$q$,
       null, null, null, null,
       15, null, '97ed7850c8cd4fd4'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Programação I$q$) and lower(t.nome) = lower($q$Operadores$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Escreva uma função `segundo_maior(v)` que recebe uma lista de inteiros e devolve o **segundo maior valor distinto** da lista, ou `None` se ele não existir.

Restrições: percorra a lista **uma única vez**, sem ordenar, sem criar outra lista ou conjunto e sem usar `max`, `sorted` ou `sort`.

**(a)** Escreva a função.

**(b)** Mostre o que ela devolve para `[5, 9, 9, 2, 7]`, `[4, 4, 4]` e `[-3, -8]`, acompanhando os valores das variáveis.

**(c)** Explique por que inicializar as duas variáveis com `0` seria um erro, dando uma entrada para a qual essa versão falha.$q$, $q$**(a)** Mantenha o maior (`m1`) e o segundo maior distinto (`m2`) vistos até agora, começando com `None`:

```python
def segundo_maior(v):
    m1 = None
    m2 = None
    for x in v:
        if m1 is None or x > m1:
            m2 = m1
            m1 = x
        elif x != m1 and (m2 is None or x > m2):
            m2 = x
    return m2
```

O ponto delicado é o `x != m1`: um valor igual ao maior não pode ocupar o segundo lugar, senão `[9, 9]` devolveria `9`. E quando surge um novo maior, o maior antigo desce para `m2`.

**(b)**

- `[5, 9, 9, 2, 7]`: após 5, $(m1,m2)=(5,\text{None})$; após 9, $(9,5)$; o segundo 9 é ignorado (igual a $m1$); o 2 não supera $m2$; o 7 supera $m2$: $(9,7)$. Devolve `7`.
- `[4, 4, 4]`: $m1=4$ e os outros 4 são ignorados; $m2$ continua `None`. Devolve `None`.
- `[-3, -8]`: $m1=-3$; $-8$ é diferente de $m1$ e $m2$ é `None`, então $m2=-8$. Devolve `-8`.

**(c)** Com `m1 = m2 = 0`, o algoritmo supõe que já viu um $0$. Para `[-3, -8]`, nenhum elemento supera $0$, e a função devolve `0` — um valor que nem está na lista. Também `[7]` devolveria `0` em vez de `None`. `None` (ou o primeiro elemento) é o valor inicial que não inventa dado.$q$, $q$(b) `7`, `None`, `-8`  (c) com zeros, `[-3, -8]` daria `0`, um valor que nem está na lista$q$,
       $q$[{"id":"c1","item":"a","descricao":"Usa dois acumuladores atualizados numa única varredura","pontos":2},{"id":"c2","item":"a","descricao":"Ao achar novo maior, desloca o maior antigo para o segundo","pontos":1.5},{"id":"c3","item":"a","descricao":"Ignora valores iguais ao maior (segundo maior DISTINTO)","pontos":1.5},{"id":"c4","item":"a","descricao":"Devolve None quando não há segundo valor distinto","pontos":1},{"id":"c5","item":"b","descricao":"Resultados 7, None e -8 com rastreio coerente","pontos":2},{"id":"c6","item":"c","descricao":"Explica a falha da inicialização com 0 com um contraexemplo válido","pontos":2}]$q$::jsonb, $q$dificil$q$, $q$Varredura única com dois acumuladores$q$,
       null, null, null, null,
       20, null, 'baef0a343ba2fede'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Programação I$q$) and lower(t.nome) = lower($q$Estruturas de Controle$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, $q$Queremos uma função `primeiro_unico(s)` que devolve o **primeiro caractere** da string `s` que aparece **exatamente uma vez**, ou `None` se não houver. Exemplos: `primeiro_unico("abacate")` devolve `'b'`; `primeiro_unico("arara")` devolve `None`.

Um aluno escreveu:

```python
def primeiro_unico(s):
    for c in s:
        if s.count(c) == 1:
            return c
    return None
```

**(a)** A função está correta? Quantas comparações de caracteres ela faz, aproximadamente, no pior caso, para uma string de tamanho $n$? Dê um exemplo de pior caso.

**(b)** Escreva uma versão que percorra a string apenas **duas vezes**, usando um dicionário.

**(c)** Para $n = 100\,000$, compare a ordem de grandeza do número de operações das duas versões.$q$, $q$**(a)** Está correta: percorre na ordem e devolve o primeiro com contagem 1. Mas `s.count(c)` percorre a string INTEIRA a cada chamada, então o laço custa até $n$ chamadas de $n$ comparações: cerca de $n^2$. O pior caso é quando a resposta está no fim ou não existe, por exemplo `"aabbcc...zz"`, em que todo caractere é contado e nenhum é único.

**(b)** Primeira passada conta; segunda passada procura, na ordem original:

```python
def primeiro_unico(s):
    cont = {}
    for c in s:
        cont[c] = cont.get(c, 0) + 1
    for c in s:
        if cont[c] == 1:
            return c
    return None
```

A segunda passada percorre `s` (e não o dicionário) para respeitar a ordem de aparição. Cada acesso ao dicionário custa, em média, tempo constante.

**(c)** Versão original: $n^2 = 10^{10}$ comparações — dezenas de segundos ou mais em Python. Versão com dicionário: cerca de $2n = 2\cdot10^5$ operações, uma fração de segundo. Multiplicar a entrada por 10 multiplica o tempo da primeira por 100 e o da segunda por 10.$q$, $q$(a) correta, mas quadrática: cerca de $n^2$ comparações (ex.: string sem caractere único)  (b) contar num dicionário e depois procurar o primeiro de contagem 1  (c) $\sim10^{10}$ contra $\sim2\cdot10^5$$q$,
       $q$[{"id":"c1","item":"a","descricao":"Reconhece que a função está correta","pontos":1},{"id":"c2","item":"a","descricao":"Identifica custo quadrático (s.count percorre a string a cada chamada)","pontos":2},{"id":"c3","item":"a","descricao":"Dá um exemplo válido de pior caso","pontos":1},{"id":"c4","item":"b","descricao":"Conta as ocorrências num dicionário em uma passada","pontos":2},{"id":"c5","item":"b","descricao":"Segunda passada na ordem original de s, devolvendo o primeiro com contagem 1 (ou None)","pontos":2},{"id":"c6","item":"c","descricao":"Compara ~10^10 com ~2·10^5 (ordens de grandeza corretas)","pontos":2}]$q$::jsonb, $q$medio$q$, $q$Contagem com dicionário e custo do algoritmo$q$,
       null, null, null, null,
       20, null, 'a8ca4532efdfe711'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower($q$Programação I$q$) and lower(t.nome) = lower($q$Algoritmos e Lógica de Programação$q$)
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;

-- Verificação: quantas discursivas por matéria (esperado: 83 no total)
select m.nome as materia, count(*) as discursivas
from questoes_discursivas q
join public.topicos t on t.id = q.topic_id
join public.materias m on m.id = t.materia_id
group by m.nome order by m.nome;

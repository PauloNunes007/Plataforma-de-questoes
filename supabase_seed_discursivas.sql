-- GERADO por web/scripts/gerar-seed-discursivas.mjs — não edite à mão.
-- Fonte: listas_questoes/discursivas/*.mjs (17 questões).
-- Roda depois de supabase_discursivas.sql. Idempotente (upsert por chave).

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

-- Verificação: quantas discursivas por matéria (esperado: 17 no total)
select m.nome as materia, count(*) as discursivas
from questoes_discursivas q
join public.topicos t on t.id = q.topic_id
join public.materias m on m.id = t.materia_id
group by m.nome order by m.nome;

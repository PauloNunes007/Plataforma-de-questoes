// Questões DISCURSIVAS autorais — Física I e Física II, nível de prova
// (2026-12-12). Mesmo formato de autorais_calculo.mjs (ver o cabeçalho de lá).
// Use g = 9,8 m/s² onde não for dito o contrário.

const r = String.raw;

export const QUESTOES = [
  // ──────────────────────────────── FÍSICA I ────────────────────────────────
  {
    materia: "Física I",
    topico: "Cinemática em Duas Dimensões",
    subtopico: "Lançamento oblíquo de um penhasco",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Uma pedra é lançada do alto de um penhasco de $45$ m de altura com velocidade de $20$ m/s, formando $37^\circ$ **acima** da horizontal. Use $g = 10$ m/s², $\sin37^\circ = 0{,}6$ e $\cos 37^\circ = 0{,}8$.

(a) Quanto tempo a pedra leva até atingir o solo abaixo do penhasco?

(b) A que distância horizontal da base do penhasco ela cai?

(c) Com que velocidade (módulo e direção) ela chega ao solo?`,
    resposta_final: r`(a) $t \approx 4{,}4$ s  (b) $x \approx 71$ m  (c) $|v| \approx 36$ m/s, cerca de $64^\circ$ abaixo da horizontal`,
    resolucao: r`Componentes iniciais: $v_{0x} = 20\cdot0{,}8 = 16$ m/s, $v_{0y} = 20\cdot0{,}6 = 12$ m/s (para cima). Origem no topo do penhasco, eixo $y$ para cima; o solo está em $y = -45$ m.

**(a)**
$$-45 = 12t - 5t^2 \;\Rightarrow\; 5t^2 - 12t - 45 = 0 \;\Rightarrow\; t = \frac{12 + \sqrt{144 + 900}}{10} = \frac{12 + \sqrt{1044}}{10} \approx \frac{12 + 32{,}3}{10} \approx 4{,}43\ \text{s}.$$
(A raiz negativa não tem sentido físico.)

**(b)** $x = v_{0x}\,t = 16\cdot4{,}43 \approx 71$ m.

**(c)** $v_x = 16$ m/s (constante). $v_y = 12 - 10\cdot4{,}43 \approx -32{,}3$ m/s. Então
$$|v| = \sqrt{16^2 + 32{,}3^2} \approx 36\ \text{m/s},\qquad \tan\theta = \frac{32{,}3}{16} \approx 2{,}02 \Rightarrow \theta \approx 64^\circ$$
abaixo da horizontal. (Confere por energia: $v^2 = 20^2 + 2\cdot10\cdot45 = 1300$, $v \approx 36$ m/s.)`,
    rubrica: [
      { descricao: "Decompõe a velocidade inicial: 16 m/s e 12 m/s", pontos: 1.5 },
      { item: "a", descricao: "Monta a equação do movimento vertical com o solo em −45 m", pontos: 2 },
      { item: "a", descricao: "Resolve a equação do 2º grau escolhendo a raiz positiva (≈ 4,4 s)", pontos: 1.5 },
      { item: "b", descricao: "Calcula o alcance ≈ 71 m usando o MU horizontal", pontos: 1.5 },
      { item: "c", descricao: "Calcula v_y final e o módulo ≈ 36 m/s (ou por energia)", pontos: 2 },
      { item: "c", descricao: "Dá a direção ≈ 64° abaixo da horizontal", pontos: 1.5 },
    ],
  },
  {
    materia: "Física I",
    topico: "Dinâmica do Movimento Retilíneo",
    subtopico: "Blocos ligados com atrito",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Um bloco $A$ de $4$ kg está sobre uma mesa horizontal com coeficiente de atrito cinético $\mu_c = 0{,}25$. Ele está ligado por um fio ideal, que passa por uma polia ideal na borda da mesa, a um bloco $B$ de $2$ kg pendurado. O sistema parte do repouso. Use $g = 10$ m/s².

(a) Faça os diagramas de corpo livre de $A$ e $B$.

(b) Calcule a aceleração do sistema e a tração no fio.

(c) Qual o menor coeficiente de atrito **estático** que manteria o sistema em repouso?`,
    resposta_final: r`(b) $a = \tfrac53 \approx 1{,}67$ m/s², $T \approx 16{,}7$ N  (c) $\mu_e = 0{,}5$`,
    resolucao: r`**(a)** Em $A$: peso $40$ N para baixo, normal $N = 40$ N para cima, tração $T$ para a polia, atrito cinético $f = \mu_c N = 10$ N oposto ao movimento. Em $B$: peso $20$ N para baixo e tração $T$ para cima.

**(b)** Como $m_Bg = 20$ N é maior que o atrito máximo de $10$ N, o sistema se move ($B$ desce). Segunda lei:
$$A:\; T - 10 = 4a \qquad B:\; 20 - T = 2a.$$
Somando: $10 = 6a \Rightarrow a = \frac53 \approx 1{,}67$ m/s². Então $T = 20 - 2\cdot\frac53 = \frac{50}{3}\approx16{,}7$ N.

(Note que $T < m_Bg$: se a tração fosse igual ao peso de $B$, ele não aceleraria.)

**(c)** Em repouso, $T = m_Bg = 20$ N e o atrito estático em $A$ precisa equilibrar $20$ N:
$$\mu_e\cdot40 \ge 20 \;\Rightarrow\; \mu_e \ge 0{,}5.$$`,
    rubrica: [
      { item: "a", descricao: "Diagramas corretos, com atrito em A e a mesma tração nos dois blocos", pontos: 2 },
      { item: "b", descricao: "Escreve a 2ª lei para cada bloco com o sinal correto", pontos: 2.5 },
      { item: "b", descricao: "Obtém a ≈ 1,67 m/s²", pontos: 1.5 },
      { item: "b", descricao: "Obtém T ≈ 16,7 N", pontos: 1.5 },
      { item: "c", descricao: "Iguala o atrito estático máximo a m_B g e obtém μe = 0,5", pontos: 2.5 },
    ],
  },
  {
    materia: "Física I",
    topico: "Dinâmica do Movimento no Plano",
    subtopico: "Curva compensada",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Uma curva de raio $R = 50$ m é inclinada de um ângulo $\theta$ em relação à horizontal.

(a) Mostre que, sem atrito, a velocidade com que um carro faz a curva com segurança é $v_0 = \sqrt{Rg\tan\theta}$. Calcule $\theta$ para $v_0 = 15$ m/s.

(b) Agora suponha atrito com $\mu_e = 0{,}4$ e a inclinação do item (a). Mostre que a velocidade **máxima** é
$$v_{\max} = \sqrt{Rg\,\frac{\sin\theta + \mu_e\cos\theta}{\cos\theta - \mu_e\sin\theta}}$$
e calcule-a. Use $g = 10$ m/s².`,
    resposta_final: r`(a) $\tan\theta = 0{,}45$, $\theta \approx 24^\circ$  (b) $v_{\max} \approx 23$ m/s`,
    resolucao: r`**(a)** Sem atrito, atuam o peso $mg$ e a normal $N$, perpendicular à pista. A resultante deve ser horizontal e centrípeta:
$$N\cos\theta = mg,\qquad N\sin\theta = \frac{mv_0^2}{R}.$$
Dividindo: $\tan\theta = \frac{v_0^2}{Rg}$, isto é, $v_0 = \sqrt{Rg\tan\theta}$. Com os dados: $\tan\theta = \frac{225}{500} = 0{,}45$, $\theta \approx 24{,}2^\circ$.

**(b)** Na velocidade máxima o carro tende a escorregar para fora, então o atrito aponta para baixo ao longo da pista, com $f = \mu_eN$:
$$\text{vertical: } N\cos\theta - \mu_eN\sin\theta = mg,$$
$$\text{horizontal: } N\sin\theta + \mu_eN\cos\theta = \frac{mv^2}{R}.$$
Dividindo:
$$\frac{v^2}{Rg} = \frac{\sin\theta + \mu_e\cos\theta}{\cos\theta - \mu_e\sin\theta}.$$
Dividindo numerador e denominador por $\cos\theta$: $\frac{\tan\theta+\mu_e}{1 - \mu_e\tan\theta} = \frac{0{,}45 + 0{,}4}{1 - 0{,}18} = \frac{0{,}85}{0{,}82} \approx 1{,}04$. Então
$$v_{\max} = \sqrt{500\cdot1{,}04} \approx 22{,}8\ \text{m/s}.$$`,
    rubrica: [
      { item: "a", descricao: "Diagrama com peso e normal; resultante horizontal centrípeta", pontos: 2 },
      { item: "a", descricao: "Deduz tg θ = v²/(Rg) e calcula θ ≈ 24°", pontos: 2 },
      { item: "b", descricao: "Identifica que o atrito aponta para baixo da pista na velocidade máxima", pontos: 2 },
      { item: "b", descricao: "Escreve as equações vertical e horizontal com o atrito decomposto", pontos: 2 },
      { item: "b", descricao: "Deduz a expressão e calcula v_max ≈ 23 m/s", pontos: 2 },
    ],
  },
  {
    materia: "Física I",
    topico: "Energia",
    subtopico: "Looping com atrito no trecho reto",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Um pequeno bloco de massa $m$ é solto do repouso a uma altura $h$ numa rampa sem atrito. No fim da rampa ele percorre um trecho horizontal de comprimento $d = 2$ m com coeficiente de atrito cinético $\mu = 0{,}2$ e, em seguida, entra num looping circular sem atrito de raio $R = 0{,}5$ m.

(a) Qual a velocidade mínima no topo do looping para que o bloco não perca contato com a pista?

(b) Qual a altura mínima $h$ de onde o bloco deve ser solto?

(c) Com essa altura mínima, qual a força normal no ponto mais **baixo** do looping, em função de $mg$?`,
    resposta_final: r`(a) $v_{\text{topo}} = \sqrt{gR}$  (b) $h_{\min} = \tfrac52R + \mu d = 1{,}65$ m  (c) $N = 6mg$`,
    resolucao: r`**(a)** No topo, a resultante centrípeta é $N + mg = \frac{mv^2}{R}$. No limite de perder contato, $N = 0$:
$$v_{\text{topo}}^2 = gR.$$

**(b)** Pelo teorema trabalho–energia, do ponto de soltura até o topo do looping (altura $2R$), só o atrito do trecho horizontal dissipa energia, $W_{at} = -\mu mgd$:
$$mgh - \mu mg d = mg(2R) + \tfrac12 m v_{\text{topo}}^2 = 2mgR + \tfrac12 mgR.$$
$$h_{\min} = \frac52R + \mu d = 1{,}25 + 0{,}4 = 1{,}65\ \text{m}.$$

**(c)** No ponto mais baixo, pela conservação de energia no looping (sem atrito):
$$\tfrac12mv_b^2 = \tfrac12mv_{\text{topo}}^2 + mg(2R) \Rightarrow v_b^2 = gR + 4gR = 5gR.$$
$$N - mg = \frac{mv_b^2}{R} = 5mg \;\Rightarrow\; N = 6mg.$$`,
    rubrica: [
      { item: "a", descricao: "Aplica a condição N = 0 no topo e obtém v² = gR", pontos: 2 },
      { item: "b", descricao: "Inclui o trabalho do atrito −μmgd no balanço de energia", pontos: 2.5 },
      { item: "b", descricao: "Obtém h_min = 5R/2 + μd = 1,65 m", pontos: 2 },
      { item: "c", descricao: "Calcula v² no ponto mais baixo = 5gR", pontos: 1.5 },
      { item: "c", descricao: "Aplica a 2ª lei radial e obtém N = 6mg", pontos: 2 },
    ],
  },
  {
    materia: "Física I",
    topico: "Impulso e Momento Linear",
    subtopico: "Pêndulo balístico",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Uma bala de $10$ g atinge um bloco de madeira de $2{,}0$ kg pendurado por fios leves e fica alojada nele. O conjunto sobe até $h = 5{,}0$ cm acima da posição inicial. Use $g = 10$ m/s².

(a) Determine a velocidade da bala antes do impacto. Explique claramente **quais grandezas se conservam em cada etapa** do processo e por quê.

(b) Que fração da energia cinética inicial da bala é dissipada na colisão?`,
    resposta_final: r`(a) $v \approx 201$ m/s  (b) cerca de $99{,}5\%$, isto é, $\tfrac{M}{m+M}$`,
    resolucao: r`**Etapa 1 – colisão (instantânea):** os fios ficam verticais durante o impacto, então não há força horizontal externa e o **momento linear** horizontal se conserva. A energia cinética **não** se conserva (colisão perfeitamente inelástica: deformação, calor).
$$mv = (m+M)V.$$

**Etapa 2 – subida:** só peso e tração atuam, e a tração não realiza trabalho (perpendicular ao movimento). A **energia mecânica** se conserva; o momento não (o peso e a tração têm resultante não nula).
$$\tfrac12(m+M)V^2 = (m+M)gh \Rightarrow V = \sqrt{2gh} = \sqrt{2\cdot10\cdot0{,}05} = 1{,}0\ \text{m/s}.$$

**(a)**
$$v = \frac{m+M}{m}\,V = \frac{2{,}01}{0{,}01}\cdot1{,}0 = 201\ \text{m/s}.$$

**(b)** $K_i = \tfrac12mv^2$ e $K_f = \tfrac12(m+M)V^2$. Usando $V = \frac{mv}{m+M}$:
$$\frac{K_f}{K_i} = \frac{m}{m+M}\quad\Rightarrow\quad \text{fração dissipada} = \frac{M}{m+M} = \frac{2}{2{,}01}\approx 0{,}995.$$
Cerca de $99{,}5\%$ da energia da bala vira calor e deformação.`,
    rubrica: [
      { item: "a", descricao: "Justifica conservação do momento na colisão (e não da energia cinética)", pontos: 2 },
      { item: "a", descricao: "Justifica conservação da energia mecânica na subida (e não do momento)", pontos: 2 },
      { item: "a", descricao: "Calcula V = √(2gh) = 1,0 m/s", pontos: 1.5 },
      { item: "a", descricao: "Obtém v ≈ 201 m/s", pontos: 1.5 },
      { item: "b", descricao: "Calcula a razão K_f/K_i = m/(m+M) e a fração dissipada ≈ 99,5%", pontos: 3 },
    ],
  },
  {
    materia: "Física I",
    topico: "Rotação de Corpo Rígido",
    subtopico: "Rolamento sem deslizamento",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Um cilindro maciço e uniforme ($I = \tfrac12MR^2$) parte do repouso e **rola sem deslizar** descendo um plano inclinado de ângulo $\theta$ e altura $h$.

(a) Usando conservação de energia, mostre que a velocidade do centro de massa na base é $v = \sqrt{\tfrac43gh}$.

(b) Usando as leis de Newton para translação e rotação, encontre a aceleração do centro de massa e a força de atrito.

(c) Qual o menor coeficiente de atrito estático para que o rolamento seja sem deslizamento?

(d) O atrito realiza trabalho neste movimento? Justifique.`,
    resposta_final: r`(a) $v = \sqrt{4gh/3}$  (b) $a = \tfrac23g\sin\theta$, $f = \tfrac13Mg\sin\theta$  (c) $\mu_e \ge \tfrac13\tan\theta$  (d) Não: o ponto de contato tem velocidade nula.`,
    resolucao: r`**(a)** A energia cinética tem parte de translação e de rotação, com $\omega = v/R$:
$$Mgh = \tfrac12Mv^2 + \tfrac12\cdot\tfrac12MR^2\cdot\frac{v^2}{R^2} = \tfrac34Mv^2 \;\Rightarrow\; v = \sqrt{\tfrac43gh}.$$

**(b)** Translação ao longo do plano: $Mg\sin\theta - f = Ma$. Rotação em torno do CM: $fR = I\alpha = \tfrac12MR^2\cdot\frac aR \Rightarrow f = \tfrac12Ma$. Substituindo:
$$Mg\sin\theta = \tfrac32Ma \;\Rightarrow\; a = \tfrac23g\sin\theta,\qquad f = \tfrac13Mg\sin\theta.$$

**(c)** O atrito é estático: $f \le \mu_eN = \mu_eMg\cos\theta$. Logo
$$\tfrac13Mg\sin\theta \le \mu_eMg\cos\theta \;\Rightarrow\; \mu_e \ge \tfrac13\tan\theta.$$

**(d)** Não. No rolamento sem deslizamento o ponto de contato está instantaneamente em repouso, então a força de atrito não desloca seu ponto de aplicação e não realiza trabalho. Por isso a energia mecânica se conserva no item (a), mesmo havendo atrito.`,
    rubrica: [
      { item: "a", descricao: "Inclui a energia de rotação com ω = v/R e obtém v = √(4gh/3)", pontos: 2.5 },
      { item: "b", descricao: "Escreve as equações de translação e de rotação corretamente", pontos: 2 },
      { item: "b", descricao: "Obtém a = (2/3)g sen θ e f = (1/3)Mg sen θ", pontos: 2 },
      { item: "c", descricao: "Impõe f ≤ μe N e obtém μe ≥ (1/3) tg θ", pontos: 2 },
      { item: "d", descricao: "Explica que o atrito não trabalha porque o ponto de contato está em repouso", pontos: 1.5 },
    ],
  },
  {
    materia: "Física I",
    topico: "Gravitação",
    subtopico: "Órbita circular e energia",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Um satélite de massa $m$ está em órbita circular de raio $r$ em torno da Terra (massa $M$).

(a) Mostre que a velocidade orbital é $v = \sqrt{GM/r}$ e que a energia mecânica total é $E = -\dfrac{GMm}{2r}$.

(b) Quanto trabalho os motores precisam realizar para levar o satélite da órbita de raio $r$ para a órbita de raio $2r$?

(c) Na nova órbita, a velocidade do satélite é maior ou menor? Por que isso não contradiz o fato de os motores terem fornecido energia?`,
    resposta_final: r`(b) $W = \dfrac{GMm}{4r}$  (c) Menor ($v$ cai por $\sqrt2$): a energia potencial sobe o dobro do que a cinética cai.`,
    resolucao: r`**(a)** A gravidade é a força centrípeta:
$$\frac{GMm}{r^2} = \frac{mv^2}{r} \;\Rightarrow\; v^2 = \frac{GM}{r}.$$
Então $K = \tfrac12mv^2 = \frac{GMm}{2r}$ e $U = -\frac{GMm}{r}$, de modo que
$$E = K + U = -\frac{GMm}{2r}.$$

**(b)**
$$W = E(2r) - E(r) = -\frac{GMm}{4r} + \frac{GMm}{2r} = \frac{GMm}{4r}.$$

**(c)** $v' = \sqrt{GM/2r} = v/\sqrt2$: **menor**. Não há contradição: $K$ caiu de $\frac{GMm}{2r}$ para $\frac{GMm}{4r}$ (variação $-\frac{GMm}{4r}$), mas $U$ subiu de $-\frac{GMm}{r}$ para $-\frac{GMm}{2r}$ (variação $+\frac{GMm}{2r}$). O saldo é $+\frac{GMm}{4r}$, exatamente o trabalho dos motores.`,
    rubrica: [
      { item: "a", descricao: "Iguala a força gravitacional à centrípeta e obtém v = √(GM/r)", pontos: 2 },
      { item: "a", descricao: "Calcula K e U e obtém E = −GMm/(2r)", pontos: 2 },
      { item: "b", descricao: "Calcula W = ΔE = GMm/(4r)", pontos: 2.5 },
      { item: "c", descricao: "Conclui que a velocidade diminui (fator √2)", pontos: 1.5 },
      { item: "c", descricao: "Explica pelo balanço ΔK < 0 e ΔU > 0 com soma igual ao trabalho", pontos: 2 },
    ],
  },
  {
    materia: "Física I",
    topico: "Oscilações",
    subtopico: "MHS com condições iniciais",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Um bloco de $0{,}5$ kg preso a uma mola de constante $k = 200$ N/m oscila sem atrito numa superfície horizontal. Em $t = 0$ ele está em $x = 0{,}03$ m, movendo-se no sentido **negativo** com velocidade de $0{,}8$ m/s.

(a) Calcule a frequência angular e o período.

(b) Determine a amplitude e a fase inicial, escrevendo $x(t) = A\cos(\omega t + \varphi)$.

(c) Qual a velocidade máxima do bloco e em que posição a energia cinética é igual à potencial?`,
    resposta_final: r`(a) $\omega = 20$ rad/s, $T = \tfrac{\pi}{10} \approx 0{,}31$ s  (b) $A = 0{,}05$ m, $\varphi = \arccos(0{,}6) \approx 0{,}93$ rad  (c) $v_{\max} = 1{,}0$ m/s; $x = \pm A/\sqrt2 \approx \pm0{,}035$ m`,
    resolucao: r`**(a)** $\omega = \sqrt{k/m} = \sqrt{400} = 20$ rad/s e $T = \frac{2\pi}{\omega} = \frac{\pi}{10}\approx0{,}314$ s.

**(b)** Pela energia (ou por $A^2 = x_0^2 + (v_0/\omega)^2$):
$$A = \sqrt{0{,}03^2 + \left(\frac{0{,}8}{20}\right)^2} = \sqrt{0{,}0009 + 0{,}0016} = 0{,}05\ \text{m}.$$
Com $x(0) = A\cos\varphi = 0{,}03 \Rightarrow \cos\varphi = 0{,}6$ e $v(0) = -A\omega\sin\varphi = -0{,}8 \Rightarrow \sin\varphi = 0{,}8 > 0$. Logo $\varphi = \arctan\frac43 \approx 0{,}93$ rad (primeiro quadrante — o sinal do seno é o que decide entre $\pm0{,}93$).

**(c)** $v_{\max} = A\omega = 0{,}05\cdot20 = 1{,}0$ m/s. Com $K = U$, cada uma vale metade da energia total: $\tfrac12kx^2 = \tfrac14kA^2 \Rightarrow x = \pm\frac{A}{\sqrt2}\approx\pm0{,}035$ m.`,
    rubrica: [
      { item: "a", descricao: "Calcula ω = 20 rad/s e T = π/10 s", pontos: 2 },
      { item: "b", descricao: "Obtém A = 0,05 m usando x₀ e v₀", pontos: 2.5 },
      { item: "b", descricao: "Determina φ usando o sinal da velocidade para escolher o quadrante", pontos: 2.5 },
      { item: "c", descricao: "Calcula v_max = 1,0 m/s", pontos: 1 },
      { item: "c", descricao: "Obtém x = ±A/√2 para K = U", pontos: 2 },
    ],
  },

  // ──────────────────────────────── FÍSICA II ───────────────────────────────
  {
    materia: "Física II",
    topico: "A Lei de Coulomb",
    subtopico: "Ponto de equilíbrio entre duas cargas",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Uma carga $q_1 = +4\,\mu\text{C}$ está em $x = 0$ e uma carga $q_2 = -1\,\mu\text{C}$ está em $x = 0{,}3$ m, ambas fixas.

(a) Em que ponto do eixo $x$ uma terceira carga $q_3$ ficaria em equilíbrio (força resultante nula)? Justifique por que não pode ser entre as cargas nem à esquerda de $q_1$.

(b) Esse equilíbrio é estável ou instável para deslocamentos ao longo do eixo $x$, se $q_3 > 0$?`,
    resposta_final: r`(a) $x = 0{,}6$ m  (b) Instável: deslocada para qualquer lado, a carga é empurrada para longe do ponto.`,
    resolucao: r`**(a)** O campo resultante precisa ser nulo no ponto (aí a força em qualquer $q_3$ é nula).
- **Entre as cargas:** o campo de $q_1$ (positiva) aponta para a direita e o de $q_2$ (negativa) também aponta para a direita, em direção a ela. Somam, não anulam.
- **À esquerda de $q_1$:** está mais perto da carga de maior módulo, então $|E_1| > |E_2|$ sempre.
- **À direita de $q_2$, em $x > 0{,}3$:** os campos têm sentidos opostos e a carga menor está mais perto, então pode anular:
$$\frac{k\cdot4}{x^2} = \frac{k\cdot1}{(x-0{,}3)^2} \;\Rightarrow\; 2(x - 0{,}3) = x \;\Rightarrow\; x = 0{,}6\ \text{m}.$$

**(b)** Para $x > 0{,}3$, compare os módulos $E_1 \propto \frac{4}{x^2}$ (para a direita) e $E_2 \propto \frac{1}{(x-0{,}3)^2}$ (para a esquerda, rumo a $q_2$).
- Um pouco **à direita** do ponto (ex.: $x = 1$): $4 > \frac{1}{0{,}49}\approx 2{,}04$, o campo resultante aponta para a direita e empurra $q_3 > 0$ para mais longe.
- Um pouco **à esquerda** (ex.: $x = 0{,}5$): $16 < 25$, o campo aponta para a esquerda e puxa $q_3$ para mais perto de $q_2$, também para longe do ponto.

Nos dois lados a força afasta $q_3$ do equilíbrio: ele é **instável** ao longo do eixo. (Para $q_3 < 0$ as forças se invertem e o equilíbrio ao longo do eixo passa a ser estável.)`,
    rubrica: [
      { item: "a", descricao: "Descarta a região entre as cargas (campos no mesmo sentido)", pontos: 2 },
      { item: "a", descricao: "Descarta a região à esquerda de q₁ (carga maior mais próxima)", pontos: 2 },
      { item: "a", descricao: "Iguala os módulos dos campos e obtém x = 0,6 m", pontos: 3 },
      { item: "b", descricao: "Analisa a força para pequenos deslocamentos dos dois lados e conclui corretamente (instável para q₃ > 0)", pontos: 3 },
    ],
  },
  {
    materia: "Física II",
    topico: "A Lei de Gauss",
    subtopico: "Esfera com densidade não uniforme",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Uma esfera isolante de raio $R$ tem densidade volumétrica de carga que cresce com a distância ao centro:
$$\rho(r) = \rho_0\,\frac{r}{R},\qquad 0 \le r \le R.$$

(a) Calcule a carga total $Q$ da esfera em função de $\rho_0$ e $R$.

(b) Use a Lei de Gauss para obter o módulo do campo elétrico $E(r)$ dentro ($r < R$) e fora ($r > R$) da esfera.

(c) Onde o campo é máximo? Esboce $E \times r$.`,
    resposta_final: r`(a) $Q = \pi\rho_0R^3$  (b) $E = \dfrac{\rho_0r^2}{4\varepsilon_0R}$ dentro; $E = \dfrac{\rho_0R^3}{4\varepsilon_0r^2}$ fora  (c) máximo em $r = R$`,
    resolucao: r`**(a)** A densidade varia com $r$, então somamos cascas de volume $4\pi r^2dr$:
$$Q = \int_0^R \rho_0\frac rR\,4\pi r^2\,dr = \frac{4\pi\rho_0}{R}\cdot\frac{R^4}{4} = \pi\rho_0R^3.$$

**(b)** Pela simetria esférica, $\vec E$ é radial e tem o mesmo módulo numa superfície gaussiana esférica de raio $r$: $\oint\vec E\cdot d\vec A = E\cdot4\pi r^2$.

*Dentro:* a carga envolvida é
$$q(r) = \int_0^r\rho_0\frac{s}{R}4\pi s^2\,ds = \frac{\pi\rho_0r^4}{R},\qquad E\cdot4\pi r^2 = \frac{\pi\rho_0r^4}{\varepsilon_0R} \Rightarrow E = \frac{\rho_0r^2}{4\varepsilon_0R}.$$

*Fora:* envolve toda a carga, $E\cdot4\pi r^2 = \frac{\pi\rho_0R^3}{\varepsilon_0} \Rightarrow E = \frac{\rho_0R^3}{4\varepsilon_0r^2}$ (igual ao de uma carga pontual $Q$).

**(c)** Dentro $E$ cresce como $r^2$; fora decai como $1/r^2$. Em $r = R$ as duas expressões dão $\frac{\rho_0R}{4\varepsilon_0}$ (o campo é contínuo), e esse é o máximo.`,
    rubrica: [
      { item: "a", descricao: "Integra a densidade em cascas esféricas (não multiplica ρ pelo volume)", pontos: 2 },
      { item: "a", descricao: "Obtém Q = πρ₀R³", pontos: 1 },
      { item: "b", descricao: "Escolhe a gaussiana esférica e justifica E constante sobre ela por simetria", pontos: 1.5 },
      { item: "b", descricao: "Calcula a carga envolvida q(r) = πρ₀r⁴/R e obtém E interno", pontos: 2.5 },
      { item: "b", descricao: "Obtém o campo externo", pontos: 1.5 },
      { item: "c", descricao: "Conclui que o máximo é em r = R, com o esboço (crescendo como r², decaindo como 1/r²)", pontos: 1.5 },
    ],
  },
  {
    materia: "Física II",
    topico: "Potencial Elétrico",
    subtopico: "Anel carregado: potencial, campo e energia",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Um anel fino de raio $a$ tem carga $Q > 0$ uniformemente distribuída.

(a) Calcule o potencial elétrico $V(z)$ num ponto do eixo do anel, a uma distância $z$ do centro.

(b) A partir de $V(z)$, obtenha o campo elétrico no eixo e determine em que ponto do eixo ele é máximo.

(c) Uma partícula de massa $m$ e carga $q > 0$ é solta do repouso no eixo, em $z = \sqrt3\,a$. Com que velocidade ela chega muito longe do anel?`,
    resposta_final: r`(a) $V = \dfrac{kQ}{\sqrt{a^2+z^2}}$  (b) $E_z = \dfrac{kQz}{(a^2+z^2)^{3/2}}$, máximo em $z = \pm\dfrac{a}{\sqrt2}$  (c) $v = \sqrt{\dfrac{kQq}{ma}}$`,
    resolucao: r`**(a)** Todo elemento $dq$ do anel está à mesma distância $\sqrt{a^2+z^2}$ do ponto. Como o potencial é escalar, basta somar:
$$V(z) = \int\frac{k\,dq}{\sqrt{a^2+z^2}} = \frac{kQ}{\sqrt{a^2+z^2}}.$$

**(b)** Por simetria só existe a componente $z$:
$$E_z = -\frac{dV}{dz} = \frac{kQz}{(a^2+z^2)^{3/2}}.$$
Derivando em relação a $z$: $\frac{dE_z}{dz} = kQ\frac{(a^2+z^2) - 3z^2}{(a^2+z^2)^{5/2}} = 0 \Rightarrow a^2 = 2z^2 \Rightarrow z = \pm\frac{a}{\sqrt2}$ (no centro e no infinito o campo é nulo).

**(c)** Só a força elétrica (conservativa) trabalha. Em $z = \sqrt3a$, $\sqrt{a^2+3a^2} = 2a$, e $V(\infty) = 0$:
$$qV(\sqrt3a) = \tfrac12mv^2 \;\Rightarrow\; \frac{kQq}{2a} = \frac12mv^2 \;\Rightarrow\; v = \sqrt{\frac{kQq}{ma}}.$$`,
    rubrica: [
      { item: "a", descricao: "Usa que todos os dq estão à mesma distância e obtém V(z)", pontos: 2.5 },
      { item: "b", descricao: "Obtém E_z = −dV/dz corretamente", pontos: 2 },
      { item: "b", descricao: "Encontra o máximo em z = a/√2", pontos: 2 },
      { item: "c", descricao: "Aplica conservação de energia com V(∞) = 0", pontos: 2 },
      { item: "c", descricao: "Obtém v = √(kQq/(ma))", pontos: 1.5 },
    ],
  },
  {
    materia: "Física II",
    topico: "Capacitores e Capacitância",
    subtopico: "Dielétrico preenchendo metade do capacitor",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Um capacitor de placas paralelas tem área $A$ e separação $d$. Um dielétrico de constante $\kappa$ é inserido de duas maneiras diferentes:

(a) uma placa de dielétrico de espessura $d/2$ cobrindo **toda a área**, encostada numa das placas;

(b) um bloco de dielétrico de espessura $d$ cobrindo **metade da área**.

Calcule a capacitância em cada caso, explicando qual associação (série ou paralelo) modela cada um.

(c) Mostre que, para qualquer $\kappa > 1$, a configuração (b) tem capacitância maior que a (a).`,
    resposta_final: r`(a) $C_a = \dfrac{2\kappa}{1+\kappa}\cdot\dfrac{\varepsilon_0A}{d}$  (b) $C_b = \dfrac{1+\kappa}{2}\cdot\dfrac{\varepsilon_0A}{d}$  (c) $(1+\kappa)^2 > 4\kappa \iff (\kappa-1)^2 > 0$`,
    resolucao: r`Seja $C_0 = \frac{\varepsilon_0A}{d}$.

**(a)** As duas camadas (ar e dielétrico) estão uma depois da outra entre as placas: a mesma carga atravessa as duas e as tensões se somam, então é **série** de dois capacitores de espessura $d/2$:
$$C_{\text{ar}} = \frac{\varepsilon_0A}{d/2} = 2C_0,\qquad C_{\kappa} = 2\kappa C_0,\qquad \frac1{C_a} = \frac{1}{2C_0} + \frac{1}{2\kappa C_0} \Rightarrow C_a = \frac{2\kappa}{1+\kappa}C_0.$$

**(b)** As duas metades estão lado a lado, sujeitas à **mesma tensão** entre as placas: **paralelo** de dois capacitores de área $A/2$:
$$C_b = \frac{\varepsilon_0(A/2)}{d} + \frac{\kappa\varepsilon_0(A/2)}{d} = \frac{1+\kappa}{2}C_0.$$

**(c)**
$$C_b > C_a \iff \frac{1+\kappa}{2} > \frac{2\kappa}{1+\kappa} \iff (1+\kappa)^2 > 4\kappa \iff (\kappa - 1)^2 > 0,$$
verdadeiro para todo $\kappa\neq1$. (Ex.: $\kappa = 3$ dá $C_a = 1{,}5C_0$ e $C_b = 2C_0$.)`,
    rubrica: [
      { item: "a", descricao: "Identifica a configuração (a) como série, com justificativa", pontos: 2 },
      { item: "a", descricao: "Calcula C_a = 2κC₀/(1+κ)", pontos: 2 },
      { item: "b", descricao: "Identifica a configuração (b) como paralelo, com justificativa", pontos: 2 },
      { item: "b", descricao: "Calcula C_b = (1+κ)C₀/2", pontos: 1.5 },
      { item: "c", descricao: "Reduz a desigualdade a (κ − 1)² > 0", pontos: 2.5 },
    ],
  },
  {
    materia: "Física II",
    topico: "Circuitos de Corrente Contínua",
    subtopico: "Leis de Kirchhoff com bateria sendo carregada",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Dois nós, $a$ (em cima) e $b$ (em baixo), são ligados por três ramos em paralelo:
- ramo 1: bateria ideal $\varepsilon_1 = 12$ V em série com $R_1 = 2\,\Omega$, com o polo positivo voltado para $a$;
- ramo 2: bateria ideal $\varepsilon_2 = 6$ V em série com $R_2 = 4\,\Omega$, também com o polo positivo voltado para $a$;
- ramo 3: só o resistor $R_3 = 6\,\Omega$.

(a) Determine a diferença de potencial $V_a - V_b$.

(b) Encontre a corrente (módulo e sentido) em cada ramo.

(c) A bateria $\varepsilon_2$ está fornecendo ou recebendo energia? Qual a potência correspondente?`,
    resposta_final: r`(a) $V_a - V_b = \tfrac{90}{11}\approx 8{,}18$ V  (b) $I_1 = \tfrac{21}{11}\approx1{,}91$ A subindo; $I_2 = \tfrac{6}{11}\approx0{,}55$ A **descendo** pela bateria 2; $I_3 = \tfrac{15}{11}\approx1{,}36$ A descendo  (c) recebendo, $\tfrac{36}{11}\approx3{,}3$ W`,
    resolucao: r`Seja $V = V_a - V_b$. Escrevendo cada corrente no sentido "subindo para $a$" nos ramos com bateria e "descendo" no resistor:
$$I_1 = \frac{12 - V}{2},\qquad I_2 = \frac{6 - V}{4},\qquad I_3 = \frac{V}{6}.$$

**(a)** Lei dos nós em $a$: o que chega sobe pelos ramos 1 e 2 e sai pelo ramo 3:
$$\frac{12-V}{2} + \frac{6-V}{4} = \frac V6.$$
Multiplicando por 12: $72 - 6V + 18 - 3V = 2V \Rightarrow 11V = 90 \Rightarrow V = \frac{90}{11}\approx8{,}18$ V.

**(b)**
$$I_1 = \frac{12 - 90/11}{2} = \frac{21}{11}\ \text{A},\quad I_2 = \frac{6 - 90/11}{4} = -\frac{6}{11}\ \text{A},\quad I_3 = \frac{15}{11}\ \text{A}.$$
O sinal negativo de $I_2$ quer dizer que a corrente no ramo 2 **desce**: entra pelo polo positivo da bateria 2. Confere: $\frac{21}{11} - \frac{6}{11} = \frac{15}{11}$.

**(c)** A corrente atravessa $\varepsilon_2$ do $+$ para o $-$: a bateria está sendo **carregada** (recebe energia), com potência $\varepsilon_2|I_2| = 6\cdot\frac{6}{11} = \frac{36}{11}\approx3{,}3$ W.`,
    rubrica: [
      { item: "a", descricao: "Escreve as correntes dos ramos em função da tensão entre os nós (ou monta as malhas)", pontos: 2.5 },
      { item: "a", descricao: "Aplica a lei dos nós e obtém V = 90/11 V", pontos: 2 },
      { item: "b", descricao: "Obtém as três correntes com valores corretos", pontos: 2 },
      { item: "b", descricao: "Interpreta o sinal negativo de I₂ como corrente no sentido oposto", pontos: 1.5 },
      { item: "c", descricao: "Conclui que a bateria 2 recebe energia, com potência ≈ 3,3 W", pontos: 2 },
    ],
  },
  {
    materia: "Física II",
    topico: "Circuitos de Corrente Contínua",
    subtopico: "Circuito RC e balanço de energia",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Um capacitor de $C = 10\,\mu\text{F}$, inicialmente descarregado, é ligado em $t = 0$ a uma bateria ideal de $\varepsilon = 10$ V através de um resistor de $R = 100\,\text{k}\Omega$.

(a) Escreva $q(t)$ e $i(t)$ e calcule a constante de tempo.

(b) Quanto tempo leva para a tensão no capacitor chegar a $9$ V?

(c) Ao fim do carregamento, calcule a energia fornecida pela bateria, a energia armazenada no capacitor e a energia dissipada no resistor. Mostre, integrando $i^2R$, que a energia dissipada **não depende de $R$**.`,
    resposta_final: r`(a) $\tau = RC = 1$ s  (b) $t = \tau\ln10 \approx 2{,}3$ s  (c) bateria $1{,}0$ mJ, capacitor $0{,}5$ mJ, resistor $0{,}5$ mJ ($=\tfrac12C\varepsilon^2$)`,
    resolucao: r`**(a)** A malha dá $\varepsilon = iR + \frac qC$, com solução
$$q(t) = C\varepsilon\left(1 - e^{-t/\tau}\right),\qquad i(t) = \frac{dq}{dt} = \frac{\varepsilon}{R}e^{-t/\tau},\qquad \tau = RC = 10^5\cdot10^{-5} = 1\ \text{s}.$$

**(b)** $V_C = \varepsilon(1 - e^{-t/\tau}) = 9 \Rightarrow e^{-t/\tau} = 0{,}1 \Rightarrow t = \tau\ln 10 \approx 2{,}30$ s.

**(c)** Carga final $Q = C\varepsilon = 10^{-4}$ C.
- Bateria: $W = \varepsilon Q = C\varepsilon^2 = 10^{-5}\cdot100 = 1{,}0$ mJ.
- Capacitor: $U = \tfrac12C\varepsilon^2 = 0{,}5$ mJ.
- Resistor:
$$\int_0^\infty i^2R\,dt = \frac{\varepsilon^2}{R}\int_0^\infty e^{-2t/RC}\,dt = \frac{\varepsilon^2}{R}\cdot\frac{RC}{2} = \tfrac12C\varepsilon^2 = 0{,}5\ \text{mJ}.$$
O $R$ cancela: um resistor maior dissipa com corrente menor por mais tempo, e o total é sempre metade do que a bateria entrega.`,
    rubrica: [
      { item: "a", descricao: "Escreve q(t) e i(t) corretos e τ = 1 s", pontos: 2.5 },
      { item: "b", descricao: "Resolve 1 − e^(−t/τ) = 0,9 e obtém t ≈ 2,3 s", pontos: 2 },
      { item: "c", descricao: "Calcula a energia da bateria (Cε²) e a do capacitor (Cε²/2)", pontos: 2 },
      { item: "c", descricao: "Integra i²R e obtém Cε²/2, mostrando que R cancela", pontos: 3.5 },
    ],
  },
  {
    materia: "Física II",
    topico: "O Campo Magnético",
    subtopico: "Lei de Ampère num fio espesso",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`Um fio cilíndrico longo de raio $R$ conduz uma corrente $I$ distribuída uniformemente pela seção reta.

(a) Use a Lei de Ampère para obter o módulo de $\vec B$ a uma distância $r$ do eixo, para $r < R$ e para $r > R$.

(b) Em que distâncias do eixo o campo vale **metade** do seu valor máximo?

(c) Descreva a direção das linhas de campo e justifique a escolha da curva amperiana.`,
    resposta_final: r`(a) $B = \dfrac{\mu_0Ir}{2\pi R^2}$ dentro; $B = \dfrac{\mu_0I}{2\pi r}$ fora  (b) $r = R/2$ e $r = 2R$  (c) circunferências concêntricas ao eixo`,
    resolucao: r`**(c) (simetria primeiro)** Pela simetria cilíndrica, $\vec B$ é tangente a circunferências centradas no eixo (regra da mão direita), com módulo que só depende de $r$. Por isso a amperiana é uma circunferência de raio $r$: nela $\vec B\parallel d\vec\ell$ e $|\vec B|$ é constante, então $\oint\vec B\cdot d\vec\ell = B\cdot2\pi r$.

**(a)** *Dentro:* a corrente envolvida é proporcional à área, $I_{\text{env}} = I\frac{r^2}{R^2}$:
$$B\cdot2\pi r = \mu_0I\frac{r^2}{R^2} \Rightarrow B = \frac{\mu_0Ir}{2\pi R^2}.$$
*Fora:* $I_{\text{env}} = I$, $B = \frac{\mu_0I}{2\pi r}$.

**(b)** O máximo é na superfície, $B_{\max} = \frac{\mu_0I}{2\pi R}$. Dentro, $B$ é linear em $r$: metade em $r = R/2$. Fora, $B\propto1/r$: metade em $r = 2R$.`,
    rubrica: [
      { item: "c", descricao: "Justifica as linhas circulares e a escolha da amperiana circular", pontos: 2 },
      { item: "a", descricao: "Calcula a corrente envolvida proporcional à área (Ir²/R²)", pontos: 2.5 },
      { item: "a", descricao: "Obtém B interno e B externo", pontos: 2.5 },
      { item: "b", descricao: "Identifica o máximo em r = R e as duas distâncias R/2 e 2R", pontos: 3 },
    ],
  },
  {
    materia: "Física II",
    topico: "Indução Eletromagnética",
    subtopico: "Barra deslizando em trilhos (freio magnético)",
    dificuldade: "dificil",
    tempo_estimado_min: 25,
    enunciado: r`Uma barra condutora de massa $m$ e comprimento $L$ desliza sem atrito sobre dois trilhos horizontais ligados por um resistor $R$ (despreze as outras resistências). Há um campo magnético uniforme $B$ perpendicular ao plano dos trilhos. Em $t = 0$ a barra tem velocidade $v_0$ e nenhuma outra força atua além da magnética.

(a) Determine a fem induzida, a corrente e a força magnética sobre a barra quando sua velocidade é $v$. Use a Lei de Lenz para justificar o sentido da força.

(b) Obtenha $v(t)$.

(c) Qual a distância total percorrida pela barra até parar?

(d) Mostre que a energia total dissipada no resistor é igual à energia cinética inicial da barra.`,
    resposta_final: r`(a) $\varepsilon = BLv$, $i = \tfrac{BLv}{R}$, $F = \tfrac{B^2L^2v}{R}$ oposta a $v$  (b) $v = v_0e^{-t/\tau}$, $\tau = \tfrac{mR}{B^2L^2}$  (c) $x = \tfrac{mv_0R}{B^2L^2}$  (d) $\int i^2R\,dt = \tfrac12mv_0^2$`,
    resolucao: r`**(a)** A área do circuito cresce a uma taxa $Lv$, então $|\varepsilon| = \frac{d\Phi}{dt} = BLv$ e $i = \frac{BLv}{R}$. A força na barra é $F = iLB = \frac{B^2L^2v}{R}$. Pela Lei de Lenz, a corrente induzida se opõe ao aumento de fluxo, e o efeito mecânico disso é **frear** a barra: a força é oposta a $\vec v$.

**(b)**
$$m\frac{dv}{dt} = -\frac{B^2L^2}{R}v \;\Rightarrow\; v(t) = v_0\,e^{-t/\tau},\qquad \tau = \frac{mR}{B^2L^2}.$$

**(c)**
$$x_{\text{total}} = \int_0^\infty v_0e^{-t/\tau}\,dt = v_0\tau = \frac{mv_0R}{B^2L^2}.$$
(A barra para "só no infinito", mas percorre uma distância finita.)

**(d)**
$$\int_0^\infty i^2R\,dt = \int_0^\infty\frac{B^2L^2v_0^2}{R}e^{-2t/\tau}\,dt = \frac{B^2L^2v_0^2}{R}\cdot\frac{\tau}{2} = \frac{B^2L^2v_0^2}{R}\cdot\frac{mR}{2B^2L^2} = \frac12mv_0^2.$$
Toda a energia cinética vira calor no resistor, como exige a conservação de energia.`,
    rubrica: [
      { item: "a", descricao: "Obtém ε = BLv e i = BLv/R", pontos: 1.5 },
      { item: "a", descricao: "Obtém F = B²L²v/R e justifica pelo Lenz que ela freia a barra", pontos: 2 },
      { item: "b", descricao: "Monta a EDO m dv/dt = −(B²L²/R)v e resolve: v = v₀e^(−t/τ)", pontos: 2.5 },
      { item: "c", descricao: "Integra v(t) e obtém x = mv₀R/(B²L²)", pontos: 2 },
      { item: "d", descricao: "Integra i²R e mostra que dá ½mv₀²", pontos: 2 },
    ],
  },
  {
    materia: "Física II",
    topico: "Oscilações Eletromagnéticas e CA",
    subtopico: "RLC série na ressonância",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Um circuito RLC série tem $R = 10\,\Omega$, $L = 0{,}10$ H e $C = 10\,\mu\text{F}$, alimentado por uma fonte de tensão eficaz $V_{\text{ef}} = 100$ V com frequência angular ajustável.

(a) Determine a frequência angular de ressonância e a corrente eficaz nessa frequência.

(b) Calcule a tensão eficaz no indutor e no capacitor na ressonância. Elas podem ser **maiores** que a tensão da fonte? Explique por que isso não viola a lei das malhas.

(c) Para $\omega = 500$ rad/s, calcule a impedância, a corrente eficaz e o fator de potência. O circuito é predominantemente indutivo ou capacitivo?`,
    resposta_final: r`(a) $\omega_0 = 1000$ rad/s, $I = 10$ A  (b) $V_L = V_C = 1000$ V  (c) $Z \approx 150$ Ω, $I \approx 0{,}67$ A, $\cos\phi \approx 0{,}067$; capacitivo`,
    resolucao: r`**(a)** $\omega_0 = \frac{1}{\sqrt{LC}} = \frac{1}{\sqrt{0{,}1\cdot10^{-5}}} = \frac{1}{10^{-3}} = 1000$ rad/s. Na ressonância $X_L = X_C$, então $Z = R$ e $I = \frac{100}{10} = 10$ A.

**(b)** $X_L = \omega_0L = 100\,\Omega$ e $X_C = \frac{1}{\omega_0C} = 100\,\Omega$, logo
$$V_L = V_C = 10\cdot100 = 1000\ \text{V},$$
dez vezes a tensão da fonte. A lei das malhas vale para os valores **instantâneos** (ou para os fasores), não para os valores eficazes somados: $v_L$ e $v_C$ estão defasadas de $180^\circ$ e se cancelam a cada instante, sobrando $v_R = v_{\text{fonte}}$. (O fator $\frac{\omega_0L}{R} = 10$ é o fator de qualidade $Q$ do circuito.)

**(c)** $X_L = 500\cdot0{,}1 = 50\,\Omega$ e $X_C = \frac{1}{500\cdot10^{-5}} = 200\,\Omega$.
$$Z = \sqrt{10^2 + (50-200)^2} = \sqrt{100 + 22500} \approx 150{,}3\,\Omega,\qquad I = \frac{100}{150{,}3}\approx0{,}67\ \text{A},\qquad \cos\phi = \frac RZ \approx 0{,}067.$$
Como $X_C > X_L$, o circuito é **capacitivo** (a corrente está adiantada em relação à tensão). Abaixo da ressonância é sempre assim.`,
    rubrica: [
      { item: "a", descricao: "Calcula ω₀ = 1000 rad/s e usa Z = R para obter I = 10 A", pontos: 2 },
      { item: "b", descricao: "Calcula X_L = X_C = 100 Ω e V_L = V_C = 1000 V", pontos: 2 },
      { item: "b", descricao: "Explica com a defasagem de 180° por que isso não viola a lei das malhas", pontos: 2 },
      { item: "c", descricao: "Calcula X_L, X_C e Z ≈ 150 Ω", pontos: 2 },
      { item: "c", descricao: "Obtém I ≈ 0,67 A, cos φ ≈ 0,067 e conclui que é capacitivo", pontos: 2 },
    ],
  },
];

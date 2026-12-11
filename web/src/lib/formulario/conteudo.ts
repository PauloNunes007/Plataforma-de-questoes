// Formulário de exatas — o "resumão" que todo aluno do ciclo básico monta à
// mão na véspera da prova. Conteúdo estático (não vem do banco): muda pouco,
// não depende do aluno, e assim a página abre instantânea e funciona dentro
// da questão discursiva sem ida ao servidor.
//
// Cada fórmula é LaTeX puro (sem $), renderizado em modo display pelo KaTeX.
// `nota` é uma linha curta de quando usar / condição de validade.

export type Formula = { nome: string; tex: string; nota?: string };
export type Secao = { id: string; disciplina: Disciplina; titulo: string; formulas: Formula[] };
export type Disciplina = "Cálculo I" | "Cálculo II e III" | "Trigonometria" | "Física I" | "Física II";

export const DISCIPLINAS: Disciplina[] = ["Cálculo I", "Cálculo II e III", "Trigonometria", "Física I", "Física II"];

export const SECOES: Secao[] = [
  // ─────────────────────────────── CÁLCULO I ───────────────────────────────
  {
    id: "limites",
    disciplina: "Cálculo I",
    titulo: "Limites notáveis",
    formulas: [
      { nome: "Limite fundamental trigonométrico", tex: String.raw`\lim_{x\to 0}\frac{\operatorname{sen} x}{x} = 1` },
      { nome: "Limite exponencial fundamental", tex: String.raw`\lim_{x\to \pm\infty}\left(1+\frac{1}{x}\right)^{x} = e` },
      { nome: "Variante com k", tex: String.raw`\lim_{x\to 0}\left(1+kx\right)^{1/x} = e^{k}` },
      { nome: "Exponencial", tex: String.raw`\lim_{x\to 0}\frac{a^{x}-1}{x} = \ln a` },
      { nome: "Cosseno", tex: String.raw`\lim_{x\to 0}\frac{1-\cos x}{x^{2}} = \frac{1}{2}` },
      {
        nome: "Regra de L'Hospital",
        tex: String.raw`\lim_{x\to a}\frac{f(x)}{g(x)} = \lim_{x\to a}\frac{f'(x)}{g'(x)}`,
        nota: "Só para formas 0/0 ou ∞/∞ — confira antes de derivar.",
      },
    ],
  },
  {
    id: "regras-derivacao",
    disciplina: "Cálculo I",
    titulo: "Regras de derivação",
    formulas: [
      { nome: "Definição", tex: String.raw`f'(x) = \lim_{h\to 0}\frac{f(x+h)-f(x)}{h}` },
      { nome: "Produto", tex: String.raw`(fg)' = f'g + fg'` },
      { nome: "Quociente", tex: String.raw`\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^{2}}` },
      { nome: "Regra da cadeia", tex: String.raw`\left(f(g(x))\right)' = f'(g(x))\,g'(x)` },
      { nome: "Função inversa", tex: String.raw`\left(f^{-1}\right)'(y) = \frac{1}{f'(x)},\quad y = f(x)` },
      { nome: "Reta tangente", tex: String.raw`y - f(a) = f'(a)(x-a)` },
    ],
  },
  {
    id: "tabela-derivadas",
    disciplina: "Cálculo I",
    titulo: "Tabela de derivadas",
    formulas: [
      { nome: "Potência", tex: String.raw`\frac{d}{dx}x^{n} = n\,x^{n-1}` },
      { nome: "Exponencial", tex: String.raw`\frac{d}{dx}e^{x} = e^{x},\qquad \frac{d}{dx}a^{x} = a^{x}\ln a` },
      { nome: "Logaritmo", tex: String.raw`\frac{d}{dx}\ln x = \frac{1}{x},\qquad \frac{d}{dx}\log_a x = \frac{1}{x\ln a}` },
      { nome: "Seno e cosseno", tex: String.raw`(\operatorname{sen}x)' = \cos x,\qquad (\cos x)' = -\operatorname{sen}x` },
      { nome: "Tangente e secante", tex: String.raw`(\operatorname{tg}x)' = \sec^{2}x,\qquad (\sec x)' = \sec x\,\operatorname{tg}x` },
      { nome: "Cotangente e cossecante", tex: String.raw`(\operatorname{cotg}x)' = -\operatorname{cossec}^{2}x,\qquad (\operatorname{cossec}x)' = -\operatorname{cossec}x\,\operatorname{cotg}x` },
      { nome: "Arco seno e arco cosseno", tex: String.raw`(\operatorname{arcsen}x)' = \frac{1}{\sqrt{1-x^{2}}},\qquad (\arccos x)' = -\frac{1}{\sqrt{1-x^{2}}}` },
      { nome: "Arco tangente", tex: String.raw`(\operatorname{arctg}x)' = \frac{1}{1+x^{2}}` },
    ],
  },
  {
    id: "aplicacoes-derivada",
    disciplina: "Cálculo I",
    titulo: "Aplicações da derivada",
    formulas: [
      { nome: "Ponto crítico", tex: String.raw`f'(c) = 0 \ \text{ ou } \ f'(c) \text{ não existe}` },
      { nome: "Teste da 2ª derivada", tex: String.raw`f'(c)=0,\ f''(c)>0 \Rightarrow \text{mín. local};\quad f''(c)<0 \Rightarrow \text{máx. local}` },
      { nome: "Teorema do Valor Médio", tex: String.raw`f'(c) = \frac{f(b)-f(a)}{b-a},\quad c\in(a,b)`, nota: "f contínua em [a,b] e derivável em (a,b)." },
      { nome: "Concavidade", tex: String.raw`f''>0 \Rightarrow \text{côncava p/ cima};\quad f''<0 \Rightarrow \text{côncava p/ baixo}` },
      { nome: "Aproximação linear", tex: String.raw`f(x) \approx f(a) + f'(a)(x-a)` },
    ],
  },
  {
    id: "tabela-integrais",
    disciplina: "Cálculo I",
    titulo: "Integrais imediatas",
    formulas: [
      { nome: "Potência", tex: String.raw`\int x^{n}\,dx = \frac{x^{n+1}}{n+1} + C,\quad n\neq -1` },
      { nome: "1/x", tex: String.raw`\int \frac{dx}{x} = \ln|x| + C` },
      { nome: "Exponencial", tex: String.raw`\int e^{x}dx = e^{x} + C,\qquad \int a^{x}dx = \frac{a^{x}}{\ln a} + C` },
      { nome: "Seno e cosseno", tex: String.raw`\int \operatorname{sen}x\,dx = -\cos x + C,\qquad \int\cos x\,dx = \operatorname{sen}x + C` },
      { nome: "Tangente", tex: String.raw`\int \operatorname{tg}x\,dx = -\ln|\cos x| + C = \ln|\sec x| + C` },
      { nome: "Secante", tex: String.raw`\int \sec x\,dx = \ln|\sec x + \operatorname{tg}x| + C` },
      { nome: "Secante ao quadrado", tex: String.raw`\int \sec^{2}x\,dx = \operatorname{tg}x + C` },
      { nome: "Arco tangente", tex: String.raw`\int \frac{dx}{a^{2}+x^{2}} = \frac{1}{a}\operatorname{arctg}\frac{x}{a} + C` },
      { nome: "Arco seno", tex: String.raw`\int \frac{dx}{\sqrt{a^{2}-x^{2}}} = \operatorname{arcsen}\frac{x}{a} + C` },
    ],
  },
  {
    id: "tecnicas-integracao",
    disciplina: "Cálculo I",
    titulo: "Técnicas de integração",
    formulas: [
      { nome: "Teorema Fundamental do Cálculo", tex: String.raw`\int_a^b f(x)\,dx = F(b) - F(a),\quad F' = f` },
      { nome: "TFC (forma derivada)", tex: String.raw`\frac{d}{dx}\int_a^{g(x)} f(t)\,dt = f(g(x))\,g'(x)` },
      { nome: "Substituição", tex: String.raw`\int f(g(x))\,g'(x)\,dx = \int f(u)\,du,\quad u = g(x)` },
      { nome: "Por partes", tex: String.raw`\int u\,dv = uv - \int v\,du`, nota: "LIATE: Log, Inversa trig., Algébrica, Trig., Exponencial — escolha u nessa ordem." },
      { nome: "Substituição trig. — √(a²−x²)", tex: String.raw`x = a\operatorname{sen}\theta,\quad \sqrt{a^{2}-x^{2}} = a\cos\theta` },
      { nome: "Substituição trig. — √(a²+x²)", tex: String.raw`x = a\operatorname{tg}\theta,\quad \sqrt{a^{2}+x^{2}} = a\sec\theta` },
      { nome: "Substituição trig. — √(x²−a²)", tex: String.raw`x = a\sec\theta,\quad \sqrt{x^{2}-a^{2}} = a\operatorname{tg}\theta` },
      { nome: "Frações parciais (fatores lineares)", tex: String.raw`\frac{P(x)}{(x-a)(x-b)} = \frac{A}{x-a} + \frac{B}{x-b}` },
    ],
  },
  {
    id: "aplicacoes-integral",
    disciplina: "Cálculo I",
    titulo: "Aplicações da integral",
    formulas: [
      { nome: "Área entre curvas", tex: String.raw`A = \int_a^b \left[f(x) - g(x)\right]dx,\quad f \ge g` },
      { nome: "Volume — discos/arruelas", tex: String.raw`V = \pi\int_a^b \left[R(x)^{2} - r(x)^{2}\right]dx` },
      { nome: "Volume — cascas cilíndricas", tex: String.raw`V = 2\pi\int_a^b x\,f(x)\,dx` },
      { nome: "Comprimento de arco", tex: String.raw`L = \int_a^b \sqrt{1 + \left[f'(x)\right]^{2}}\,dx` },
      { nome: "Valor médio", tex: String.raw`f_{\text{méd}} = \frac{1}{b-a}\int_a^b f(x)\,dx` },
    ],
  },

  // ───────────────────────────── CÁLCULO II e III ──────────────────────────
  {
    id: "edo",
    disciplina: "Cálculo II e III",
    titulo: "Equações diferenciais",
    formulas: [
      { nome: "Separável", tex: String.raw`\frac{dy}{dx} = g(x)h(y) \;\Rightarrow\; \int\frac{dy}{h(y)} = \int g(x)\,dx` },
      { nome: "Linear de 1ª ordem — fator integrante", tex: String.raw`y' + p(x)y = q(x),\quad \mu = e^{\int p(x)dx},\quad (\mu y)' = \mu q` },
      { nome: "2ª ordem homogênea — característica", tex: String.raw`ay'' + by' + cy = 0 \;\Rightarrow\; ar^{2} + br + c = 0` },
      { nome: "Raízes reais distintas", tex: String.raw`y = C_1e^{r_1x} + C_2e^{r_2x}` },
      { nome: "Raiz dupla", tex: String.raw`y = (C_1 + C_2x)\,e^{rx}` },
      { nome: "Raízes complexas α ± βi", tex: String.raw`y = e^{\alpha x}\left(C_1\cos\beta x + C_2\operatorname{sen}\beta x\right)` },
    ],
  },
  {
    id: "varias-variaveis",
    disciplina: "Cálculo II e III",
    titulo: "Funções de várias variáveis",
    formulas: [
      { nome: "Gradiente", tex: String.raw`\nabla f = \left(f_x,\, f_y,\, f_z\right)` },
      { nome: "Derivada direcional", tex: String.raw`D_{\vec u}f = \nabla f\cdot\vec u,\quad |\vec u| = 1` },
      { nome: "Plano tangente a z = f(x,y)", tex: String.raw`z = f(a,b) + f_x(a,b)(x-a) + f_y(a,b)(y-b)` },
      { nome: "Regra da cadeia", tex: String.raw`\frac{dz}{dt} = \frac{\partial z}{\partial x}\frac{dx}{dt} + \frac{\partial z}{\partial y}\frac{dy}{dt}` },
      { nome: "Teste da 2ª derivada", tex: String.raw`D = f_{xx}f_{yy} - f_{xy}^{2}`, nota: "D>0 e f_xx>0: mínimo; D>0 e f_xx<0: máximo; D<0: sela; D=0: inconclusivo." },
      { nome: "Multiplicadores de Lagrange", tex: String.raw`\nabla f = \lambda\,\nabla g,\quad g(x,y) = k` },
    ],
  },
  {
    id: "integrais-multiplas",
    disciplina: "Cálculo II e III",
    titulo: "Integrais múltiplas e coordenadas",
    formulas: [
      { nome: "Polares", tex: String.raw`x = r\cos\theta,\ y = r\operatorname{sen}\theta,\quad dA = r\,dr\,d\theta` },
      { nome: "Cilíndricas", tex: String.raw`dV = r\,dz\,dr\,d\theta` },
      { nome: "Esféricas", tex: String.raw`x = \rho\operatorname{sen}\phi\cos\theta,\ y = \rho\operatorname{sen}\phi\operatorname{sen}\theta,\ z = \rho\cos\phi,\quad dV = \rho^{2}\operatorname{sen}\phi\,d\rho\,d\phi\,d\theta` },
      { nome: "Mudança de variáveis (jacobiano)", tex: String.raw`dx\,dy = \left|\frac{\partial(x,y)}{\partial(u,v)}\right|du\,dv` },
    ],
  },
  {
    id: "calculo-vetorial",
    disciplina: "Cálculo II e III",
    titulo: "Cálculo vetorial",
    formulas: [
      { nome: "Integral de linha (campo)", tex: String.raw`\int_C \vec F\cdot d\vec r = \int_a^b \vec F(\vec r(t))\cdot\vec r\,'(t)\,dt` },
      { nome: "Teorema de Green", tex: String.raw`\oint_C P\,dx + Q\,dy = \iint_D\left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right)dA`, nota: "C fechada, simples, orientada no sentido anti-horário." },
      { nome: "Divergente e rotacional", tex: String.raw`\operatorname{div}\vec F = \nabla\cdot\vec F,\qquad \operatorname{rot}\vec F = \nabla\times\vec F` },
      { nome: "Teorema de Stokes", tex: String.raw`\oint_C \vec F\cdot d\vec r = \iint_S (\nabla\times\vec F)\cdot d\vec S` },
      { nome: "Teorema de Gauss", tex: String.raw`\iint_S \vec F\cdot d\vec S = \iiint_E \nabla\cdot\vec F\,dV` },
      { nome: "Campo conservativo", tex: String.raw`\vec F = \nabla f \;\Rightarrow\; \int_C\vec F\cdot d\vec r = f(B) - f(A)` },
    ],
  },

  // ───────────────────────────── TRIGONOMETRIA ─────────────────────────────
  {
    id: "identidades",
    disciplina: "Trigonometria",
    titulo: "Identidades",
    formulas: [
      { nome: "Fundamental", tex: String.raw`\operatorname{sen}^{2}x + \cos^{2}x = 1` },
      { nome: "Derivadas da fundamental", tex: String.raw`1 + \operatorname{tg}^{2}x = \sec^{2}x,\qquad 1 + \operatorname{cotg}^{2}x = \operatorname{cossec}^{2}x` },
      { nome: "Arco duplo", tex: String.raw`\operatorname{sen}2x = 2\operatorname{sen}x\cos x,\qquad \cos 2x = \cos^{2}x - \operatorname{sen}^{2}x` },
      { nome: "Redução de potência", tex: String.raw`\operatorname{sen}^{2}x = \frac{1-\cos 2x}{2},\qquad \cos^{2}x = \frac{1+\cos 2x}{2}`, nota: "A favorita das integrais de sen² e cos²." },
      { nome: "Soma de arcos", tex: String.raw`\operatorname{sen}(a\pm b) = \operatorname{sen}a\cos b \pm \cos a\operatorname{sen}b` },
      { nome: "Soma de arcos (cosseno)", tex: String.raw`\cos(a\pm b) = \cos a\cos b \mp \operatorname{sen}a\operatorname{sen}b` },
      { nome: "Lei dos cossenos", tex: String.raw`c^{2} = a^{2} + b^{2} - 2ab\cos\gamma` },
    ],
  },
  {
    id: "valores-notaveis",
    disciplina: "Trigonometria",
    titulo: "Valores notáveis",
    formulas: [
      { nome: "30°", tex: String.raw`\operatorname{sen}\tfrac{\pi}{6} = \tfrac12,\quad \cos\tfrac{\pi}{6} = \tfrac{\sqrt3}{2},\quad \operatorname{tg}\tfrac{\pi}{6} = \tfrac{\sqrt3}{3}` },
      { nome: "45°", tex: String.raw`\operatorname{sen}\tfrac{\pi}{4} = \cos\tfrac{\pi}{4} = \tfrac{\sqrt2}{2},\quad \operatorname{tg}\tfrac{\pi}{4} = 1` },
      { nome: "60°", tex: String.raw`\operatorname{sen}\tfrac{\pi}{3} = \tfrac{\sqrt3}{2},\quad \cos\tfrac{\pi}{3} = \tfrac12,\quad \operatorname{tg}\tfrac{\pi}{3} = \sqrt3` },
    ],
  },

  // ─────────────────────────────── FÍSICA I ────────────────────────────────
  {
    id: "cinematica",
    disciplina: "Física I",
    titulo: "Cinemática",
    formulas: [
      { nome: "MRUV — posição", tex: String.raw`x = x_0 + v_0t + \tfrac12 a t^{2}` },
      { nome: "MRUV — velocidade", tex: String.raw`v = v_0 + at` },
      { nome: "Torricelli", tex: String.raw`v^{2} = v_0^{2} + 2a\,\Delta x` },
      { nome: "Lançamento — alcance", tex: String.raw`R = \frac{v_0^{2}\operatorname{sen}2\theta}{g}`, nota: "Lançamento e chegada no mesmo nível." },
      { nome: "Altura máxima", tex: String.raw`H = \frac{v_0^{2}\operatorname{sen}^{2}\theta}{2g}` },
      { nome: "Movimento circular", tex: String.raw`v = \omega r,\qquad a_c = \frac{v^{2}}{r} = \omega^{2}r` },
    ],
  },
  {
    id: "dinamica",
    disciplina: "Física I",
    titulo: "Dinâmica",
    formulas: [
      { nome: "2ª lei de Newton", tex: String.raw`\sum\vec F = m\vec a` },
      { nome: "Atrito", tex: String.raw`f_e \le \mu_e N,\qquad f_c = \mu_c N` },
      { nome: "Força centrípeta", tex: String.raw`F_c = \frac{mv^{2}}{r}` },
      { nome: "Lei de Hooke", tex: String.raw`F = -kx` },
      { nome: "Gravitação", tex: String.raw`F = \frac{G\,m_1m_2}{r^{2}},\qquad U = -\frac{G\,m_1m_2}{r}` },
    ],
  },
  {
    id: "energia-momento",
    disciplina: "Física I",
    titulo: "Energia e momento",
    formulas: [
      { nome: "Trabalho", tex: String.raw`W = \int \vec F\cdot d\vec r = F\,d\cos\theta` },
      { nome: "Teorema trabalho–energia", tex: String.raw`W_{\text{total}} = \Delta K = \tfrac12 mv_f^{2} - \tfrac12 mv_i^{2}` },
      { nome: "Energias potenciais", tex: String.raw`U_g = mgh,\qquad U_e = \tfrac12 kx^{2}` },
      { nome: "Conservação da energia", tex: String.raw`K_i + U_i = K_f + U_f + |W_{\text{atrito}}|` },
      { nome: "Potência", tex: String.raw`P = \frac{dW}{dt} = \vec F\cdot\vec v` },
      { nome: "Impulso e momento", tex: String.raw`\vec J = \int\vec F\,dt = \Delta\vec p,\qquad \vec p = m\vec v` },
      { nome: "Centro de massa", tex: String.raw`x_{cm} = \frac{\sum m_i x_i}{\sum m_i}` },
      { nome: "Colisão elástica (1D, m₂ parado)", tex: String.raw`v_{1f} = \frac{m_1-m_2}{m_1+m_2}v_{1i},\qquad v_{2f} = \frac{2m_1}{m_1+m_2}v_{1i}` },
    ],
  },
  {
    id: "rotacao",
    disciplina: "Física I",
    titulo: "Rotação e oscilações",
    formulas: [
      { nome: "Torque", tex: String.raw`\vec\tau = \vec r\times\vec F,\qquad \sum\tau = I\alpha` },
      { nome: "Momento de inércia", tex: String.raw`I = \sum m_ir_i^{2},\qquad I = I_{cm} + Md^{2}`, nota: "Steiner (eixos paralelos)." },
      { nome: "Inércias comuns", tex: String.raw`I_{\text{disco}} = \tfrac12MR^{2},\quad I_{\text{esfera}} = \tfrac25MR^{2},\quad I_{\text{barra, centro}} = \tfrac{1}{12}ML^{2}` },
      { nome: "Energia de rotação e rolamento", tex: String.raw`K = \tfrac12 I\omega^{2},\qquad v_{cm} = \omega R` },
      { nome: "Momento angular", tex: String.raw`\vec L = I\vec\omega,\qquad \sum\vec\tau = \frac{d\vec L}{dt}` },
      { nome: "MHS", tex: String.raw`x(t) = A\cos(\omega t + \phi),\quad \omega = \sqrt{\frac{k}{m}}` },
      { nome: "Pêndulo simples", tex: String.raw`T = 2\pi\sqrt{\frac{L}{g}}` },
    ],
  },

  // ─────────────────────────────── FÍSICA II ───────────────────────────────
  {
    id: "fluidos",
    disciplina: "Física II",
    titulo: "Fluidos",
    formulas: [
      { nome: "Pressão hidrostática", tex: String.raw`p = p_0 + \rho g h` },
      { nome: "Empuxo (Arquimedes)", tex: String.raw`E = \rho_{\text{fluido}}\,V_{\text{sub}}\,g` },
      { nome: "Continuidade", tex: String.raw`A_1v_1 = A_2v_2` },
      { nome: "Bernoulli", tex: String.raw`p + \tfrac12\rho v^{2} + \rho g y = \text{constante}` },
    ],
  },
  {
    id: "ondas",
    disciplina: "Física II",
    titulo: "Ondas",
    formulas: [
      { nome: "Onda harmônica", tex: String.raw`y(x,t) = A\operatorname{sen}(kx - \omega t),\quad v = \frac{\omega}{k} = \lambda f` },
      { nome: "Velocidade na corda", tex: String.raw`v = \sqrt{\frac{T}{\mu}}` },
      { nome: "Harmônicos (corda presa)", tex: String.raw`f_n = \frac{n\,v}{2L},\quad n = 1, 2, 3, \dots` },
      { nome: "Intensidade sonora", tex: String.raw`\beta = 10\log\frac{I}{I_0}\ \text{dB}` },
      { nome: "Efeito Doppler", tex: String.raw`f' = f\,\frac{v \pm v_o}{v \mp v_f}` },
    ],
  },
  {
    id: "termodinamica",
    disciplina: "Física II",
    titulo: "Termodinâmica",
    formulas: [
      { nome: "Calor sensível e latente", tex: String.raw`Q = mc\,\Delta T,\qquad Q = mL` },
      { nome: "Gás ideal", tex: String.raw`pV = nRT` },
      { nome: "1ª lei", tex: String.raw`\Delta E_{\text{int}} = Q - W` },
      { nome: "Trabalho do gás", tex: String.raw`W = \int p\,dV,\qquad W_{\text{isot}} = nRT\ln\frac{V_f}{V_i}` },
      { nome: "Adiabática", tex: String.raw`pV^{\gamma} = \text{constante},\quad \gamma = \frac{C_p}{C_v}` },
      { nome: "Rendimento", tex: String.raw`\eta = \frac{W}{Q_q} = 1 - \frac{Q_f}{Q_q},\qquad \eta_{\text{Carnot}} = 1 - \frac{T_f}{T_q}` },
      { nome: "Entropia", tex: String.raw`\Delta S = \int\frac{dQ_{\text{rev}}}{T}` },
    ],
  },
];

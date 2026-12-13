// Física II — lote 4 (2026-12-12): só médio/difícil, priorizando os tópicos
// com menos questão difícil (Coulomb, Corrente, Capacitores, Potencial, CA)
// sem deixar de lado os outros. Autorais.
//
// Conferência por outro caminho: campos por integração numérica da
// distribuição (Biot-Savart, Coulomb ponto a ponto), circuitos por Kirchhoff
// resolvido como sistema linear, transitórios por Runge-Kutta na EDO.
//
// Rode: node listas_questoes/gerado/scripts/fisica2_lote4.mjs
import { q, finalizar, R, simpson, dupla, bissecao, otimizar, rk4, rk4Sistema, norma, cross, sub } from "./calculo23_kit.mjs";

const F2 = "Física II";
const TCL = "A Lei de Coulomb";
const TE = "O Campo Elétrico";
const TG = "A Lei de Gauss";
const TP = "Potencial Elétrico";
const TCP = "Capacitores e Capacitância";
const TI = "Corrente e Resistência Elétricas";
const TCC = "Circuitos de Corrente Contínua";
const TB = "O Campo Magnético";
const TIN = "Indução Eletromagnética";
const TCA = "Oscilações Eletromagnéticas e CA";
const { sqrt, sin, cos, log, PI } = Math;
const K = 9e9;

function resolver(A, b) {
  const n = A.length;
  const M = A.map((l, i) => [...l, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    [M[p], M[c]] = [M[c], M[p]];
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      const f = M[i][c] / M[c][c];
      for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j];
    }
  }
  return M.map((l, i) => l[n] / l[i]);
}
// força de Coulomb (2D) sobre a carga em p, devida às cargas [{q, x, y}]
const forca2d = (q0, p, cargas) =>
  cargas.reduce((F, c) => {
    const d = [p[0] - c.x, p[1] - c.y];
    const r = Math.hypot(...d);
    return [F[0] + (q0 * c.q * d[0]) / r ** 3, F[1] + (q0 * c.q * d[1]) / r ** 3];
  }, [0, 0]);

// ===========================================================================
// Lei de Coulomb
// ===========================================================================
q(
  F2, TCL, "Ponto de equilíbrio entre duas cargas", "medio",
  R`Uma carga de $+4\ \mu\mathrm{C}$ está em $x=0$ e outra de $+1\ \mu\mathrm{C}$ em $x=3$ m. Em que posição $x$, em metros, uma terceira carga (de qualquer sinal) fica em equilíbrio sob a ação das duas?`,
  R`$2$`,
  [R`$1$`, R`$1{,}5$`, R`$2{,}4$`, R`$6$`],
  R`Como as duas cargas têm o mesmo sinal, o equilíbrio fica ENTRE elas, mais perto da menor. Igualando as forças: $\dfrac{4}{x^{2}}=\dfrac{1}{(3-x)^{2}}$, então $\dfrac{x}{3-x}=2$ e $x=2$ m. O resultado não depende do sinal nem do valor da terceira carga. $2{,}4$ m vem de repartir a distância na proporção LINEAR das cargas.`,
  2,
  () => bissecao((x) => forca2d(1, [x, 0], [{ q: 4, x: 0, y: 0 }, { q: 1, x: 3, y: 0 }])[0], 0.5, 2.9)
);

q(
  F2, TCL, "Esferas que se tocam e se afastam", "medio",
  R`Duas esferas condutoras idênticas, com cargas $+6\ \mu\mathrm{C}$ e $-2\ \mu\mathrm{C}$, atraem-se com força $F$ a uma certa distância. Elas são encostadas e depois recolocadas na MESMA distância. A nova força, em unidades de $F$, vale:`,
  R`$\dfrac{1}{3}$`,
  [R`$\dfrac{2}{3}$`, R`$1$`, R`$3$`, R`$\dfrac{4}{3}$`],
  R`Antes: $|F|\propto6\cdot2=12$ (atração). Ao se tocarem, esferas idênticas dividem a carga TOTAL: $\tfrac{6-2}{2}=+2\ \mu\mathrm{C}$ cada. Depois: $|F'|\propto2\cdot2=4$, e agora é REPULSÃO. Razão dos módulos: $\tfrac{4}{12}=\tfrac13$. Quem divide os módulos ($\tfrac{6+2}{2}=4$) acha $\tfrac{16}{12}=\tfrac43$.`,
  1 / 3,
  () => {
    const antes = Math.abs(6 * -2);
    const qf = (6 + -2) / 2;
    return Math.abs(qf * qf) / antes;
  }
);

q(
  F2, TCL, "Força no quarto vértice do quadrado", "dificil",
  R`Cargas iguais $+q$ ocupam três vértices de um quadrado de lado $a$. Uma quarta carga $+q$ é colocada no vértice restante. O módulo da força sobre ela, em unidades de $\dfrac{kq^{2}}{a^{2}}$, é:`,
  R`$\sqrt{2}+\dfrac{1}{2}$`,
  [R`$\dfrac{5}{2}$`, R`$\sqrt{2}$`, R`$\dfrac{\sqrt{2}+1}{2}$`, R`$3$`],
  R`As duas cargas adjacentes dão forças perpendiculares de módulo $1$ cada, cuja soma tem módulo $\sqrt2$ e aponta ao longo da diagonal. A carga oposta, à distância $a\sqrt2$, dá $\tfrac{1}{2}$ na MESMA direção. Total: $\sqrt2+\tfrac12\approx1{,}91$. Somar os três módulos ($\tfrac52$) ignora que as forças não são paralelas.`,
  sqrt(2) + 0.5,
  () => norma(forca2d(1, [1, 1], [{ q: 1, x: 0, y: 0 }, { q: 1, x: 1, y: 0 }, { q: 1, x: 0, y: 1 }]))
);

// ===========================================================================
// Campo elétrico
// ===========================================================================
q(
  F2, TE, "Onde o campo no eixo de um anel é máximo", "dificil",
  R`Um anel fino de raio $R$ tem carga $Q$ uniformemente distribuída. A que distância do centro, ao longo do eixo, como fração de $R$, o campo elétrico é MÁXIMO?`,
  R`$\dfrac{\sqrt{2}}{2}$`,
  [R`$1$`, R`$\dfrac{1}{2}$`, R`$\dfrac{\sqrt{3}}{3}$`, R`$\sqrt{2}$`],
  R`No eixo, $E(z)=\dfrac{kQz}{(z^{2}+R^{2})^{3/2}}$: é nulo no centro (por simetria) e cai como $1/z^{2}$ longe, então tem um máximo no meio. $E'(z)=0$ dá $(z^{2}+R^{2})-3z^{2}=0$, ou $z=\tfrac{R}{\sqrt2}\approx0{,}71R$.`,
  sqrt(2) / 2,
  () => otimizar((z) => {
    // soma o campo axial de 400 cargas pontuais no anel (R = 1)
    let Ez = 0;
    for (let i = 0; i < 400; i++) {
      const t = (2 * PI * i) / 400;
      const d = [-cos(t), -sin(t), z];
      Ez += d[2] / norma(d) ** 3;
    }
    return Ez;
  }, [[0.05, 3]], "max").p[0],
  { tol: 1e-3 }
);

q(
  F2, TE, "Campo de um bastão finito na mediatriz", "dificil",
  R`Um bastão fino de comprimento $2d$ tem densidade linear de carga $\lambda$ uniforme. Qual o módulo do campo elétrico num ponto da mediatriz, à distância $d$ do centro do bastão, em unidades de $\dfrac{k\lambda}{d}$?`,
  R`$\sqrt{2}$`,
  [R`$2$`, R`$1$`, R`$2\sqrt{2}$`, R`$\dfrac{\sqrt{2}}{2}$`],
  R`Só a componente perpendicular sobrevive. Com o elemento em $x$: $E=\int_{-d}^{d}\dfrac{k\lambda\,d}{(x^{2}+d^{2})^{3/2}}dx=\dfrac{k\lambda}{d}\left[\dfrac{x}{\sqrt{x^{2}+d^{2}}}\right]_{-d}^{d}=\dfrac{k\lambda}{d}\cdot\dfrac{2}{\sqrt2}=\sqrt2\,\dfrac{k\lambda}{d}$. A alternativa $2$ é o fio INFINITO ($\tfrac{2k\lambda}{d}$): perto de $71\%$ dele, já que as pontas distantes contribuem pouco.`,
  sqrt(2),
  () => {
    const Ex = simpson((x) => 1 / (x * x + 1) ** 1.5, -1, 1, 2000); // λ = k = d = 1
    return Ex;
  }
);

// ===========================================================================
// Lei de Gauss
// ===========================================================================
q(
  F2, TG, "Esfera com densidade crescente", "dificil",
  R`Uma esfera isolante de raio $R$ tem densidade de carga $\rho(r)=\rho_0\,\dfrac{r}{R}$. Qual a razão entre o campo em $r=R/2$ e o campo na superfície?`,
  R`$\dfrac{1}{4}$`,
  [R`$\dfrac{1}{2}$`, R`$\dfrac{1}{8}$`, R`$1$`, R`$\dfrac{1}{16}$`],
  R`A carga interna é $Q(r)=\int_0^r\rho_0\tfrac{s}{R}\,4\pi s^{2}ds=\dfrac{\pi\rho_0r^{4}}{R}$. Por Gauss, $E\cdot4\pi r^{2}=\dfrac{Q(r)}{\varepsilon_0}$, logo $E\propto r^{2}$ dentro. Então $\dfrac{E(R/2)}{E(R)}=\left(\tfrac12\right)^{2}=\tfrac14$. Com densidade uniforme seria $\tfrac12$ ($E\propto r$).`,
  0.25,
  () => {
    const Qint = (r) => simpson((s) => s * 4 * PI * s * s, 0, r, 400);
    return Qint(0.5) / 0.25 / (Qint(1) / 1);
  }
);

q(
  F2, TG, "Carga no vértice de um cubo", "dificil",
  R`Uma carga pontual $q$ está exatamente num VÉRTICE de um cubo. Qual o fluxo elétrico através da superfície do cubo, em unidades de $\dfrac{q}{\varepsilon_0}$?`,
  R`$\dfrac{1}{8}$`,
  [R`$\dfrac{1}{6}$`, R`$\dfrac{1}{24}$`, R`$\dfrac{1}{4}$`, R`$1$`],
  R`Oito cubos iguais encostados nesse vértice envolvem a carga por completo, e por simetria cada um recebe o mesmo fluxo: $\tfrac{1}{8}\cdot\tfrac{q}{\varepsilon_0}$. As três faces que tocam o vértice não têm fluxo (o campo é paralelo a elas); as três faces opostas levam $\tfrac{1}{24}$ cada. A alternativa $\tfrac16$ é o fluxo por UMA face quando a carga está no CENTRO do cubo.`,
  1 / 8,
  () => {
    // carga na origem, cubo [0,1]³; fluxo pelas três faces opostas, q/ε0 = 1 → E = r/(4π r³)
    const face = dupla((y, z) => 1 / (4 * PI * (1 + y * y + z * z) ** 1.5), 0, 1, 0, 1, 200);
    return 3 * face;
  },
  { tol: 1e-5 }
);

// ===========================================================================
// Potencial elétrico
// ===========================================================================
q(
  F2, TP, "Energia para montar um triângulo de cargas", "medio",
  R`Que trabalho, em joules, é preciso para trazer do infinito três cargas de $2{,}0\ \mu\mathrm{C}$ e colocá-las nos vértices de um triângulo equilátero de lado $0{,}30$ m? Use $k=9\times10^{9}\ \mathrm{N\,m^{2}/C^{2}}$.`,
  R`$0{,}36$`,
  [R`$0{,}12$`, R`$0{,}24$`, R`$0{,}72$`, R`$1{,}08$`],
  R`A energia de configuração soma um termo por PAR de cargas, e há três pares: $U=3\cdot\dfrac{kq^{2}}{a}=3\cdot\dfrac{9\times10^{9}\cdot4\times10^{-12}}{0{,}30}=3\cdot0{,}12=0{,}36$ J. Contar cada par duas vezes dá $0{,}72$; contar só os pares da última carga trazida, $0{,}24$.`,
  0.36,
  () => {
    const p = [[0, 0], [0.3, 0], [0.15, 0.15 * sqrt(3)]];
    let U = 0;
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) U += (K * 4e-12) / Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
    return U;
  },
  { tol: 1e-6 }
);

q(
  F2, TP, "Potencial no centro de uma esfera carregada", "dificil",
  R`Uma esfera ISOLANTE de raio $R$ tem carga $Q$ distribuída uniformemente no volume. Qual a razão entre o potencial no centro e o potencial na superfície (com $V=0$ no infinito)?`,
  R`$\dfrac{3}{2}$`,
  [R`$1$`, R`$2$`, R`$\dfrac{1}{2}$`, R`$3$`],
  R`Na superfície, $V(R)=\tfrac{kQ}{R}$. Dentro, $E=\tfrac{kQr}{R^{3}}$, e indo da superfície ao centro o potencial sobe $\int_0^R\tfrac{kQr}{R^{3}}dr=\tfrac{kQ}{2R}$. Logo $V(0)=\tfrac{3kQ}{2R}$ e a razão é $\tfrac32$. A resposta $1$ vale para uma esfera CONDUTORA, onde o campo interno é nulo.`,
  1.5,
  () => {
    // V(0) = ∫_0^∞ E dr com kQ = R = 1
    const dentro = simpson((r) => r, 0, 1, 200);
    const fora = simpson((r) => 1 / (r * r), 1, 2000, 200000) + 1 / 2000;
    return (dentro + fora) / 1;
  },
  { tol: 1e-4 }
);

q(
  F2, TP, "Próton e partícula alfa acelerados pela mesma ddp", "medio",
  R`Um próton e uma partícula alfa (carga $2e$, massa $4m_p$) partem do repouso e são acelerados pela MESMA diferença de potencial. Qual a razão $\dfrac{v_p}{v_\alpha}$ entre as velocidades finais?`,
  R`$\sqrt{2}$`,
  [R`$2$`, R`$1$`, R`$\dfrac{\sqrt{2}}{2}$`, R`$4$`],
  R`A energia cinética ganha é $qV$: $\tfrac12mv^{2}=qV$, então $v=\sqrt{2qV/m}$ e $v\propto\sqrt{q/m}$. Para o próton $q/m=e/m_p$; para a alfa, $\tfrac{2e}{4m_p}=\tfrac{e}{2m_p}$. A razão é $\sqrt2$. Note que a alfa ganha o DOBRO de energia, mas sai mais lenta.`,
  sqrt(2),
  () => sqrt((2 * 1 * 1) / 1) / sqrt((2 * 2 * 1) / 4)
);

// ===========================================================================
// Capacitores
// ===========================================================================
q(
  F2, TCP, "Dielétrico num capacitor isolado", "medio",
  R`Um capacitor de placas paralelas é carregado por uma bateria e depois DESLIGADO dela. Em seguida, um dielétrico de constante $\kappa=3$ preenche todo o espaço entre as placas. A energia armazenada passa a ser que fração da inicial?`,
  R`$\dfrac{1}{3}$`,
  [R`$3$`, R`$1$`, R`$\dfrac{1}{9}$`, R`$9$`],
  R`Desligado, a CARGA fica fixa. Com $C'=3C$, $U=\dfrac{Q^{2}}{2C}$ cai para $\tfrac13$ (o dielétrico é puxado para dentro, e o trabalho sai da energia do capacitor). Se a bateria continuasse ligada, a tensão seria a fixa e a energia TRIPLICARIA: é a confusão por trás da alternativa $3$.`,
  1 / 3,
  () => {
    const Q = 1;
    const C = 2;
    return (Q * Q) / (2 * 3 * C) / ((Q * Q) / (2 * C));
  }
);

q(
  F2, TCP, "Energia perdida ao ligar dois capacitores", "dificil",
  R`Um capacitor de $2{,}0\ \mu\mathrm{F}$ carregado a $12$ V é ligado em paralelo a outro de $4{,}0\ \mu\mathrm{F}$ inicialmente descarregado. Quanta energia, em $\mu\mathrm{J}$, é dissipada até o equilíbrio?`,
  R`$96$`,
  [R`$0$`, R`$48$`, R`$144$`, R`$72$`],
  R`A carga se conserva: $Q=2\cdot12=24\ \mu\mathrm{C}$, dividida sob tensão comum $V=\tfrac{24}{6}=4$ V. Energia antes: $\tfrac12\cdot2\cdot144=144\ \mu\mathrm{J}$; depois: $\tfrac12\cdot6\cdot16=48\ \mu\mathrm{J}$. Dissipados: $96\ \mu\mathrm{J}$, dois terços do total, em calor nos fios e em radiação. A energia NÃO se conserva aqui, mesmo com fios ideais.`,
  96,
  () => {
    // integra a redistribuição por um resistor qualquer e soma I²R
    const Rr = 1;
    const C1 = 2;
    const C2 = 4;
    let q1 = 24;
    let q2 = 0;
    let E = 0;
    const dt = 0.001;
    for (let i = 0; i < 40000; i++) {
      const I = (q1 / C1 - q2 / C2) / Rr;
      E += I * I * Rr * dt;
      q1 -= I * dt;
      q2 += I * dt;
    }
    return E;
  },
  { tol: 0.05 }
);

q(
  F2, TCP, "Placa dielétrica ocupando metade do vão", "dificil",
  R`Um capacitor de placas paralelas tem capacitância $C_0$ no vácuo. Uma placa dielétrica de constante $\kappa=4$ e espessura igual à METADE da distância entre as placas é inserida paralela a elas, cobrindo toda a área. A nova capacitância, em unidades de $C_0$, é:`,
  R`$1{,}6$`,
  [R`$2{,}5$`, R`$4$`, R`$2$`, R`$1{,}25$`],
  R`É como dois capacitores EM SÉRIE, cada um com espessura $\tfrac d2$: um de vácuo ($2C_0$) e um com dielétrico ($8C_0$). Então $\dfrac{1}{C}=\dfrac{1}{2C_0}+\dfrac{1}{8C_0}=\dfrac{5}{8C_0}$ e $C=1{,}6\,C_0$. A alternativa $2{,}5$ é o caso do dielétrico cobrindo METADE DA ÁREA, lado a lado (paralelo).`,
  1.6,
  () => {
    // C/C0 = d / ∫ dx/κ(x)
    const integral = simpson((x) => (x < 0.5 ? 1 : 1 / 4), 0, 1, 2000);
    return 1 / integral;
  },
  { tol: 1e-3 }
);

// ===========================================================================
// Corrente e resistência
// ===========================================================================
q(
  F2, TI, "Fio esticado mantendo o volume", "medio",
  R`Um fio é esticado até ficar com o TRIPLO do comprimento, sem mudar de volume nem de resistividade. A nova resistência é quantas vezes a original?`,
  R`$9$`,
  [R`$3$`, R`$\dfrac{1}{9}$`, R`$6$`, R`$27$`],
  R`Volume fixo: $AL$ constante, então triplicar $L$ divide a área por $3$. Como $R=\rho L/A$, a resistência é multiplicada por $3\cdot3=9$. A resposta $3$ ignora que o fio também afina.`,
  9,
  () => (3 * 1) / (1 / 3)
);

q(
  F2, TI, "Velocidade de deriva dos elétrons", "medio",
  R`Um fio de cobre com seção de $1{,}0\ \mathrm{mm}^{2}$ conduz $2{,}0$ A. O cobre tem $8{,}5\times10^{28}$ elétrons livres por $\mathrm{m}^{3}$ e $e=1{,}6\times10^{-19}$ C. Qual a velocidade de deriva dos elétrons, em m/s, aproximadamente?`,
  R`$1{,}5\times10^{-4}$`,
  [R`$1{,}5\times10^{-1}$`, R`$1{,}5\times10^{2}$`, R`$3{,}0\times10^{8}$`, R`$6{,}8\times10^{-3}$`],
  R`$I=nqAv_d$, então $v_d=\dfrac{2{,}0}{8{,}5\times10^{28}\cdot1{,}6\times10^{-19}\cdot1{,}0\times10^{-6}}\approx1{,}5\times10^{-4}$ m/s, menos de um milímetro por segundo. A lâmpada acende na hora porque o CAMPO se propaga perto da velocidade da luz, não os elétrons. Esquecer de converter $\mathrm{mm}^{2}$ para $\mathrm{m}^{2}$ dá $1{,}5\times10^{2}$.`,
  1.47e-4,
  () => 2.0 / (8.5e28 * 1.6e-19 * 1.0e-6),
  { tol: 5e-6, semLatex: true }
);

q(
  F2, TI, "Corrente no instante em que a lâmpada liga", "dificil",
  R`Uma lâmpada incandescente dissipa $60$ W em $120$ V quando o filamento está a $2020\,^\circ\mathrm{C}$. O tungstênio tem coeficiente de temperatura $\alpha=4{,}5\times10^{-3}\ {}^\circ\mathrm{C}^{-1}$ (referência a $20\,^\circ\mathrm{C}$; suponha variação linear). Qual a corrente, em ampères, no instante em que a lâmpada é ligada com o filamento a $20\,^\circ\mathrm{C}$?`,
  R`$5$`,
  [R`$0{,}5$`, R`$50$`, R`$2{,}5$`, R`$10$`],
  R`Quente: $R=\tfrac{V^{2}}{P}=\tfrac{14400}{60}=240\ \Omega$. Como $R=R_0(1+\alpha\Delta T)=R_0(1+4{,}5\times10^{-3}\cdot2000)=10R_0$, a resistência fria é $R_0=24\ \Omega$. Na ligação, $I=\tfrac{120}{24}=5$ A, DEZ vezes a corrente de regime ($0{,}5$ A). É por isso que lâmpadas incandescentes costumam queimar no momento em que são ligadas.`,
  5,
  () => {
    const Rq = 120 ** 2 / 60;
    const R0 = bissecao((r) => r * (1 + 4.5e-3 * 2000) - Rq, 1, 240);
    return 120 / R0;
  }
);

// ===========================================================================
// Circuitos de corrente contínua
// ===========================================================================
q(
  F2, TCC, "Bateria sendo carregada por outra", "dificil",
  R`Uma bateria de $12$ V com resistência interna de $2\ \Omega$ e outra de $6$ V com resistência interna de $4\ \Omega$ são ligadas em paralelo (polos de mesmo nome juntos) e alimentam uma carga de $4\ \Omega$. Qual o módulo da corrente, em ampères, na bateria de $6$ V?`,
  R`$0{,}375$`,
  [R`$1{,}5$`, R`$1{,}875$`, R`$2{,}25$`, R`$0$`],
  R`Seja $V$ a tensão nos terminais comuns. Pela lei dos nós: $\dfrac{12-V}{2}+\dfrac{6-V}{4}=\dfrac{V}{4}$, ou seja, $24-2V+6-V=V$ e $V=7{,}5$ V. Na bateria de $6$ V: $I=\dfrac{6-7{,}5}{4}=-0{,}375$ A. O sinal negativo diz que a corrente ENTRA pelo polo positivo: a bateria de $12$ V está carregando a de $6$ V. Quem supõe que as duas "ajudam" a carga dá $1{,}5$ A.`,
  0.375,
  () => {
    // incógnitas I1 (bat. 12 V), I2 (bat. 6 V), IL (carga): IL = I1 + I2
    const [, I2] = resolver(
      [[1, 1, -1], [2, 0, 4], [0, 4, 4]],
      [0, 12, 6]
    );
    return Math.abs(I2);
  }
);

q(
  F2, TCC, "Tempo para o capacitor chegar a 90%", "medio",
  R`Um capacitor de $100\ \mu\mathrm{F}$, descarregado, é ligado a uma bateria ideal através de um resistor de $10\ \mathrm{k}\Omega$. Depois de quantos segundos a carga atinge $90\%$ do valor final?`,
  R`$\ln 10$`,
  [R`$0{,}9$`, R`$1$`, R`$\ln\dfrac{10}{9}$`, R`$\ln 9$`],
  R`$\tau=RC=10^{4}\cdot10^{-4}=1$ s e $q(t)=Q_f(1-e^{-t/\tau})$. Para $0{,}9Q_f$: $e^{-t}=0{,}1$, então $t=\ln10\approx2{,}3$ s. Em uma constante de tempo a carga chega só a $63\%$; e $\ln\tfrac{10}{9}$ é o tempo para chegar a apenas $10\%$.`,
  log(10),
  () => {
    // dq/dt = (ε - q/C)/R, com ε=1, R=1e4, C=1e-4 → q_f = 1e-4
    const qf = 1e-4;
    return bissecao((t) => rk4((s, qq) => (1 - qq / 1e-4) / 1e4, 0, 0, t) - 0.9 * qf, 0.5, 5);
  },
  { tol: 1e-4 }
);

q(
  F2, TCC, "Máxima transferência de potência", "medio",
  R`Uma fonte de $12$ V com resistência interna de $2\ \Omega$ alimenta um resistor variável. Qual a MAIOR potência, em watts, que pode ser entregue ao resistor?`,
  R`$18$`,
  [R`$36$`, R`$72$`, R`$9$`, R`$24$`],
  R`$P(R)=\dfrac{\varepsilon^{2}R}{(R+r)^{2}}$ é máxima quando $R=r=2\ \Omega$: $P=\dfrac{144\cdot2}{16}=18$ W. Nessa condição metade da potência da fonte se perde na resistência interna. $72$ W seria o curto-circuito inteiro ($\varepsilon^{2}/r$), mas aí a carga recebe zero.`,
  18,
  () => otimizar((Rr) => (144 * Rr) / (Rr + 2) ** 2, [[0.01, 50]], "max").valor,
  { tol: 1e-4 }
);

// ===========================================================================
// Campo magnético
// ===========================================================================
q(
  F2, TB, "Raio da trajetória com mesma energia cinética", "medio",
  R`Um próton e uma partícula alfa (carga $2e$, massa $4m_p$) entram num campo magnético uniforme, perpendicular à velocidade, com a MESMA energia cinética. Qual a razão $\dfrac{r_\alpha}{r_p}$ entre os raios das trajetórias?`,
  R`$1$`,
  [R`$2$`, R`$\dfrac{1}{2}$`, R`$\sqrt{2}$`, R`$4$`],
  R`$r=\dfrac{mv}{qB}=\dfrac{\sqrt{2mK}}{qB}$. Com $K$ igual: $\dfrac{r_\alpha}{r_p}=\dfrac{\sqrt{4m_p}}{\sqrt{m_p}}\cdot\dfrac{e}{2e}=2\cdot\tfrac12=1$. Massa quatro vezes maior dobra o momento, e a carga dobrada compensa exatamente. Com a mesma VELOCIDADE a razão seria $2$.`,
  1,
  () => {
    const r = (m, qq) => sqrt(2 * m * 1) / (qq * 1);
    return r(4, 2) / r(1, 1);
  }
);

q(
  F2, TB, "Campo no centro de uma espira quadrada", "dificil",
  R`Uma espira quadrada de lado $a$ conduz corrente $I$. O campo magnético no centro dela, em unidades de $\dfrac{\mu_0I}{a}$, é:`,
  R`$\dfrac{2\sqrt{2}}{\pi}$`,
  [R`$\dfrac{\sqrt{2}}{\pi}$`, R`$\dfrac{2}{\pi}$`, R`$\dfrac{4}{\pi}$`, R`$\dfrac{1}{2}$`],
  R`Cada lado é um fio finito a distância $\tfrac a2$ do centro, visto sob ângulos de $\pm45^\circ$: $B_{lado}=\dfrac{\mu_0I}{4\pi(a/2)}(\operatorname{sen}45^\circ+\operatorname{sen}45^\circ)=\dfrac{\sqrt2\,\mu_0I}{2\pi a}$. Os quatro somam no mesmo sentido: $B=\dfrac{2\sqrt2\,\mu_0I}{\pi a}\approx0{,}90\,\dfrac{\mu_0I}{a}$. Usar fios INFINITOS dá $\tfrac{4}{\pi}$, um exagero de $40\%$.`,
  (2 * sqrt(2)) / PI,
  () => {
    // Biot-Savart numérico: μ0 = I = a = 1, B = (1/4π) ∮ dl × r̂ / r²
    const lados = [
      [[-0.5, -0.5, 0], [1, 0, 0]],
      [[0.5, -0.5, 0], [0, 1, 0]],
      [[0.5, 0.5, 0], [-1, 0, 0]],
      [[-0.5, 0.5, 0], [0, -1, 0]],
    ];
    let Bz = 0;
    for (const [p0, dir] of lados) {
      Bz += simpson((s) => {
        const p = [p0[0] + s * dir[0], p0[1] + s * dir[1], 0];
        const rv = sub([0, 0, 0], p);
        return cross(dir, rv)[2] / norma(rv) ** 3;
      }, 0, 1, 2000);
    }
    return Bz / (4 * PI);
  },
  { tol: 1e-5 }
);

// ===========================================================================
// Indução eletromagnética
// ===========================================================================
q(
  F2, TIN, "Barra deslizando em trilhos", "medio",
  R`Uma barra de $0{,}50$ m desliza com velocidade constante de $5{,}0$ m/s sobre trilhos condutores ligados por um resistor de $2{,}0\ \Omega$, num campo magnético uniforme de $0{,}40$ T perpendicular ao plano. Qual a força externa, em newtons, necessária para manter a velocidade (despreze atritos e outras resistências)?`,
  R`$0{,}1$`,
  [R`$1$`, R`$0{,}5$`, R`$0{,}2$`, R`$0{,}05$`],
  R`A fem induzida é $\varepsilon=BLv=0{,}4\cdot0{,}5\cdot5=1{,}0$ V, a corrente $I=\tfrac{1{,}0}{2{,}0}=0{,}5$ A e a força magnética na barra (que se opõe ao movimento, pela lei de Lenz) é $F=BIL=0{,}4\cdot0{,}5\cdot0{,}5=0{,}1$ N. Conferindo pela energia: $Fv=0{,}5$ W $=I^{2}R$. $1$ N seria confundir a fem com a força.`,
  0.1,
  () => {
    const P = (0.4 * 0.5 * 5) ** 2 / 2; // potência dissipada
    return P / 5;
  }
);

q(
  F2, TIN, "Gerador: tensão eficaz", "medio",
  R`Uma bobina de $100$ espiras, cada uma de área $0{,}020\ \mathrm{m}^{2}$, gira a $60$ rad/s num campo uniforme de $0{,}50$ T, com o eixo perpendicular ao campo. Qual a tensão EFICAZ gerada, em volts?`,
  R`$30\sqrt{2}$`,
  [R`$60$`, R`$30$`, R`$60\sqrt{2}$`, R`$120$`],
  R`O fluxo é $\Phi=NBA\cos\omega t$, então $\varepsilon=NBA\omega\operatorname{sen}\omega t$, com pico $100\cdot0{,}5\cdot0{,}02\cdot60=60$ V. O valor eficaz de uma senoide é o pico dividido por $\sqrt2$: $30\sqrt2\approx42$ V. Dividir por $2$ (média de meia senoide mal calculada) dá $30$.`,
  30 * sqrt(2),
  () => {
    const T = (2 * PI) / 60;
    const eps = (t) => -100 * 0.5 * 0.02 * ((cos(60 * (t + 1e-6)) - cos(60 * (t - 1e-6))) / 2e-6);
    return sqrt(simpson((t) => eps(t) ** 2, 0, T, 4000) / T);
  },
  { tol: 1e-4 }
);

q(
  F2, TIN, "Circuito RL: tempo até metade da corrente", "dificil",
  R`Um indutor de $2{,}0$ H em série com um resistor de $4{,}0\ \Omega$ é ligado, no instante $t=0$, a uma bateria ideal. Depois de quantos segundos a corrente atinge METADE do valor final?`,
  R`$\dfrac{\ln 2}{2}$`,
  [R`$2\ln 2$`, R`$\dfrac{1}{2}$`, R`$\ln 2$`, R`$8\ln 2$`],
  R`$i(t)=\dfrac{\varepsilon}{R}\left(1-e^{-t/\tau}\right)$ com $\tau=\dfrac{L}{R}=0{,}5$ s. Para $i=\tfrac{\varepsilon}{2R}$: $e^{-t/\tau}=\tfrac12$, logo $t=\tau\ln2=\tfrac{\ln2}{2}\approx0{,}35$ s. Usar $\tau=RL$ (em vez de $L/R$) dá $8\ln 2$, e $\tau=R/L$, $2\ln2$.`,
  log(2) / 2,
  () => bissecao((t) => rk4((s, i) => (1 - 4 * i) / 2, 0, 0, t) - 0.125, 0.05, 2),
  { tol: 1e-4 }
);

// ===========================================================================
// Oscilações eletromagnéticas e CA
// ===========================================================================
q(
  F2, TCA, "Frequência de ressonância", "medio",
  R`Um circuito RLC série tem $L=0{,}10$ H e $C=10\ \mu\mathrm{F}$. Qual a frequência de ressonância, em hertz?`,
  R`$\dfrac{500}{\pi}$`,
  [R`$1000$`, R`$\dfrac{1000}{\pi}$`, R`$100$`, R`$2000\pi$`],
  R`$\omega_0=\dfrac{1}{\sqrt{LC}}=\dfrac{1}{\sqrt{10^{-6}}}=1000$ rad/s. A frequência em hertz é $f_0=\dfrac{\omega_0}{2\pi}=\dfrac{500}{\pi}\approx159$ Hz. Responder $1000$ é dar a frequência ANGULAR como se fosse em hertz.`,
  500 / PI,
  () => {
    const Z = (f) => Math.abs(2 * PI * f * 0.1 - 1 / (2 * PI * f * 1e-5));
    return otimizar(Z, [[50, 500]], "min").p[0];
  },
  { tol: 1e-2 }
);

q(
  F2, TCA, "Potência média num RLC série", "dificil",
  R`Um circuito RLC série com $R=30\ \Omega$, reatância indutiva $80\ \Omega$ e reatância capacitiva $40\ \Omega$ é ligado a uma fonte de $100$ V eficazes. Qual a potência média, em watts, consumida?`,
  R`$120$`,
  [R`$200$`, R`$333$`, R`$160$`, R`$72$`],
  R`$Z=\sqrt{R^{2}+(X_L-X_C)^{2}}=\sqrt{900+1600}=50\ \Omega$, então $I_{ef}=2$ A. Só o resistor consome em média: $P=I_{ef}^{2}R=4\cdot30=120$ W (fator de potência $0{,}6$). $200$ W é a potência APARENTE ($V_{ef}I_{ef}$); $333$ W, $V^{2}/R$, ignora as reatâncias.`,
  120,
  () => {
    // média de v·i num período: v = 100√2 sen ωt, i = I0 sen(ωt − φ)
    const I0 = (100 * sqrt(2)) / 50;
    const phi = Math.atan2(40, 30);
    return simpson((t) => 100 * sqrt(2) * sin(t) * I0 * sin(t - phi), 0, 2 * PI, 2000) / (2 * PI);
  },
  { tol: 1e-4 }
);

q(
  F2, TCA, "Quando a energia do LC se divide igualmente", "dificil",
  R`Num circuito LC ideal, o capacitor está com carga máxima em $t=0$. Depois de que fração do período $T$ a energia está, pela PRIMEIRA vez, dividida igualmente entre o capacitor e o indutor?`,
  R`$\dfrac{1}{8}$`,
  [R`$\dfrac{1}{4}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{1}{6}$`, R`$\dfrac{1}{16}$`],
  R`$q=Q\cos\omega t$ e $U_C=\dfrac{Q^{2}}{2C}\cos^{2}\omega t$. Metade da energia no capacitor: $\cos^{2}\omega t=\tfrac12$, ou $\omega t=\tfrac{\pi}{4}$. Como $\omega=\tfrac{2\pi}{T}$, $t=\tfrac{T}{8}$. Em $\tfrac{T}{4}$ a energia está TODA no indutor. Quem pensa que a carga cai linearmente acha que metade da carga é metade da energia.`,
  1 / 8,
  () => {
    // integra q'' = -q (ω=1, T=2π) até U_C = U/2
    const t = bissecao((s) => rk4Sistema((u, [qq, i]) => [i, -qq], 0, [1, 0], s)[0] ** 2 - 0.5, 0.1, 1.5);
    return t / (2 * PI);
  },
  { tol: 1e-5 }
);

finalizar("fisica2_lote4.json", 20261224);

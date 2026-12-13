// Programação I (Python 3) — lote 1 (2026-12-13): as primeiras questões da
// disciplina no banco, 37 objetivas médias/difíceis, autorais, nos 7 tópicos da
// ementa. Quase todas são "o que o programa imprime?", porque é o formato que
// obriga a SIMULAR a execução — exatamente o que separa quem programa de quem
// decorou sintaxe. Os distratores saem dos erros de modelo mental mais comuns
// (aliasing de lista, divisão inteira com negativo, argumento padrão mutável,
// closure que captura a variável e não o valor, curto-circuito que devolve o
// operando e não um booleano...).
//
// Código vai em bloco cercado por ```python — o MathText do app desenha em
// fonte monoespaçada e preserva a indentação. Saídas nas alternativas vão
// entre crases (`...`), em fonte de código também.
//
// Conferência: não há Python nesta máquina, então cada checar() SIMULA o
// programa em JS com a semântica do Python escrita à mão (divisão/resto com
// piso, round com empate pro par, repr de lista/tupla/conjunto...). Onde a
// resposta é conceitual (tipo de erro, ordem de import), checar() reproduz o
// raciocínio da regra e a questão fica marcada como `conceitual` no relatório.
//
// Rode: node listas_questoes/gerado/scripts/programacao1_lote1.mjs
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const R = String.raw;
const MATERIA = "Programação I";
const T1 = "Algoritmos e Lógica de Programação";
const T2 = "Ambiente de Desenvolvimento";
const T3 = "Tipos de Dados";
const T4 = "Operadores";
const T5 = "Tipos Agregados";
const T6 = "Estruturas de Controle";
const T7 = "Subprogramação e Escopo";

// ---- semântica do Python em JS (só para a conferência) --------------------
const div = (a, b) => Math.floor(a / b); // //
const mod = (a, b) => a - b * Math.floor(a / b); // %
const repr = (v) => {
  if (Array.isArray(v)) return `[${v.map(repr).join(", ")}]`;
  if (v && v.tupla) return v.itens.length === 1 ? `(${repr(v.itens[0])},)` : `(${v.itens.map(repr).join(", ")})`;
  if (v instanceof Set) return `{${[...v].sort((a, b) => a - b).map(repr).join(", ")}}`;
  if (typeof v === "string") return `'${v}'`;
  if (typeof v === "boolean") return v ? "True" : "False";
  if (v === null) return "None";
  return String(v);
};
const tup = (...itens) => ({ tupla: true, itens });
const str = (v) => (typeof v === "string" ? v : repr(v)); // print usa str()
const imprime = (...vs) => vs.map(str).join(" ");
const roundPar = (x) => {
  const f = Math.floor(x);
  const d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
};

// ---- montagem ---------------------------------------------------------------
const questoes = [];
const conceituais = [];
const codigo = (src) => "```python\n" + src.replace(/^\n/, "").replace(/\s+$/, "") + "\n```";
const emCodigo = (s) => (s.startsWith("TXT:") ? s.slice(4) : "`" + s + "`");

function q(topico, subtopico, dificuldade, enunciado, correta, distratores, resolucao, checar, opcoes = {}) {
  questoes.push({ topico, subtopico, dificuldade, enunciado, correta, distratores, resolucao, checar, opcoes });
}

// sorteio determinístico da letra do gabarito
function gerador(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function finalizar(arquivo, semente) {
  const rnd = gerador(semente);
  const falhas = [];
  const saida = [];
  questoes.forEach((x, i) => {
    const ref = `#${i + 1} [${x.topico}] ${x.subtopico}`;
    if (x.distratores.length !== 4) falhas.push(`${ref}: precisa de 4 distratores`);
    if (!["medio", "dificil"].includes(x.dificuldade)) falhas.push(`${ref}: só médio/difícil neste lote`);
    const todas = [x.correta, ...x.distratores];
    if (new Set(todas).size !== 5) falhas.push(`${ref}: alternativas repetidas`);
    let obtido;
    try {
      obtido = x.checar();
    } catch (e) {
      falhas.push(`${ref}: checar() lançou ${e.message}`);
      return;
    }
    const esperado = x.correta.startsWith("TXT:") ? x.correta.slice(4) : x.correta;
    if (obtido !== esperado && obtido !== x.correta) falhas.push(`${ref}: checar()=${JSON.stringify(obtido)} != ${JSON.stringify(esperado)}`);
    if (x.distratores.some((d) => d === obtido)) falhas.push(`${ref}: um distrator é igual à resposta`);
    if (x.opcoes.conceitual) conceituais.push(ref);

    const pos = Math.floor(rnd() * 5);
    const ordem = [...x.distratores];
    ordem.splice(pos, 0, x.correta);
    const letras = ["a", "b", "c", "d", "e"];
    const alternativas = {};
    ordem.forEach((t, j) => (alternativas[letras[j]] = emCodigo(t)));
    saida.push({
      materia: MATERIA,
      topico: x.topico,
      subtopico: x.subtopico,
      dificuldade: x.dificuldade,
      enunciado: x.enunciado,
      alternativas,
      gabarito: letras[pos],
      // String.raw preserva a barra de \` — tira aqui, senão o aluno veria "\`".
      resolucao: x.resolucao.replace(/\\`/g, "`"),
      instituicao: null,
      ano: null,
      tikz_code: null,
    });
  });
  if (falhas.length) {
    console.error(`${falhas.length} FALHA(S) — nada foi escrito:\n  ` + falhas.join("\n  "));
    process.exit(1);
  }
  const destino = resolve(dirname(fileURLToPath(import.meta.url)), "..", arquivo);
  writeFileSync(destino, JSON.stringify(saida, null, 2) + "\n", "utf8");
  const porTopico = {};
  const porDif = {};
  const porLetra = {};
  for (const s of saida) {
    porTopico[s.topico] = (porTopico[s.topico] || 0) + 1;
    porDif[s.dificuldade] = (porDif[s.dificuldade] || 0) + 1;
    porLetra[s.gabarito] = (porLetra[s.gabarito] || 0) + 1;
  }
  console.log(`${saida.length} questões escritas em ${destino}`);
  console.log("por tópico:", porTopico);
  console.log("por dificuldade:", porDif, "| por letra:", porLetra);
  console.log(`conferência: ${saida.length - conceituais.length} simuladas, ${conceituais.length} conceituais:`);
  conceituais.forEach((c) => console.log("   " + c));
}

const PERG = "O que o programa abaixo imprime?\n\n";

// ===========================================================================
// Algoritmos e lógica de programação
// ===========================================================================
q(T1, "Rastreio de laço com condição de parada", "medio",
  PERG + codigo(`
n = 6
passos = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    passos += 1
print(passos)`),
  "8", ["7", "9", "6", "16"],
  R`A sequência é $6\to3\to10\to5\to16\to8\to4\to2\to1$: são $8$ transições até chegar em $1$, e cada volta do laço conta uma. Quem conta os NÚMEROS da sequência (9) em vez das passagens erra por um. O laço para ANTES de processar o $1$, porque a condição é testada no topo.`,
  () => {
    let n = 6, p = 0;
    while (n !== 1) { n = n % 2 === 0 ? div(n, 2) : 3 * n + 1; p++; }
    return String(p);
  });

q(T1, "Busca binária: voltas até achar e até desistir", "medio",
  "A função abaixo faz busca binária e devolve o número de voltas do laço (negativo se não achou).\n\n" + codigo(`
def busca(v, alvo):
    ini, fim = 0, len(v) - 1
    voltas = 0
    while ini <= fim:
        voltas += 1
        meio = (ini + fim) // 2
        if v[meio] == alvo:
            return voltas
        elif v[meio] < alvo:
            ini = meio + 1
        else:
            fim = meio - 1
    return -voltas

v = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
print(busca(v, 23), busca(v, 40))`) + "\n\nO que é impresso?",
  "3 -4", ["3 -3", "6 -4", "3 4", "2 -4"],
  R`Para $23$: meio $=4$ ($16<23$, ini$=5$); meio $=7$ ($56>23$, fim$=6$); meio $=5$, achou na $3^a$ volta. Para $40$: as mesmas duas primeiras voltas, depois meio $=5$ ($23<40$, ini$=6$), meio $=6$ ($38<40$, ini$=7$) e aí ini $>$ fim: saiu após $4$ voltas, devolve $-4$. A alternativa $6$ é a POSIÇÃO do $23$ contada a partir de $1$, não o número de voltas. Note que a busca binária não precisa olhar a lista toda: $10$ elementos custam no máximo $4$ voltas.`,
  () => {
    const v = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
    const busca = (alvo) => {
      let ini = 0, fim = v.length - 1, voltas = 0;
      while (ini <= fim) {
        voltas++;
        const meio = div(ini + fim, 2);
        if (v[meio] === alvo) return voltas;
        if (v[meio] < alvo) ini = meio + 1; else fim = meio - 1;
      }
      return -voltas;
    };
    return imprime(busca(23), busca(40));
  });

q(T1, "Trocas do bubble sort", "medio",
  PERG + codigo(`
v = [4, 1, 3, 2]
trocas = 0
for i in range(len(v)):
    for j in range(len(v) - 1 - i):
        if v[j] > v[j + 1]:
            v[j], v[j + 1] = v[j + 1], v[j]
            trocas += 1
print(trocas)`),
  "4", ["3", "6", "5", "2"],
  R`Cada troca do bubble sort desfaz exatamente UM par fora de ordem (uma inversão), então o total de trocas é o número de inversões da lista original: $(4,1)$, $(4,3)$, $(4,2)$ e $(3,2)$, ou seja, $4$. A alternativa $6$ é o número de COMPARAÇÕES ($3+2+1$), não de trocas. Conferindo à mão: $[1,3,2,4]$ após a $1^a$ passada (3 trocas), $[1,2,3,4]$ após a $2^a$ (1 troca).`,
  () => {
    const v = [4, 1, 3, 2];
    let t = 0;
    for (let i = 0; i < v.length; i++)
      for (let j = 0; j < v.length - 1 - i; j++)
        if (v[j] > v[j + 1]) { [v[j], v[j + 1]] = [v[j + 1], v[j]]; t++; }
    return String(t);
  });

q(T1, "Algoritmo de Euclides com atribuição simultânea", "medio",
  PERG + codigo(`
a, b = 252, 105
while b:
    a, b = b, a % b
print(a)`),
  "21", ["7", "42", "0", "105"],
  R`É o algoritmo de Euclides: $252 \bmod 105=42$, $105 \bmod 42=21$, $42 \bmod 21=0$. Quando $b$ zera (e $0$ é falso, então o laço para), $a=21=\mathrm{mdc}(252,105)$. A atribuição simultânea é essencial: o lado direito é calculado INTEIRO antes de qualquer atribuição. Escrito em duas linhas (\`a = b\` e depois \`b = a % b\`), o segundo cálculo usaria o $a$ já trocado: $b = 105 \bmod 105 = 0$ logo na primeira volta, e o programa imprimiria $105$ (um dos distratores).`,
  () => {
    let a = 252, b = 105;
    while (b) [a, b] = [b, mod(a, b)];
    return String(a);
  });

q(T1, "Teste de primalidade com limite errado", "dificil",
  "O programa abaixo deveria contar os primos menores que 30, mas tem um erro no limite do laço interno.\n\n" + codigo(`
cont = 0
for n in range(2, 30):
    primo = True
    for d in range(2, int(n ** 0.5)):
        if n % d == 0:
            primo = False
            break
    if primo:
        cont += 1
print(cont)`) + "\n\nO que ele imprime?",
  "16", ["10", "13", "12", "15"],
  R`\`range(2, int(n ** 0.5))\` PARA ANTES de $\lfloor\sqrt n\rfloor$, então o divisor que mais importa às vezes não é testado. Os $10$ primos de verdade ($2,3,5,7,11,13,17,19,23,29$) são contados, mais os compostos que escapam: $4,6,8$ (laço vazio, pois $\lfloor\sqrt n\rfloor=2$), $9$ (só testa $d=2$), $15$ (só testa $d=2$) e $25$ (testa $2,3,4$, mas não $5$). Total: $10+6=16$. A correção é \`range(2, int(n ** 0.5) + 1)\`.`,
  () => {
    let cont = 0;
    for (let n = 2; n < 30; n++) {
      let primo = true;
      for (let d = 2; d < Math.floor(Math.sqrt(n)); d++) if (n % d === 0) { primo = false; break; }
      if (primo) cont++;
    }
    return String(cont);
  });

// ===========================================================================
// Ambiente de desenvolvimento
// ===========================================================================
q(T2, "Erro de tipo com input()", "medio",
  "O usuário digita `20` e aperta Enter. O que acontece?\n\n" + codigo(`
idade = input("Idade: ")
if idade >= 18:
    print("maior")`),
  "TXT:O programa para com `TypeError`",
  ["TXT:Imprime `maior`", "TXT:O programa para com `ValueError`", "TXT:O programa nem começa: `SyntaxError`", "TXT:Não imprime nada e termina normalmente"],
  R`\`input()\` SEMPRE devolve texto: \`idade\` é a string \`"20"\`, não o número $20$. Em Python 3, comparar \`str\` com \`int\` usando \`>=\` não é permitido e levanta \`TypeError\` (em Python 2 a comparação "funcionava" com uma regra arbitrária, o que escondia o bug). \`ValueError\` apareceria em \`int("abc")\`, ao CONVERTER um texto inválido. A correção é \`idade = int(input("Idade: "))\`.`,
  () => {
    const idade = "20"; // input() devolve str
    return typeof idade === "string" ? "O programa para com `TypeError`" : "Imprime `maior`";
  }, { conceitual: true });

q(T2, "Importar um módulo e o __name__", "dificil",
  "Considere dois arquivos na mesma pasta.\n\n`util.py`:\n" + codigo(`
print("A", __name__)
if __name__ == "__main__":
    print("B")`) + "\n\n`main.py`:\n" + codigo(`
import util
print("C")`) + "\n\nO que aparece ao rodar `python main.py`?",
  "TXT:`A util` e depois `C`",
  ["TXT:`A __main__`, depois `B` e depois `C`", "TXT:`A util`, depois `B` e depois `C`", "TXT:Só `C`", "TXT:`C` e depois `A util`"],
  R`\`import\` EXECUTA o arquivo importado de cima a baixo, uma vez. Dentro de \`util.py\`, quando ele é importado, \`__name__\` vale o nome do módulo, \`"util"\`; só o arquivo que você mandou rodar recebe \`"__main__"\`. Então imprime \`A util\`, o \`if\` é falso (não imprime \`B\`), e depois \`main.py\` segue e imprime \`C\`. É exatamente pra isso que serve o \`if __name__ == "__main__":\`: código de teste que roda quando o arquivo é executado, mas não quando é importado.`,
  () => {
    const nomeNoImport = "util";
    const out = [`A ${nomeNoImport}`];
    if (nomeNoImport === "__main__") out.push("B");
    out.push("C");
    return out.join(" | ") === "A util | C" ? "`A util` e depois `C`" : "?";
  }, { conceitual: true });

q(T2, "Erro de sintaxe impede a execução inteira", "medio",
  "O que acontece ao rodar este arquivo?\n\n" + codigo(`
print("início")
x = 10
if x > 5
    print("grande")`),
  "TXT:Nada é impresso: o arquivo falha com `SyntaxError` antes de rodar",
  ["TXT:Imprime `início` e depois falha com `SyntaxError`", "TXT:Imprime `início` e `grande`", "TXT:Imprime `início` e depois falha com `IndentationError`", "TXT:Imprime só `grande`"],
  R`Antes de executar qualquer linha, o Python COMPILA o arquivo inteiro para bytecode. Faltam os dois-pontos no \`if\`, e isso é detectado nessa fase: nenhuma linha roda, nem o \`print("início")\` que está correto. Compare com um erro de EXECUÇÃO (por exemplo, usar uma variável inexistente na linha 3): aí as linhas anteriores rodam normalmente e o erro só aparece quando a linha problemática é alcançada.`,
  () => "Nada é impresso: o arquivo falha com `SyntaxError` antes de rodar",
  { conceitual: true });

q(T2, "pip instalou, mas o import falha", "medio",
  "Um aluno roda `pip install numpy` no terminal, vê \"Successfully installed numpy\", mas o script dele, executado pelo botão Run do editor, falha com `ModuleNotFoundError: No module named 'numpy'`. Qual é a explicação mais provável?",
  "TXT:O `pip` usado instalou no interpretador de outro Python (ou de outro ambiente virtual) diferente do que o editor usa para rodar o script",
  ["TXT:O numpy só funciona depois de reiniciar o computador", "TXT:Faltou escrever `import numpy as np`; sem o apelido o import falha", "TXT:O `pip install` só vale para o terminal; scripts precisam de `pip install --script`", "TXT:O arquivo do aluno se chama `main.py`, e esse nome bloqueia imports"],
  R`Cada instalação de Python (e cada ambiente virtual) tem a SUA pasta de pacotes. Se o \`pip\` do terminal pertence a um Python e o editor roda o script com outro, o pacote foi parar no lugar errado. A forma segura é instalar usando o próprio interpretador que vai rodar o código: \`python -m pip install numpy\` (com o mesmo \`python\` que o editor está configurado para usar). O apelido \`as np\` é só conveniência. Um arquivo chamado \`numpy.py\` na pasta, este sim, atrapalharia o import, por sombrear o pacote.`,
  () => "O `pip` usado instalou no interpretador de outro Python (ou de outro ambiente virtual) diferente do que o editor usa para rodar o script",
  { conceitual: true });

q(T2, "Expressão solta num script não imprime", "medio",
  "Este código está salvo num arquivo `.py` e é executado com `python arquivo.py`.\n\n" + codigo(`
x = 3
x * 2
print(x)`) + "\n\nO que aparece no terminal?",
  "3", ["6", "TXT:`6` e depois `3`", "TXT:`3` e depois `6`", "TXT:Um erro, pois o resultado de `x * 2` não foi guardado"],
  R`Na linha \`x * 2\` o Python calcula $6$ e joga o resultado fora: ele não foi atribuído a nada e um script não mostra valores soltos. Só o modo INTERATIVO (o prompt \`>>>\`) ecoa o valor de uma expressão, e é daí que vem a confusão. Como \`x\` nunca mudou, \`print(x)\` mostra $3$. Não há erro: expressão sem uso é permitida.`,
  () => {
    let x = 3;
    void (x * 2);
    return String(x);
  });

// ===========================================================================
// Tipos de dados
// ===========================================================================
q(T3, "Ponto flutuante e arredondamento bancário", "dificil",
  PERG + codigo(`
print(0.1 + 0.2 == 0.3, round(2.5), round(3.5))`),
  "False 2 4", ["True 3 4", "False 3 4", "True 2 4", "False 2 3"],
  R`$0{,}1$ e $0{,}2$ não têm representação exata em binário; a soma dá \`0.30000000000000004\`, e a comparação exata com \`0.3\` é \`False\` (compare floats com tolerância, ex.: \`math.isclose\`). O \`round\` do Python 3 desempata para o PAR mais próximo ("arredondamento bancário"): \`round(2.5)\` é $2$ e \`round(3.5)\` é $4$. Isso evita o viés de sempre arredondar o meio para cima.`,
  () => imprime(0.1 + 0.2 === 0.3, roundPar(2.5), roundPar(3.5)));

q(T3, "int() trunca em direção ao zero", "dificil",
  PERG + codigo(`
a = int(3.99)
b = int(-3.99)
c = int("  42 ")
print(a + b + c)`),
  "42", ["41", "43", "38", "TXT:Um `ValueError` na terceira linha"],
  R`\`int()\` aplicado a um float TRUNCA (corta a parte decimal), ou seja, arredonda em direção ao zero: \`int(3.99)\` é $3$ e \`int(-3.99)\` é $-3$ — não $-4$, que seria o piso (\`math.floor\`). E \`int()\` com string ignora espaços nas pontas, então \`"  42 "\` vira $42$. Soma: $3-3+42=42$. Quem usa piso para o negativo chega em $41$. (Já \`int("3.5")\` daria \`ValueError\`: texto com ponto não é inteiro.)`,
  () => imprime(Math.trunc(3.99) + Math.trunc(-3.99) + parseInt("  42 ".trim(), 10)));

q(T3, "Strings são imutáveis", "medio",
  PERG + codigo(`
s = "Python"
s.upper()
t = s.replace("y", "Y")
print(s + t[::-1])`),
  "PythonnohtYP", ["PythonPYthon", "nohtYPPython", "nohtyPnohtYP", "TXT:Um erro: string não pode ser invertida com `[::-1]`"],
  R`String é IMUTÁVEL: \`s.upper()\` cria uma string nova e, como o resultado não foi guardado, \`s\` continua \`"Python"\`. \`replace\` também devolve uma string nova: \`t = "PYthon"\`. O fatiamento \`[::-1]\` inverte: \`"nohtYP"\`. Concatenando: \`"PythonnohtYP"\`. Fatiar funciona em string como em lista, sempre devolvendo uma string nova; o que não existe é ALTERAR um caractere no lugar (\`s[0] = "J"\` daria \`TypeError\`).`,
  () => {
    const s = "Python";
    const t = s.replace("y", "Y");
    return s + [...t].reverse().join("");
  });

q(T3, "bool é um inteiro, e o que é verdadeiro", "medio",
  PERG + codigo(`
print(True + True * 3, bool("False"), bool(0.0))`),
  "4 True False", ["4 False False", "6 True False", "4 True True", "1 False False"],
  R`\`bool\` é subclasse de \`int\`: \`True\` vale $1$, então \`True + True * 3 = 1 + 3 = 4\` (multiplicação primeiro). \`bool\` de uma string só é \`False\` para a string VAZIA; \`"False"\` tem 5 caracteres, logo é verdadeira. E \`0.0\` é falso, como \`0\`, \`""\`, \`[]\` e \`None\`.`,
  () => imprime(1 + 1 * 3, "False".length > 0, 0.0 !== 0));

q(T3, "Repetição de string, fatias e conversão", "medio",
  PERG + codigo(`
x = "12" * 3
print(len(x), x[2:4], int(x[-2:]) + 1)`),
  "6 12 13", ["36 12 13", "6 21 13", "6 12 1213", "3 12 13"],
  R`\`"12" * 3\` repete o TEXTO: \`x = "121212"\`, com $6$ caracteres (não $36$, que seria $12\cdot3$ numérico). \`x[2:4]\` pega os índices $2$ e $3$: \`"12"\`. \`x[-2:]\` são os dois últimos, \`"12"\`, e \`int("12") + 1 = 13\`. O $1213$ viria de concatenar \`"12" + "1"\` como texto, mas aqui houve conversão para \`int\` antes da soma.`,
  () => {
    const x = "12".repeat(3);
    return imprime(x.length, x.slice(2, 4), parseInt(x.slice(-2), 10) + 1);
  });

// ===========================================================================
// Operadores
// ===========================================================================
q(T4, "Divisão inteira e resto com negativos", "dificil",
  PERG + codigo(`
print(-7 // 2, -7 % 2, 7 % -2)`),
  "-4 1 -1", ["-3 -1 1", "-4 -1 1", "-3 1 -1", "-4 1 1"],
  R`Em Python, \`//\` arredonda para BAIXO (piso), não em direção ao zero: $-7/2=-3{,}5$, cujo piso é $-4$. O resto é definido para fechar a conta $a = b\cdot(a//b) + (a\%b)$: $-7 = 2\cdot(-4) + 1$, logo \`-7 % 2\` é $1$ — o resto tem o sinal do DIVISOR. Do mesmo modo, $7 = (-2)\cdot(-4) + (-1)$, e \`7 % -2\` é $-1$. Em C e Java o resultado seria $-3$ e $-1$ (truncamento), o que faz essa questão pegar quem vem dessas linguagens.`,
  () => imprime(div(-7, 2), mod(-7, 2), mod(7, -2)));

q(T4, "Potência é associativa à direita e vem antes do menos", "dificil",
  PERG + codigo(`
print(2 ** 3 ** 2, -2 ** 2)`),
  "512 -4", ["64 4", "512 4", "64 -4", "36 -4"],
  R`\`**\` agrupa da DIREITA para a esquerda: \`2 ** 3 ** 2\` é \`2 ** (3 ** 2) = 2 ** 9 = 512\` (e não \`(2 ** 3) ** 2 = 64\`, como na matemática de quem lê da esquerda). Além disso, \`**\` tem precedência maior que o menos unário: \`-2 ** 2\` é \`-(2 ** 2) = -4\`. Para elevar o número negativo, escreva \`(-2) ** 2\`.`,
  () => imprime(2 ** (3 ** 2), -(2 ** 2)));

q(T4, "and/or devolvem um dos operandos", "dificil",
  PERG + codigo(`
print(0 or "" or [] or "fim", 5 and 0 and 3, None or 0)`),
  "fim 0 0", ["True False False", "fim 0 None", "fim 3 0", "True 0 0"],
  R`\`or\` devolve o PRIMEIRO operando verdadeiro (ou o último, se nenhum for): \`0\`, \`""\` e \`[]\` são falsos, então o resultado é \`"fim"\`. \`and\` devolve o primeiro operando FALSO (ou o último, se todos forem verdadeiros): $5$ é verdadeiro, $0$ é falso, então devolve $0$ e nem olha o $3$ (curto-circuito). \`None or 0\`: \`None\` é falso, então devolve o último, $0$. Nenhum dos dois operadores converte o resultado para \`bool\`.`,
  () => {
    const verd = (v) => !(v === 0 || v === "" || (Array.isArray(v) && v.length === 0) || v === null || v === false);
    const or = (...vs) => vs.find(verd) ?? vs[vs.length - 1];
    const and = (...vs) => vs.find((v) => !verd(v)) ?? vs[vs.length - 1];
    return imprime(or(0, "", [], "fim"), and(5, 0, 3), or(null, 0));
  });

q(T4, "Comparações encadeadas", "dificil",
  PERG + codigo(`
x = 5
print(1 < x > 3, (1 < x) < 2, 3 > 2 == 2, (3 > 2) == 2)`),
  "True True True False", ["True True False False", "False True True False", "True False True False", "True True True True"],
  R`Uma cadeia \`a op b op c\` significa \`a op b and b op c\`. Então \`1 < x > 3\` é \`1 < 5 and 5 > 3\`, \`True\`; e \`3 > 2 == 2\` é \`3 > 2 and 2 == 2\`, também \`True\`. Com parênteses a cadeia se desfaz: \`(1 < x) < 2\` é \`True < 2\`, ou seja, \`1 < 2\`, \`True\`; e \`(3 > 2) == 2\` é \`True == 2\`, isto é, \`1 == 2\`, \`False\`. É a mesma expressão com e sem parênteses dando resultados diferentes.`,
  () => {
    const x = 5;
    return imprime(1 < x && x > 3, Number(1 < x) < 2, 3 > 2 && 2 === 2, Number(3 > 2) === 2);
  });

q(T4, "Precedência entre not, aritmética e comparação", "dificil",
  PERG + codigo(`
print(not 1 + 1 == 2, 10 - 2 * 3 ** 2 // 4)`),
  "False 6", ["True 6", "False 4", "True 2", "False 16"],
  R`\`not\` tem precedência MENOR que a comparação, que é menor que a aritmética: \`not 1 + 1 == 2\` é \`not ((1 + 1) == 2)\` = \`not True\` = \`False\`. Na conta, \`**\` vem primeiro ($3^2=9$), depois \`*\` e \`//\` da esquerda para a direita ($2\cdot9=18$, $18//4=4$) e por último a subtração: $10-4=6$. Quem faz \`(10 - 2) * ...\` ou calcula \`9 // 4\` antes de multiplicar chega em outros valores.`,
  () => imprime(!(1 + 1 === 2), 10 - div(2 * 3 ** 2, 4)));

// ===========================================================================
// Tipos agregados
// ===========================================================================
q(T5, "Atribuição cria apelido; fatia cria cópia", "medio",
  PERG + codigo(`
a = [1, 2, 3]
b = a
c = a[:]
b.append(4)
c.append(5)
print(a, len(c))`),
  "[1, 2, 3, 4] 4", ["[1, 2, 3] 4", "[1, 2, 3, 4, 5] 5", "[1, 2, 3, 4] 5", "[1, 2, 3, 5] 4"],
  R`\`b = a\` NÃO copia a lista: \`a\` e \`b\` passam a ser dois nomes para o mesmo objeto, então \`b.append(4)\` aparece em \`a\`. Já \`a[:]\` cria uma lista NOVA com os mesmos elementos (cópia rasa); \`c\` recebe o $5$ sozinha e fica \`[1, 2, 3, 5]\`, com $4$ elementos. Por isso \`a\` é \`[1, 2, 3, 4]\`.`,
  () => {
    const a = [1, 2, 3];
    const b = a;
    const c = a.slice();
    b.push(4);
    c.push(5);
    return imprime(a, c.length);
  });

q(T5, "Matriz criada com multiplicação de lista", "dificil",
  PERG + codigo(`
m = [[0] * 3] * 3
m[0][0] = 7
print(m)`),
  "[[7, 0, 0], [7, 0, 0], [7, 0, 0]]",
  ["[[7, 0, 0], [0, 0, 0], [0, 0, 0]]", "[[7, 7, 7], [0, 0, 0], [0, 0, 0]]", "[[7, 7, 7], [7, 7, 7], [7, 7, 7]]", "TXT:Um `TypeError`, pois não se multiplica lista de listas"],
  R`\`[0] * 3\` cria uma linha \`[0, 0, 0]\`. Mas \`[linha] * 3\` repete a REFERÊNCIA a essa mesma linha três vezes: as três "linhas" da matriz são o mesmo objeto. Alterar \`m[0][0]\` altera a linha compartilhada, e ela aparece três vezes. O jeito certo de criar uma matriz é com compreensão, que cria uma lista nova a cada volta: \`m = [[0] * 3 for _ in range(3)]\`.`,
  () => {
    const linha = [0, 0, 0];
    const m = [linha, linha, linha];
    m[0][0] = 7;
    return repr(m);
  });

q(T5, "Fatiamento com passo negativo", "dificil",
  PERG + codigo(`
v = list(range(10))
print(v[8:2:-2], v[-3:], v[::4])`),
  "[8, 6, 4] [7, 8, 9] [0, 4, 8]",
  ["[8, 6, 4, 2] [7, 8, 9] [0, 4, 8]", "[] [7, 8, 9] [0, 4, 8]", "[8, 6, 4] [7, 8] [0, 4, 8]", "[8, 6, 4] [7, 8, 9] [0, 4]"],
  R`\`v[8:2:-2]\` começa no índice $8$ e anda de $-2$ em $-2$ enquanto o índice for MAIOR que $2$ (o fim nunca é incluído): $8, 6, 4$ — o $2$ fica de fora. \`v[-3:]\` são os três últimos: $7, 8, 9$. \`v[::4]\` pega de $4$ em $4$ desde o início: $0, 4, 8$. Com passo negativo e início menor que o fim (ex.: \`v[2:8:-2]\`) o resultado seria a lista vazia.`,
  () => {
    const v = [...Array(10).keys()];
    const fatia = (ini, fim, passo) => {
      const r = [];
      if (passo > 0) for (let i = ini; i < fim; i += passo) r.push(v[i]);
      else for (let i = ini; i > fim; i += passo) r.push(v[i]);
      return r;
    };
    return imprime(fatia(8, 2, -2), fatia(7, 10, 1), fatia(0, 10, 4));
  });

q(T5, "Contagem com dicionário e ordenação por chave composta", "medio",
  PERG + codigo(`
texto = "banana"
freq = {}
for ch in texto:
    freq[ch] = freq.get(ch, 0) + 1
print(sorted(freq.items(), key=lambda p: (-p[1], p[0])))`),
  "[('a', 3), ('n', 2), ('b', 1)]",
  ["[('b', 1), ('n', 2), ('a', 3)]", "[('a', 3), ('b', 1), ('n', 2)]", "{'a': 3, 'n': 2, 'b': 1}", "[('n', 2), ('a', 3), ('b', 1)]"],
  R`\`freq.get(ch, 0)\` devolve a contagem atual ou $0$ se a letra ainda não apareceu, então \`freq\` termina \`{'b': 1, 'a': 3, 'n': 2}\`. \`items()\` dá os pares \`(letra, contagem)\`, e a chave \`(-p[1], p[0])\` ordena primeiro pela contagem DECRESCENTE (o sinal de menos inverte) e, no empate, pela letra. Resultado: \`a\` (3), \`n\` (2), \`b\` (1). \`sorted\` sempre devolve uma LISTA, nunca um dicionário.`,
  () => {
    const freq = new Map();
    for (const ch of "banana") freq.set(ch, (freq.get(ch) || 0) + 1);
    const itens = [...freq.entries()].sort((p, q2) => q2[1] - p[1] || (p[0] < q2[0] ? -1 : 1));
    return repr(itens.map(([k, v]) => tup(k, v)));
  });

q(T5, "Conjuntos e tuplas", "medio",
  PERG + codigo(`
s = {3, 1, 3, 2, 1}
t = (1, 2) + (3,)
print(len(s), t, {1, 2} | {2, 3}, {1, 2} & {2, 3})`),
  "3 (1, 2, 3) {1, 2, 3} {2}",
  ["5 (1, 2, 3) {1, 2, 3} {2}", "3 (1, 2, (3,)) {1, 2, 3} {2}", "3 (1, 2, 3) {2} {1, 2, 3}", "3 (1, 2, 3) {1, 2, 2, 3} {2}"],
  R`Um conjunto descarta repetidos: \`{3, 1, 3, 2, 1}\` tem só $3$ elementos. Somar tuplas as concatena; \`(3,)\` é uma tupla de um elemento (a vírgula é o que a faz tupla, não os parênteses), então \`t = (1, 2, 3)\`. Entre conjuntos, \`|\` é a UNIÃO e \`&\` é a INTERSEÇÃO: \`{1, 2, 3}\` e \`{2}\`. Conjunto nunca mostra elemento repetido.`,
  () => {
    const s = new Set([3, 1, 3, 2, 1]);
    const uniao = new Set([1, 2, 2, 3]);
    const inter = new Set([1, 2].filter((x) => [2, 3].includes(x)));
    return imprime(s.size, tup(1, 2, 3), uniao, inter);
  });

q(T5, "Compreensão de lista com dois for e filtro", "dificil",
  PERG + codigo(`
print([x * y for x in range(1, 4) for y in range(x) if (x + y) % 2])`),
  "[0, 2, 0, 6]", ["[2, 6]", "[0, 2, 6]", "[1, 2, 3, 6]", "[0, 0, 2, 6]"],
  R`Os \`for\` se aninham na ordem escrita (o primeiro é o de fora), e o \`if\` filtra os pares em que $x+y$ é ÍMPAR (resto $1$ é verdadeiro). $x=1$: $y=0$, soma $1$, entra $1\cdot0=0$. $x=2$: $y=0$ (soma par, sai), $y=1$ (soma $3$, entra $2$). $x=3$: $y=0$ (soma $3$, entra $0$), $y=1$ (sai), $y=2$ (soma $5$, entra $6$). Resultado: \`[0, 2, 0, 6]\`, na ordem em que foram gerados, com o zero repetido.`,
  () => {
    const r = [];
    for (let x = 1; x < 4; x++) for (let y = 0; y < x; y++) if ((x + y) % 2) r.push(x * y);
    return repr(r);
  });

// ===========================================================================
// Estruturas de controle
// ===========================================================================
q(T6, "for com else e break", "medio",
  PERG + codigo(`
for n in [3, 5, 7, 9]:
    if n % 3 == 0 and n > 3:
        print("achei", n)
        break
else:
    print("nada")
print("fim")`),
  "TXT:`achei 9` e depois `fim`",
  ["TXT:`achei 3` e depois `fim`", "TXT:`achei 9`, depois `nada` e depois `fim`", "TXT:`nada` e depois `fim`", "TXT:Só `achei 9`"],
  R`O \`3\` é múltiplo de $3$ mas não é maior que $3$; $5$ e $7$ não são múltiplos; o $9$ satisfaz e imprime \`achei 9\`. O \`else\` de um laço roda só quando o laço termina SEM \`break\` — aqui houve \`break\`, então \`nada\` não aparece. O \`print("fim")\` está fora do laço e sempre roda. É um padrão útil para buscas: o \`else\` é o "não encontrei".`,
  () => {
    const out = [];
    let quebrou = false;
    for (const n of [3, 5, 7, 9]) if (n % 3 === 0 && n > 3) { out.push(`achei ${n}`); quebrou = true; break; }
    if (!quebrou) out.push("nada");
    out.push("fim");
    return out.join(" | ") === "achei 9 | fim" ? "`achei 9` e depois `fim`" : "?";
  });

q(T6, "while com continue e break", "medio",
  PERG + codigo(`
i = 0
soma = 0
while i < 10:
    i += 1
    if i % 3 == 0:
        continue
    if i == 8:
        break
    soma += i
print(soma)`),
  "19", ["27", "12", "28", "21"],
  R`O incremento vem ANTES do \`continue\`, então não há laço infinito. Somam-se $1, 2, 4, 5, 7$ (o $3$ e o $6$ são pulados pelo \`continue\`) e, quando \`i\` chega a $8$, o \`break\` encerra o laço antes de somá-lo: $1+2+4+5+7=19$. Quem esquece o \`break\` soma até $10$ sem os múltiplos de $3$ e chega em $37$; quem soma o $8$ antes de parar, em $27$.`,
  () => {
    let i = 0, soma = 0;
    while (i < 10) {
      i++;
      if (i % 3 === 0) continue;
      if (i === 8) break;
      soma += i;
    }
    return String(soma);
  });

q(T6, "Laços aninhados com início dependente", "medio",
  PERG + codigo(`
cont = 0
for i in range(5):
    for j in range(i, 5):
        if (i + j) % 2 == 0:
            cont += 1
print(cont)`),
  "9", ["15", "13", "6", "10"],
  R`O laço interno começa em \`i\`, então percorre os pares $(i,j)$ com $0\le i\le j\le4$ — são $15$ pares (o distrator $15$ esquece o \`if\`). Destes, contam os de mesma paridade: entre os pares $\{0,2,4\}$ há $6$ pares com $i\le j$, e entre os ímpares $\{1,3\}$ há $3$. Total: $9$.`,
  () => {
    let c = 0;
    for (let i = 0; i < 5; i++) for (let j = i; j < 5; j++) if ((i + j) % 2 === 0) c++;
    return String(c);
  });

q(T6, "Remover da lista enquanto percorre", "dificil",
  PERG + codigo(`
v = [1, 2, 2, 3, 4]
for x in v:
    if x % 2 == 0:
        v.remove(x)
print(v)`),
  "[1, 2, 3]", ["[1, 3]", "[1, 2, 3, 4]", "[1, 3, 4]", "TXT:Um erro, pois não se pode alterar a lista dentro do `for`"],
  R`O \`for\` anda por POSIÇÃO. Na posição $1$ está o primeiro \`2\`: ele é removido e tudo à direita anda uma casa para trás, então o segundo \`2\` vai para a posição $1$ — que já foi visitada. A próxima posição ($2$) tem o \`3\`; a posição $3$ tem o \`4\`, removido. Sobra \`[1, 2, 3]\`, com um par que escapou. Python não proíbe isso (seria erro num dicionário, não numa lista); a forma correta é percorrer uma cópia (\`for x in v[:]\`) ou criar uma lista nova: \`v = [x for x in v if x % 2]\`.`,
  () => {
    const v = [1, 2, 2, 3, 4];
    for (let idx = 0; idx < v.length; idx++) {
      const x = v[idx];
      if (x % 2 === 0) v.splice(v.indexOf(x), 1);
    }
    return repr(v);
  });

q(T6, "Ordem dos elif", "medio",
  PERG + codigo(`
nota = 85
if nota >= 60:
    conceito = "C"
elif nota >= 80:
    conceito = "B"
elif nota >= 90:
    conceito = "A"
else:
    conceito = "R"
print(conceito)`),
  "C", ["B", "A", "R", "CB"],
  R`Numa cadeia \`if/elif\`, só o PRIMEIRO ramo verdadeiro roda, e os outros nem são testados. Como $85\ge60$, o conceito vira \`"C"\` e o resto é ignorado — mesmo que $85\ge80$ também seja verdade. Por isso as faixas mais restritivas têm que vir primeiro (\`>= 90\`, depois \`>= 80\`, depois \`>= 60\`). Com essa ordem invertida, nenhuma nota jamais recebe \`A\` ou \`B\`.`,
  () => {
    const nota = 85;
    return nota >= 60 ? "C" : nota >= 80 ? "B" : nota >= 90 ? "A" : "R";
  });

// ===========================================================================
// Subprogramação e escopo
// ===========================================================================
q(T7, "Argumento padrão mutável", "dificil",
  PERG + codigo(`
def adiciona(x, lista=[]):
    lista.append(x)
    return lista

a = adiciona(1)
b = adiciona(2)
c = adiciona(3, [])
print(a, b, c)`),
  "[1, 2] [1, 2] [3]", ["[1] [2] [3]", "[1] [1, 2] [3]", "[1, 2] [1, 2] [1, 2, 3]", "[1, 2, 3] [1, 2, 3] [3]"],
  R`O valor padrão \`[]\` é criado UMA vez, quando o \`def\` é executado, e reaproveitado em toda chamada que não passa \`lista\`. As duas primeiras chamadas mexem na mesma lista e devolvem o mesmo objeto, então \`a\` e \`b\` são a mesma lista \`[1, 2]\` (por isso \`a\` também mostra o \`2\`). A terceira recebe uma lista nova e fica \`[3]\`. O padrão seguro é \`lista=None\` e, dentro, \`if lista is None: lista = []\`.`,
  () => {
    const padrao = [];
    const adiciona = (x, lista = padrao) => { lista.push(x); return lista; };
    const a = adiciona(1);
    const b = adiciona(2);
    const c = adiciona(3, []);
    return imprime(a, b, c);
  });

q(T7, "Ler e atribuir uma global dentro da função", "dificil",
  PERG + codigo(`
total = 10

def soma(x):
    total = total + x
    return total

print(soma(5))`),
  "TXT:Um `UnboundLocalError`",
  ["15", "10", "TXT:Um `NameError`", "5"],
  R`A decisão de se um nome é local é tomada para a FUNÇÃO INTEIRA, na compilação: como \`total\` recebe uma atribuição dentro de \`soma\`, ele é local em todo o corpo — inclusive no lado direito de \`total = total + x\`. Na hora de ler, a variável local ainda não tem valor, e o Python levanta \`UnboundLocalError\` (uma subclasse de \`NameError\`, mas com esse nome específico). Para usar a global seria preciso \`global total\`; melhor ainda, passar o valor como parâmetro.`,
  () => "Um `UnboundLocalError`", { conceitual: true });

q(T7, "Closure captura a variável, não o valor", "dificil",
  PERG + codigo(`
funcs = []
for i in range(3):
    funcs.append(lambda: i * 10)
print([f() for f in funcs])`),
  "[20, 20, 20]", ["[0, 10, 20]", "[0, 0, 0]", "[30, 30, 30]", "TXT:Um `NameError`, pois `i` não existe mais depois do laço"],
  R`O \`lambda\` não guarda o valor de \`i\` do momento em que foi criado; ele guarda uma referência à VARIÁVEL \`i\`, que só é lida quando a função é chamada. Quando as funções rodam, o laço já acabou e \`i\` vale $2$ (não $3$: \`range(3)\` termina em $2$). As três devolvem $20$. A variável continua existindo depois do \`for\` (laço não cria escopo em Python). Para congelar o valor: \`lambda i=i: i * 10\`.`,
  () => {
    let i;
    const funcs = [];
    for (i = 0; i < 3; i++) funcs.push(() => i * 10);
    i = 2; // em Python o laço termina com i no último valor de range(3)
    return repr(funcs.map((f) => f()));
  });

q(T7, "Recursão com duas chamadas", "medio",
  PERG + codigo(`
def f(n):
    if n <= 1:
        return n
    return f(n - 1) + 2 * f(n - 2)

print(f(5))`),
  "11", ["21", "5", "8", "13"],
  R`Calcule de baixo para cima: $f(0)=0$, $f(1)=1$, $f(2)=f(1)+2f(0)=1$, $f(3)=f(2)+2f(1)=3$, $f(4)=f(3)+2f(2)=5$, $f(5)=f(4)+2f(3)=5+6=11$. Montar a tabela evita rastrear a árvore de chamadas, que cresce exponencialmente (a mesma \`f(2)\` é recalculada várias vezes).`,
  () => {
    const f = (n) => (n <= 1 ? n : f(n - 1) + 2 * f(n - 2));
    return String(f(5));
  });

q(T7, "Mutação de parâmetro e retorno implícito None", "dificil",
  PERG + codigo(`
def dobra(v):
    for i in range(len(v)):
        v[i] *= 2

def triplica(n):
    n *= 3

x = [1, 2]
y = 5
r = dobra(x)
triplica(y)
print(x, y, r)`),
  "[2, 4] 5 None", ["[1, 2] 5 None", "[2, 4] 15 None", "[2, 4] 5 [2, 4]", "[1, 2] 15 [2, 4]"],
  R`O parâmetro recebe uma referência ao MESMO objeto. Em \`dobra\`, \`v[i] *= 2\` altera a lista por dentro, então \`x\` vira \`[2, 4]\`. Em \`triplica\`, \`n *= 3\` cria um inteiro novo e só religa o nome LOCAL \`n\`; inteiros são imutáveis, e \`y\` continua $5$. E \`dobra\` não tem \`return\`, então devolve \`None\`. A regra que unifica os dois casos: mutar o objeto é visível fora; reatribuir o nome não é.`,
  () => {
    const x = [1, 2];
    const dobra = (v) => { for (let i = 0; i < v.length; i++) v[i] *= 2; return null; };
    let y = 5;
    const triplica = (n) => { n *= 3; return null; };
    const r = dobra(x);
    triplica(y);
    return imprime(x, y, r);
  });

q(T7, "nonlocal em função aninhada", "dificil",
  PERG + codigo(`
x = 1

def externa():
    x = 2
    def interna():
        nonlocal x
        x += 10
        return x
    interna()
    return x

print(externa(), x)`),
  "12 1", ["12 11", "2 1", "11 1", "12 12"],
  R`\`nonlocal x\` faz o \`x\` de \`interna\` ser o da função ENVOLVENTE mais próxima, o \`x = 2\` de \`externa\` — não o global. Então \`interna\` muda esse $2$ para $12$, e \`externa\` devolve $12$. O \`x\` global nunca é tocado e continua $1$. Se fosse \`global x\`, a soma seria feita no global ($11$) e \`externa\` devolveria o seu próprio $2$.`,
  () => {
    const xGlobal = 1;
    const externa = () => {
      let x = 2;
      const interna = () => { x += 10; return x; };
      interna();
      return x;
    };
    return imprime(externa(), xGlobal);
  });

finalizar("programacao1_lote1.json", 20261213);

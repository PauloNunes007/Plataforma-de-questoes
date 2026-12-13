// Questões DISCURSIVAS autorais de Programação I (Python 3) — lote 1
// (2026-12-13). Mesmo formato de autorais_calculo.mjs: enunciado com itens,
// resposta_final, resolução comentada e rubrica somando 10.
//
// Código vai em bloco cercado por ```python — o TextoRico separa o bloco antes
// de dividir parágrafos, e o MathText desenha em fonte monoespaçada. Duas
// regras de autoria que vêm do renderizador: NUNCA use `**` (potência) dentro
// do código — o TextoRico e a folha em PDF tratam `**` como marcação de
// negrito —, e prefira código sem linha em branco no meio.
//
// Saídas conferidas à mão e por simulação em JS (não há Python nesta máquina).

// String.raw mantém a barra de \` — tirada aqui, senão o aluno veria "\`".
const r = (s, ...v) => String.raw(s, ...v).replace(/\\`/g, "`");
const M = "Programação I";

export const QUESTOES = [
  {
    materia: M,
    topico: "Tipos Agregados",
    subtopico: "Cópia rasa × cópia profunda de listas aninhadas",
    dificuldade: "dificil",
    tempo_estimado_min: 15,
    enunciado: r`Considere o programa:

` + "```python\na = [[1, 2], [3]]\nb = a[:]\nb[0].append(9)\nb[1] = [7]\nprint(a)\nprint(b)\n```" + r`

**(a)** Escreva exatamente as duas linhas impressas.

**(b)** Explique, em termos de objetos e referências, por que a mudança feita por \`b[0].append(9)\` aparece em \`a\` e a feita por \`b[1] = [7]\` não aparece.

**(c)** Reescreva a segunda linha de modo que nenhuma alteração em \`b\` (nem nas sublistas) afete \`a\`, sem usar nenhum módulo. Diga também qual função da biblioteca padrão faz isso para qualquer profundidade de aninhamento.`,
    resposta_final: r`(a) \`[[1, 2, 9], [3]]\` e \`[[1, 2, 9], [7]]\`  (b) a fatia copia só a lista de fora; as sublistas são compartilhadas  (c) \`b = [sub[:] for sub in a]\`; \`copy.deepcopy\``,
    resolucao: r`**(a)**

` + "```\n[[1, 2, 9], [3]]\n[[1, 2, 9], [7]]\n```" + r`

**(b)** \`a[:]\` cria uma lista EXTERNA nova, mas preenchida com as mesmas referências: \`b[0]\` e \`a[0]\` são o mesmo objeto \`[1, 2]\`, assim como \`b[1]\` e \`a[1]\`. Isso é uma cópia rasa.

- \`b[0].append(9)\` MUTA o objeto compartilhado, então a mudança é visível pelos dois nomes.
- \`b[1] = [7]\` não mexe em objeto nenhum: troca a referência guardada na posição 1 da lista \`b\` por uma lista nova. A lista \`a\` continua apontando para o \`[3]\` original.

A regra geral: mutar um objeto é visível por todos que o referenciam; reatribuir uma posição só afeta o contêiner onde a atribuição foi feita.

**(c)** Basta copiar também cada sublista:

` + "```python\nb = [sub[:] for sub in a]\n```" + r`

Isso resolve um nível de aninhamento. Para qualquer profundidade, \`copy.deepcopy(a)\` (após \`import copy\`) percorre a estrutura inteira e duplica cada objeto mutável.`,
    rubrica: [
      { item: "a", descricao: "Primeira linha correta: [[1, 2, 9], [3]]", pontos: 1.5 },
      { item: "a", descricao: "Segunda linha correta: [[1, 2, 9], [7]]", pontos: 1.5 },
      { item: "b", descricao: "Explica que a fatia copia só a lista externa e as sublistas são compartilhadas", pontos: 2 },
      { item: "b", descricao: "Distingue mutação do objeto (append) de reatribuição da posição (b[1] = ...)", pontos: 2 },
      { item: "c", descricao: "Propõe cópia das sublistas (ex.: [sub[:] for sub in a]) que funciona", pontos: 2 },
      { item: "c", descricao: "Cita copy.deepcopy para aninhamento arbitrário", pontos: 1 },
    ],
  },
  {
    materia: M,
    topico: "Subprogramação e Escopo",
    subtopico: "Recursão: exponenciação rápida",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`A potência $b^e$ (com $e$ inteiro, $e\ge0$) pode ser calculada com poucas multiplicações usando $b^e=\left(b^{\lfloor e/2\rfloor}\right)^2$ quando $e$ é par e $b^e=\left(b^{\lfloor e/2\rfloor}\right)^2\cdot b$ quando $e$ é ímpar.

**(a)** Escreva uma função **recursiva** \`pot(b, e)\` que implemente essa ideia, sem usar o operador de potência nem \`pow\`. A função deve fazer **uma única** chamada recursiva por execução.

**(b)** Para \`pot(2, 13)\`, liste a sequência de valores de \`e\` com que a função é chamada e conte quantas multiplicações são feitas no total.

**(c)** Um colega escreveu o caso ímpar como \`return pot(b, e // 2) * pot(b, e // 2) * b\`. O resultado continua correto? O que acontece com o número de chamadas quando $e$ cresce? Justifique.`,
    resposta_final: r`(b) chamadas com $e=13,6,3,1,0$; 7 multiplicações (contra 12 do laço ingênuo)  (c) continua correto, mas a recursão dupla gera da ordem de $e$ chamadas em vez de $\log_2 e$`,
    resolucao: r`**(a)** Guardar o resultado da chamada numa variável é o que garante uma chamada só:

` + "```python\ndef pot(b, e):\n    if e == 0:\n        return 1\n    m = pot(b, e // 2)\n    if e % 2 == 0:\n        return m * m\n    return m * m * b\n```" + r`

**(b)** As chamadas descem por divisão inteira: $e=13\to6\to3\to1\to0$ (5 chamadas). Na volta, contando multiplicações:

- $e=0$: devolve 1, nenhuma multiplicação;
- $e=1$ (ímpar): $1\cdot1\cdot2$, 2 multiplicações, devolve $2$;
- $e=3$ (ímpar): $2\cdot2\cdot2$, 2 multiplicações, devolve $8$;
- $e=6$ (par): $8\cdot8$, 1 multiplicação, devolve $64$;
- $e=13$ (ímpar): $64\cdot64\cdot2$, 2 multiplicações, devolve $8192=2^{13}$.

Total: $7$ multiplicações, contra $12$ de um laço que multiplica $b$ repetidamente. O número de chamadas é cerca de $\log_2 e+2$.

**(c)** O valor continua correto: as duas chamadas devolvem o mesmo número. Mas cada chamada ímpar passa a abrir DUAS chamadas, que por sua vez abrem duas cada uma, e assim por diante. A árvore de chamadas, que era uma linha de altura $\log_2 e$, vira uma árvore binária com cerca de $2^{\log_2 e}\approx e$ nós (no pior caso, quando os expoentes intermediários são ímpares). Todo o ganho da exponenciação rápida se perde: o custo volta a crescer linearmente com $e$, e ainda com o custo extra das chamadas de função.`,
    rubrica: [
      { item: "a", descricao: "Caso base correto (e == 0 devolve 1)", pontos: 1.5 },
      { item: "a", descricao: "Uma única chamada recursiva com e // 2, guardada numa variável", pontos: 1.5 },
      { item: "a", descricao: "Trata corretamente os casos par e ímpar", pontos: 1 },
      { item: "b", descricao: "Lista a sequência e = 13, 6, 3, 1, 0", pontos: 1.5 },
      { item: "b", descricao: "Conta 7 multiplicações (aceitar contagem coerente com a própria implementação)", pontos: 1.5 },
      { item: "c", descricao: "Afirma que o resultado continua correto", pontos: 1 },
      { item: "c", descricao: "Explica que a chamada dupla multiplica as chamadas e o custo volta a ser da ordem de e", pontos: 2 },
    ],
  },
  {
    materia: M,
    topico: "Subprogramação e Escopo",
    subtopico: "global, nonlocal e closures",
    dificuldade: "dificil",
    tempo_estimado_min: 15,
    enunciado: r`Considere o programa:

` + "```python\ncontador = 0\ndef incrementa():\n    global contador\n    contador += 1\n    return contador\ndef fabrica():\n    n = 0\n    def proximo():\n        nonlocal n\n        n += 1\n        return n\n    return proximo\na = fabrica()\nb = fabrica()\nprint(incrementa(), incrementa(), a(), a(), b())\n```" + r`

**(a)** O que é impresso?

**(b)** Explique por que \`b()\` não continua a contagem de \`a()\`, ainda que as duas funções tenham sido criadas pelo mesmo código.

**(c)** Se a linha \`nonlocal n\` for apagada, o que acontece, e em que momento (na definição de \`fabrica\`, na chamada \`fabrica()\` ou na chamada \`a()\`)? Justifique pela regra de escopo do Python.`,
    resposta_final: r`(a) \`1 2 1 2 1\`  (b) cada chamada de \`fabrica\` cria um \`n\` novo, capturado só pela sua \`proximo\`  (c) \`UnboundLocalError\` na chamada \`a()\``,
    resolucao: r`**(a)** \`1 2 1 2 1\`. As duas chamadas a \`incrementa\` alteram a MESMA variável global (1, depois 2). As duas chamadas a \`a\` alteram o \`n\` da primeira execução de \`fabrica\` (1, depois 2). A chamada a \`b\` altera outro \`n\` (1).

**(b)** Cada execução de \`fabrica()\` cria um quadro novo, com sua própria variável local \`n\`, e uma função \`proximo\` nova que guarda uma referência a ESSE \`n\` (uma closure). \`a\` e \`b\` são duas closures diferentes, presas a duas variáveis \`n\` diferentes. A variável não morre quando \`fabrica\` termina, porque a closure ainda a referencia.

**(c)** Nada acontece ao definir \`fabrica\` nem ao chamar \`fabrica()\`, porque o corpo de \`proximo\` ainda não roda. Sem \`nonlocal\`, a atribuição \`n += 1\` faz de \`n\` uma variável LOCAL de \`proximo\` (o Python decide isso para o corpo inteiro da função, na compilação). Quando \`a()\` é chamada, \`n += 1\` tenta ler o \`n\` local antes de ele ter valor: \`UnboundLocalError\`. O \`n\` de \`fabrica\` só seria visível se fosse apenas lido, nunca atribuído.`,
    rubrica: [
      { item: "a", descricao: "Saída completa correta: 1 2 1 2 1", pontos: 3 },
      { item: "b", descricao: "Explica que cada chamada de fabrica cria um n novo", pontos: 1.5 },
      { item: "b", descricao: "Explica que proximo captura (closure) o n do seu próprio quadro", pontos: 1.5 },
      { item: "c", descricao: "Identifica UnboundLocalError", pontos: 1.5 },
      { item: "c", descricao: "Situa o erro na chamada a() e não antes", pontos: 1 },
      { item: "c", descricao: "Justifica: atribuição torna n local à função inteira", pontos: 1.5 },
    ],
  },
  {
    materia: M,
    topico: "Operadores",
    subtopico: "Divisão inteira e resto na conversão de tempo",
    dificuldade: "medio",
    tempo_estimado_min: 15,
    enunciado: r`A função abaixo converte uma quantidade de segundos para o formato \`HH:MM:SS\`:

` + "```python\ndef formata(seg):\n    h = seg // 3600\n    m = seg % 3600 // 60\n    s = seg % 60\n    return f\"{h:02d}:{m:02d}:{s:02d}\"\n```" + r`

**(a)** Qual é o valor de \`formata(3725)\`? Mostre a conta de cada parte.

**(b)** Qual é o valor de \`formata(-1)\`? Explique o resultado a partir da definição de \`//\` e \`%\` em Python, e mostre que ele é coerente com a identidade \`seg == 3600*h + 60*m + s\`.

**(c)** Modifique a função para que um valor negativo seja exibido como o positivo correspondente precedido de \`-\` (por exemplo, \`formata(-1)\` deve dar \`-00:00:01\`).`,
    resposta_final: r`(a) \`'01:02:05'\`  (b) \`'-1:59:59'\`, pois $-1 = 3600\cdot(-1)+60\cdot59+59$  (c) separar o sinal e formatar \`abs(seg)\``,
    resolucao: r`**(a)** $h = 3725 // 3600 = 1$; o resto de $3725$ por $3600$ é $125$, e $125 // 60 = 2$, então $m=2$; $s = 3725 \bmod 60 = 5$. Resultado: \`'01:02:05'\`.

**(b)** Em Python, \`//\` arredonda para BAIXO e o resto tem o sinal do divisor, de modo que \`a == b*(a//b) + a%b\` sempre vale:

- $h = -1 // 3600 = -1$ (o piso de $-0{,}0003$);
- $-1 \bmod 3600 = 3599$, e $3599 // 60 = 59$, logo $m = 59$;
- $s = -1 \bmod 60 = 59$.

O especificador \`02d\` dá largura mínima 2 contando o sinal, então $h$ aparece como \`-1\`. Resultado: \`'-1:59:59'\`. É coerente: $3600\cdot(-1)+60\cdot59+59=-3600+3540+59=-1$. A conta está certa; o que está errado é a APRESENTAÇÃO, que ninguém lê como "menos um segundo".

**(c)** Separar o sinal e trabalhar com o valor absoluto:

` + "```python\ndef formata(seg):\n    sinal = \"-\" if seg < 0 else \"\"\n    seg = abs(seg)\n    h = seg // 3600\n    m = seg % 3600 // 60\n    s = seg % 60\n    return f\"{sinal}{h:02d}:{m:02d}:{s:02d}\"\n```" + r`

Com \`seg\` não negativo, piso e truncamento coincidem e o resultado é o esperado: \`formata(-1)\` devolve \`'-00:00:01'\`.`,
    rubrica: [
      { item: "a", descricao: "Calcula h = 1, m = 2, s = 5 e obtém '01:02:05'", pontos: 2 },
      { item: "b", descricao: "Obtém '-1:59:59'", pontos: 2 },
      { item: "b", descricao: "Explica // como piso e o sinal do resto em Python", pontos: 1.5 },
      { item: "b", descricao: "Verifica a identidade 3600·h + 60·m + s = -1", pontos: 1.5 },
      { item: "c", descricao: "Separa o sinal e usa o valor absoluto", pontos: 2 },
      { item: "c", descricao: "Função corrigida produz '-00:00:01'", pontos: 1 },
    ],
  },
  {
    materia: M,
    topico: "Estruturas de Controle",
    subtopico: "Varredura única com dois acumuladores",
    dificuldade: "dificil",
    tempo_estimado_min: 20,
    enunciado: r`Escreva uma função \`segundo_maior(v)\` que recebe uma lista de inteiros e devolve o **segundo maior valor distinto** da lista, ou \`None\` se ele não existir.

Restrições: percorra a lista **uma única vez**, sem ordenar, sem criar outra lista ou conjunto e sem usar \`max\`, \`sorted\` ou \`sort\`.

**(a)** Escreva a função.

**(b)** Mostre o que ela devolve para \`[5, 9, 9, 2, 7]\`, \`[4, 4, 4]\` e \`[-3, -8]\`, acompanhando os valores das variáveis.

**(c)** Explique por que inicializar as duas variáveis com \`0\` seria um erro, dando uma entrada para a qual essa versão falha.`,
    resposta_final: r`(b) \`7\`, \`None\`, \`-8\`  (c) com zeros, \`[-3, -8]\` daria \`0\`, um valor que nem está na lista`,
    resolucao: r`**(a)** Mantenha o maior (\`m1\`) e o segundo maior distinto (\`m2\`) vistos até agora, começando com \`None\`:

` + "```python\ndef segundo_maior(v):\n    m1 = None\n    m2 = None\n    for x in v:\n        if m1 is None or x > m1:\n            m2 = m1\n            m1 = x\n        elif x != m1 and (m2 is None or x > m2):\n            m2 = x\n    return m2\n```" + r`

O ponto delicado é o \`x != m1\`: um valor igual ao maior não pode ocupar o segundo lugar, senão \`[9, 9]\` devolveria \`9\`. E quando surge um novo maior, o maior antigo desce para \`m2\`.

**(b)**

- \`[5, 9, 9, 2, 7]\`: após 5, $(m1,m2)=(5,\text{None})$; após 9, $(9,5)$; o segundo 9 é ignorado (igual a $m1$); o 2 não supera $m2$; o 7 supera $m2$: $(9,7)$. Devolve \`7\`.
- \`[4, 4, 4]\`: $m1=4$ e os outros 4 são ignorados; $m2$ continua \`None\`. Devolve \`None\`.
- \`[-3, -8]\`: $m1=-3$; $-8$ é diferente de $m1$ e $m2$ é \`None\`, então $m2=-8$. Devolve \`-8\`.

**(c)** Com \`m1 = m2 = 0\`, o algoritmo supõe que já viu um $0$. Para \`[-3, -8]\`, nenhum elemento supera $0$, e a função devolve \`0\` — um valor que nem está na lista. Também \`[7]\` devolveria \`0\` em vez de \`None\`. \`None\` (ou o primeiro elemento) é o valor inicial que não inventa dado.`,
    rubrica: [
      { item: "a", descricao: "Usa dois acumuladores atualizados numa única varredura", pontos: 2 },
      { item: "a", descricao: "Ao achar novo maior, desloca o maior antigo para o segundo", pontos: 1.5 },
      { item: "a", descricao: "Ignora valores iguais ao maior (segundo maior DISTINTO)", pontos: 1.5 },
      { item: "a", descricao: "Devolve None quando não há segundo valor distinto", pontos: 1 },
      { item: "b", descricao: "Resultados 7, None e -8 com rastreio coerente", pontos: 2 },
      { item: "c", descricao: "Explica a falha da inicialização com 0 com um contraexemplo válido", pontos: 2 },
    ],
  },
  {
    materia: M,
    topico: "Algoritmos e Lógica de Programação",
    subtopico: "Contagem com dicionário e custo do algoritmo",
    dificuldade: "medio",
    tempo_estimado_min: 20,
    enunciado: r`Queremos uma função \`primeiro_unico(s)\` que devolve o **primeiro caractere** da string \`s\` que aparece **exatamente uma vez**, ou \`None\` se não houver. Exemplos: \`primeiro_unico("abacate")\` devolve \`'b'\`; \`primeiro_unico("arara")\` devolve \`None\`.

Um aluno escreveu:

` + "```python\ndef primeiro_unico(s):\n    for c in s:\n        if s.count(c) == 1:\n            return c\n    return None\n```" + r`

**(a)** A função está correta? Quantas comparações de caracteres ela faz, aproximadamente, no pior caso, para uma string de tamanho $n$? Dê um exemplo de pior caso.

**(b)** Escreva uma versão que percorra a string apenas **duas vezes**, usando um dicionário.

**(c)** Para $n = 100\,000$, compare a ordem de grandeza do número de operações das duas versões.`,
    resposta_final: r`(a) correta, mas quadrática: cerca de $n^2$ comparações (ex.: string sem caractere único)  (b) contar num dicionário e depois procurar o primeiro de contagem 1  (c) $\sim10^{10}$ contra $\sim2\cdot10^5$`,
    resolucao: r`**(a)** Está correta: percorre na ordem e devolve o primeiro com contagem 1. Mas \`s.count(c)\` percorre a string INTEIRA a cada chamada, então o laço custa até $n$ chamadas de $n$ comparações: cerca de $n^2$. O pior caso é quando a resposta está no fim ou não existe, por exemplo \`"aabbcc...zz"\`, em que todo caractere é contado e nenhum é único.

**(b)** Primeira passada conta; segunda passada procura, na ordem original:

` + "```python\ndef primeiro_unico(s):\n    cont = {}\n    for c in s:\n        cont[c] = cont.get(c, 0) + 1\n    for c in s:\n        if cont[c] == 1:\n            return c\n    return None\n```" + r`

A segunda passada percorre \`s\` (e não o dicionário) para respeitar a ordem de aparição. Cada acesso ao dicionário custa, em média, tempo constante.

**(c)** Versão original: $n^2 = 10^{10}$ comparações — dezenas de segundos ou mais em Python. Versão com dicionário: cerca de $2n = 2\cdot10^5$ operações, uma fração de segundo. Multiplicar a entrada por 10 multiplica o tempo da primeira por 100 e o da segunda por 10.`,
    rubrica: [
      { item: "a", descricao: "Reconhece que a função está correta", pontos: 1 },
      { item: "a", descricao: "Identifica custo quadrático (s.count percorre a string a cada chamada)", pontos: 2 },
      { item: "a", descricao: "Dá um exemplo válido de pior caso", pontos: 1 },
      { item: "b", descricao: "Conta as ocorrências num dicionário em uma passada", pontos: 2 },
      { item: "b", descricao: "Segunda passada na ordem original de s, devolvendo o primeiro com contagem 1 (ou None)", pontos: 2 },
      { item: "c", descricao: "Compara ~10^10 com ~2·10^5 (ordens de grandeza corretas)", pontos: 2 },
    ],
  },
];

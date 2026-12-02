import {
  randInt,
  randNonZero,
  pick,
  formatPoly,
  formatLinear,
  fracToText,
} from './math-utils.js';

export const TOPICS_1ESO = [
  { id: 'expresiones_algebraicas', label: 'Expresiones algebraicas' },
  { id: 'monomios', label: 'Monomios' },
  { id: 'polinomios', label: 'Polinomios' },
  { id: 'ecuaciones', label: 'Ecuaciones' },
  { id: 'ecuaciones_equivalentes', label: 'Ecuaciones equivalentes' },
  { id: 'resolucion_ecuaciones', label: 'Resolución de ecuaciones' },
];

function makeId1(topic) {
  return `1eso_${topic}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// 1. Expresiones algebraicas
function genExpresionesAlgebraicas(difficulty) {
  const mode = pick(['traducir', 'valor_numerico']);

  if (mode === 'traducir') {
    const a = randInt(2, 5);
    const b = randInt(1, 9);
    let templates;
    if (difficulty === 'basico') {
      templates = [
        {
          text: `El doble de un número más ${b}`,
          expr: `2x + ${b}`,
          steps: [
            'Llamamos x al número desconocido.',
            'El doble de un número es 2x.',
            `Si le sumamos ${b}: 2x + ${b}.`,
          ],
        },
        {
          text: `El triple de un número menos ${b}`,
          expr: `3x - ${b}`,
          steps: [
            'Llamamos x al número desconocido.',
            'El triple de un número es 3x.',
            `Al restarle ${b}: 3x - ${b}.`,
          ],
        },
      ];
    } else if (difficulty === 'medio') {
      templates = [
        {
          text: `La mitad de un número aumentada en ${b}`,
          expr: `x/2 + ${b}`,
          steps: [
            'Llamamos x al número.',
            'La mitad de un número es x/2.',
            `Aumentada en ${b}: x/2 + ${b}.`,
          ],
        },
        {
          text: `${a} veces la suma de un número y ${b}`,
          expr: `${a}*(x + ${b})`,
          altDisplay: `${a}(x + ${b})`,
          steps: [
            'Llamamos x al número.',
            `La suma del número y ${b} es (x + ${b}).`,
            `Multiplicado por ${a}: ${a}(x + ${b}).`,
          ],
        },
      ];
    } else {
      templates = [
        {
          text: `${a} veces un número más su consecutivo`,
          expr: `${a + 1}x + 1`,
          steps: [
            'Llamamos x al número y (x + 1) a su consecutivo.',
            `Sumamos ${a}x + (x + 1) = ${a + 1}x + 1.`,
          ],
        },
        {
          text: `El cuadrado de un número menos su doble`,
          expr: `x^2 - 2x`,
          altDisplay: `x² - 2x`,
          steps: [
            'Llamamos x al número.',
            'Su cuadrado es x² y su doble es 2x.',
            'La diferencia es: x² - 2x.',
          ],
        },
      ];
    }
    const t = pick(templates);
    const display = t.altDisplay || t.expr.replace(/\^2/g, '²');
    return {
      id: makeId1('expresiones'),
      course: '1eso',
      topicId: 'expresiones_algebraicas',
      topicLabel: 'Expresiones algebraicas',
      prompt: 'Escribe la expresión algebraica (usa la letra x):',
      expressionHtml: `«${t.text}»`,
      expressionText: `"${t.text}"`,
      answerType: 'expression',
      expectedExpr: t.expr,
      answerDisplay: display,
      requireNoParens: false,
      steps: t.steps,
    };
  }

  // Valor numérico
  const a = randNonZero(-5, 6);
  const b = randInt(-8, 8);
  const xVal = difficulty === 'basico' ? randInt(1, 5) : randInt(-4, -1);

  if (difficulty === 'avanzado') {
    const c = randNonZero(-3, 4);
    const exprText = formatPoly({ 2: c, 1: a, 0: b }, 'x', false);
    const exprHtml = formatPoly({ 2: c, 1: a, 0: b }, 'x', true);
    const res = c * xVal * xVal + a * xVal + b;
    return {
      id: makeId1('expresiones'),
      course: '1eso',
      topicId: 'expresiones_algebraicas',
      topicLabel: 'Expresiones algebraicas',
      prompt: `Calcula el valor numérico de la expresión para x = ${xVal}:`,
      expressionHtml: exprHtml,
      expressionText: `${exprText}  (para x = ${xVal})`,
      answerType: 'number',
      answerValue: res,
      answerDisplay: `${res}`,
      inputLabel: 'Valor =',
      steps: [
        `Sustituimos la x por ${xVal}: ${c}·(${xVal})² + (${a})·(${xVal}) + (${b}).`,
        `Calculamos la potencia primero: (${xVal})² = ${xVal * xVal}.`,
        `Multiplicamos: ${c}·${xVal * xVal} = ${c * xVal * xVal}, y ${a}·(${xVal}) = ${a * xVal}.`,
        `Sumamos todos los términos: ${c * xVal * xVal} + (${a * xVal}) + (${b}) = ${res}.`,
      ],
    };
  }

  const exprText = formatLinear(a, b, 'x');
  const res = a * xVal + b;
  return {
    id: makeId1('expresiones'),
    course: '1eso',
    topicId: 'expresiones_algebraicas',
    topicLabel: 'Expresiones algebraicas',
    prompt: `Calcula el valor numérico de la expresión para x = ${xVal}:`,
    expressionHtml: exprText,
    expressionText: `${exprText}  (para x = ${xVal})`,
    answerType: 'number',
    answerValue: res,
    answerDisplay: `${res}`,
    inputLabel: 'Valor =',
    steps: [
      `Sustituimos x por ${xVal}: ${a} · (${xVal}) + (${b}).`,
      `Multiplicamos primero: ${a} · (${xVal}) = ${a * xVal}.`,
      `Sumamos o restamos el término independiente: ${a * xVal} + (${b}) = ${res}.`,
    ],
  };
}

// 2. Monomios (1º ESO)
function genMonomios1ESO(difficulty) {
  const mode =
    difficulty === 'basico'
      ? pick(['partes', 'suma'])
      : pick(['suma', 'producto']);

  if (mode === 'partes') {
    const c = randNonZero(-9, 9);
    const deg = randInt(1, 4);
    const exprHtml = formatPoly({ [deg]: c }, 'x', true);
    const exprText = formatPoly({ [deg]: c }, 'x', false);
    return {
      id: makeId1('monomios'),
      course: '1eso',
      topicId: 'monomios',
      topicLabel: 'Monomios',
      prompt: 'Indica el coeficiente y el grado del siguiente monomio:',
      expressionHtml: exprHtml,
      expressionText: exprText,
      answerType: 'multi_number',
      fields: [
        { label: 'Coeficiente =', expected: c },
        { label: 'Grado =', expected: deg },
      ],
      answerDisplay: `Coeficiente: ${c}, Grado: ${deg}`,
      steps: [
        `El coeficiente es el número que multiplica a la parte literal (con su signo): ${c}.`,
        `El grado es el exponente de la variable x: ${deg}.`,
      ],
    };
  }

  if (mode === 'suma') {
    const deg = difficulty === 'basico' ? 1 : randInt(1, 2);
    const a = randNonZero(-7, 8);
    const b = randNonZero(-7, 8);
    const c = difficulty === 'avanzado' ? randNonZero(-6, 6) : 0;
    const sum = a + b + c;

    const varHtml = deg === 1 ? 'x' : 'x<sup>2</sup>';
    const varText = deg === 1 ? 'x' : 'x²';
    const t1 = `${a === 1 ? '' : a === -1 ? '-' : a}${varHtml}`;
    const t2 = `${b >= 0 ? '+ ' : '- '}${Math.abs(b) === 1 ? '' : Math.abs(b)}${varHtml}`;
    const t3 =
      c === 0
        ? ''
        : ` ${c >= 0 ? '+ ' : '- '}${Math.abs(c) === 1 ? '' : Math.abs(c)}${varHtml}`;

    const resText = formatPoly({ [deg]: sum }, 'x', false);
    const resHtml = formatPoly({ [deg]: sum }, 'x', true);

    return {
      id: makeId1('monomios'),
      course: '1eso',
      topicId: 'monomios',
      topicLabel: 'Monomios',
      prompt: 'Reduce los siguientes monomios semejantes:',
      expressionHtml: `${t1} ${t2}${t3}`,
      expressionText: `${t1} ${t2}${t3}`.replace(/<sup>2<\/sup>/g, '²'),
      answerType: 'expression',
      expectedExpr: sum === 0 ? '0' : `${sum}*x^${deg}`,
      answerDisplay: resText,
      requireNoParens: true,
      steps: [
        `Todos los monomios tienen la misma parte literal (${varText}), por lo que son semejantes.`,
        `Sumamos sus coeficientes: ${a} + (${b})${c !== 0 ? ` + (${c})` : ''} = ${sum}.`,
        `Mantenemos la misma parte literal: ${resHtml.replace(/<sup>2<\/sup>/g, '²')}.`,
      ],
    };
  }

  // Producto de monomios
  const a = randNonZero(-6, 6);
  const b = randNonZero(-6, 6);
  const d1 = randInt(1, 2);
  const d2 = randInt(1, 2);
  const prodCoeff = a * b;
  const prodDeg = d1 + d2;

  const m1 = formatPoly({ [d1]: a }, 'x', true);
  const m2 = formatPoly({ [d2]: b }, 'x', true);
  const resText = formatPoly({ [prodDeg]: prodCoeff }, 'x', false);

  return {
    id: makeId1('monomios'),
    course: '1eso',
    topicId: 'monomios',
    topicLabel: 'Monomios',
    prompt: 'Multiplica los siguientes monomios:',
    expressionHtml: `(${m1}) · (${m2})`,
    expressionText: `(${formatPoly({ [d1]: a }, 'x', false)}) * (${formatPoly({ [d2]: b }, 'x', false)})`,
    answerType: 'expression',
    expectedExpr: `${prodCoeff}*x^${prodDeg}`,
    answerDisplay: resText,
    requireNoParens: true,
    steps: [
      `Multiplicamos los coeficientes: (${a}) · (${b}) = ${prodCoeff}.`,
      `Multiplicamos las partes literales sumando los exponentes de x: x^${d1} · x^${d2} = x^${prodDeg}.`,
      `Resultado final: ${resText}.`,
    ],
  };
}

// 3. Polinomios (1º ESO)
function genPolinomios1ESO(difficulty) {
  if (difficulty === 'basico') {
    // Suma de binomios de grado 1
    const a1 = randNonZero(-5, 6);
    const a0 = randNonZero(-8, 8);
    const b1 = randNonZero(-5, 6);
    const b0 = randNonZero(-8, 8);
    const res = { 1: a1 + b1, 0: a0 + b0 };
    const p1 = formatLinear(a1, a0, 'x');
    const p2 = formatLinear(b1, b0, 'x');
    const resText = formatPoly(res, 'x', false);
    return {
      id: makeId1('polinomios'),
      course: '1eso',
      topicId: 'polinomios',
      topicLabel: 'Polinomios',
      prompt: 'Suma los siguientes polinomios:',
      expressionHtml: `(${p1}) + (${p2})`,
      expressionText: `(${p1}) + (${p2})`,
      answerType: 'expression',
      expectedExpr: `${res[1]}*x + (${res[0]})`,
      answerDisplay: resText,
      requireNoParens: true,
      steps: [
        `Agrupamos los términos con x: (${a1} + ${b1})x = ${res[1]}x.`,
        `Agrupamos los términos independientes: (${a0} + ${b0}) = ${res[0]}.`,
        `Resultado: ${resText}.`,
      ],
    };
  }

  const isSub = difficulty === 'avanzado' || Math.random() < 0.5;
  const maxDeg = difficulty === 'avanzado' ? 3 : 2;
  const p1 = {};
  const p2 = {};
  const res = {};
  const sign = isSub ? -1 : 1;

  for (let d = maxDeg; d >= 0; d--) {
    p1[d] = randNonZero(-5, 5);
    p2[d] = randNonZero(-5, 5);
    res[d] = p1[d] + sign * p2[d];
  }

  const opSymbol = isSub ? '-' : '+';
  const p1Html = formatPoly(p1, 'x', true);
  const p2Html = formatPoly(p2, 'x', true);
  const p1Text = formatPoly(p1, 'x', false);
  const p2Text = formatPoly(p2, 'x', false);
  const resText = formatPoly(res, 'x', false);

  const expectedParts = [];
  for (let d = maxDeg; d >= 0; d--) {
    expectedParts.push(d === 0 ? `(${res[d]})` : `(${res[d]})*x^${d}`);
  }

  const steps = isSub
    ? [
        `Cambiamos el signo a todos los términos del segundo polinomio.`,
        `Restamos los coeficientes de cada grado desde x^${maxDeg} hasta el término independiente.`,
        `Resultado ordenado: ${resText}.`,
      ]
    : [
        `Agrupamos los términos semejantes de cada grado desde x^${maxDeg} hasta el término independiente.`,
        `Resultado ordenado: ${resText}.`,
      ];

  return {
    id: makeId1('polinomios'),
    course: '1eso',
    topicId: 'polinomios',
    topicLabel: 'Polinomios',
    prompt: `${isSub ? 'Resta' : 'Suma'} los siguientes polinomios:`,
    expressionHtml: `(${p1Html}) ${opSymbol} (${p2Html})`,
    expressionText: `(${p1Text}) ${opSymbol} (${p2Text})`,
    answerType: 'expression',
    expectedExpr: expectedParts.join(' + '),
    answerDisplay: resText,
    requireNoParens: true,
    steps,
  };
}

// 4. Ecuaciones (concepto y comprobación 1º ESO)
function genEcuacionesConcepto1ESO() {
  const sol = randNonZero(-5, 6);
  const a = randInt(2, 5);
  const b = randInt(-8, 8);
  const isTrue = Math.random() < 0.55;
  const testVal = isTrue ? sol : sol + pick([-2, -1, 1, 2]);
  const rhs = a * sol + b;

  const lhsText = formatLinear(a, b, 'x');
  const evalLhs = a * testVal + b;

  return {
    id: makeId1('ecuaciones'),
    course: '1eso',
    topicId: 'ecuaciones',
    topicLabel: 'Ecuaciones',
    prompt: `¿Es x = ${testVal} solución de la siguiente ecuación?`,
    expressionHtml: `${lhsText} = ${rhs}`,
    expressionText: `${lhsText} = ${rhs}  (comprobar x = ${testVal})`,
    answerType: 'choice',
    options: ['Sí, es solución', 'No, no es solución'],
    correctIndex: isTrue ? 0 : 1,
    answerDisplay: isTrue ? 'Sí, es solución' : 'No, no es solución',
    steps: [
      `Sustituimos x = ${testVal} en el primer miembro (${lhsText}):`,
      `${a} · (${testVal}) + (${b}) = ${a * testVal} + (${b}) = ${evalLhs}.`,
      `Comparamos con el segundo miembro (${rhs}): ${evalLhs} ${isTrue ? '=' : '≠'} ${rhs}.`,
      isTrue
        ? `Como ambos miembros son iguales, x = ${testVal} SÍ es solución.`
        : `Como no son iguales, x = ${testVal} NO es solución.`,
    ],
  };
}

// 5. Ecuaciones equivalentes (1º ESO)
function genEcuacionesEquivalentes1ESO() {
  const sol = randInt(1, 7);
  const a = randInt(2, 4);
  const b = randInt(1, 6);
  const c = a * sol + b;

  const baseEq = `${a}x + ${b} = ${c}`;
  const k = randInt(2, 4);

  // Una transformación válida (sumar/restar k o multiplicar por k)
  const useMult = Math.random() < 0.5;
  const correctEq = useMult
    ? `${a * k}x + ${b * k} = ${c * k}`
    : `${a}x + ${b + k} = ${c + k}`;
  const ruleText = useMult
    ? `Multiplicamos los dos miembros de la ecuación por ${k}`
    : `Sumamos ${k} a los dos miembros de la ecuación`;

  const wrong1 = `${a * k}x + ${b} = ${c * k}`;
  const wrong2 = `${a}x + ${b + k} = ${c - k}`;
  const wrong3 = `${a + k}x + ${b} = ${c + k}`;

  const options = [correctEq, wrong1, wrong2, wrong3].sort(() => Math.random() - 0.5);
  const correctIndex = options.indexOf(correctEq);

  return {
    id: makeId1('eq_equiv'),
    course: '1eso',
    topicId: 'ecuaciones_equivalentes',
    topicLabel: 'Ecuaciones equivalentes',
    prompt: `¿Cuál de las siguientes ecuaciones es equivalente a:`,
    expressionHtml: baseEq,
    expressionText: baseEq,
    answerType: 'choice',
    options,
    correctIndex,
    answerDisplay: correctEq,
    steps: [
      `Dos ecuaciones son equivalentes si tienen la misma solución (aquí x = ${sol}).`,
      `${ruleText}: así mantenemos la igualdad.`,
      `Por tanto, ${correctEq} es equivalente a ${baseEq} (ambas dan x = ${sol}).`,
    ],
  };
}

// 6. Resolución de ecuaciones (1º ESO)
function genResolucionEcuaciones1ESO(difficulty) {
  const sol = difficulty === 'basico' ? randInt(1, 9) : randNonZero(-7, 9);

  if (difficulty === 'basico') {
    const a = randInt(2, 6);
    const b = randNonZero(-9, 9);
    const c = a * sol + b;
    const lhs = formatLinear(a, b, 'x');
    return {
      id: makeId1('res_ec'),
      course: '1eso',
      topicId: 'resolucion_ecuaciones',
      topicLabel: 'Resolución de ecuaciones',
      prompt: 'Resuelve la siguiente ecuación de primer grado:',
      expressionHtml: `${lhs} = ${c}`,
      expressionText: `${lhs} = ${c}`,
      answerType: 'number',
      answerValue: sol,
      answerDisplay: `x = ${sol}`,
      inputLabel: 'x =',
      steps: [
        `Pasamos el término independiente (${b}) al segundo miembro cambiando su signo: ${a}x = ${c} ${b >= 0 ? `- ${b}` : `+ ${Math.abs(b)}`}.`,
        `Operamos el segundo miembro: ${a}x = ${c - b}.`,
        `Dividimos ambos miembros entre ${a}: x = ${c - b} / ${a} = ${sol}.`,
      ],
    };
  }

  if (difficulty === 'medio') {
    // ax + b = cx + d
    const a = randInt(3, 8);
    const c = randInt(1, a - 1);
    const b = randNonZero(-8, 8);
    const d = (a - c) * sol + b;
    const lhs = formatLinear(a, b, 'x');
    const rhs = formatLinear(c, d, 'x');
    return {
      id: makeId1('res_ec'),
      course: '1eso',
      topicId: 'resolucion_ecuaciones',
      topicLabel: 'Resolución de ecuaciones',
      prompt: 'Resuelve la siguiente ecuación:',
      expressionHtml: `${lhs} = ${rhs}`,
      expressionText: `${lhs} = ${rhs}`,
      answerType: 'number',
      answerValue: sol,
      answerDisplay: `x = ${sol}`,
      inputLabel: 'x =',
      steps: [
        `Agrupamos los términos con x en el primer miembro y los números en el segundo:`,
        `${a}x - ${c}x = ${d} ${b >= 0 ? `- ${b}` : `+ ${Math.abs(b)}`}.`,
        `Reducimos términos semejantes: ${a - c}x = ${d - b}.`,
        `Despejamos x dividiendo entre ${a - c}: x = ${d - b} / ${a - c} = ${sol}.`,
      ],
    };
  }

  // Avanzado: dos paréntesis con resta: a(x + b) - c(x + d) = rhs
  const a = randInt(3, 6);
  const c = randInt(1, a - 1);
  const b = randNonZero(-5, 5);
  const d = randNonZero(-5, 5);
  const rhs = a * (sol + b) - c * (sol + d);
  const inner1 = formatLinear(1, b, 'x');
  const inner2 = formatLinear(1, d, 'x');

  return {
    id: makeId1('res_ec'),
    course: '1eso',
    topicId: 'resolucion_ecuaciones',
    topicLabel: 'Resolución de ecuaciones',
    prompt: 'Resuelve la ecuación con dos paréntesis:',
    expressionHtml: `${a}(${inner1}) - ${c}(${inner2}) = ${rhs}`,
    expressionText: `${a}(${inner1}) - ${c}(${inner2}) = ${rhs}`,
    answerType: 'number',
    answerValue: sol,
    answerDisplay: `x = ${sol}`,
    inputLabel: 'x =',
    steps: [
      `Quitamos el primer paréntesis: ${a}x ${a * b >= 0 ? `+ ${a * b}` : `- ${Math.abs(a * b)}`}.`,
      `Quitamos el segundo paréntesis (cuidado con el signo menos): -${c}x ${-c * d >= 0 ? `+ ${-c * d}` : `- ${Math.abs(c * d)}`}.`,
      `Agrupamos: ${a - c}x ${a * b - c * d >= 0 ? `+ ${a * b - c * d}` : `- ${Math.abs(a * b - c * d)}`} = ${rhs}.`,
      `Pasamos el término independiente al otro lado: ${a - c}x = ${rhs - (a * b - c * d)}.`,
      `Dividimos entre ${a - c}: x = ${sol}.`,
    ],
  };
}

// 7. Problemas (1º ESO)
export function genProblemas1ESO(difficulty = 'medio') {
  const type = pick(['numeros', 'edades', 'perimetro', 'compras']);

  if (type === 'numeros') {
    const x = randInt(4, 20);
    const k = randInt(2, 4);
    const extra = difficulty === 'basico' ? 0 : randInt(2, 9);
    const total = x + k * x + extra;
    const text =
      extra === 0
        ? `La suma de un número y su ${k === 2 ? 'doble' : k === 3 ? 'triple' : 'cuádruple'} es ${total}. ¿Cuál es ese número?`
        : `Si a un número le sumamos su ${k === 2 ? 'doble' : k === 3 ? 'triple' : 'cuádruple'} y además ${extra}, obtenemos ${total}. ¿Qué número es?`;

    const eq = extra === 0 ? `x + ${k}x = ${total}` : `x + ${k}x + ${extra} = ${total}`;
    return {
      id: makeId1('prob'),
      course: '1eso',
      topicId: 'problemas',
      topicLabel: 'Problemas de ecuaciones',
      prompt: 'Plantea una ecuación y resuelve el problema:',
      expressionHtml: text,
      expressionText: text,
      answerType: 'number',
      answerValue: x,
      answerDisplay: `x = ${x}`,
      inputLabel: 'Número =',
      hint: `Llama x al número desconocido y traduce el enunciado: ${eq.replace(`= ${total}`, '= ...')}`,
      steps: [
        '1. Identificamos la incógnita: sea x el número buscado.',
        `2. Planteamos la ecuación: ${eq}.`,
        `3. Reducimos términos: ${1 + k}x = ${total - extra}.`,
        `4. Despejamos x: x = ${total - extra} / ${1 + k} = ${x}.`,
        `5. Comprobamos: ${x} + ${k}·${x}${extra ? ` + ${extra}` : ''} = ${total}. El número es ${x}.`,
      ],
    };
  }

  if (type === 'edades') {
    const luis = randInt(7, 16);
    const diff = randInt(3, 10);
    const ana = luis + diff;
    const suma = luis + ana;
    const text = `Ana tiene ${diff} años más que Luis. Si entre los dos suman ${suma} años, ¿cuántos años tiene Luis?`;
    return {
      id: makeId1('prob'),
      course: '1eso',
      topicId: 'problemas',
      topicLabel: 'Problemas de ecuaciones',
      prompt: 'Plantea una ecuación y resuelve el problema:',
      expressionHtml: text,
      expressionText: text,
      answerType: 'number',
      answerValue: luis,
      answerDisplay: `Luis tiene ${luis} años`,
      inputLabel: 'Edad de Luis =',
      hint: `Llama x a la edad de Luis. Entonces Ana tiene x + ${diff} años.`,
      steps: [
        `1. Sea x la edad de Luis. La edad de Ana será x + ${diff}.`,
        `2. Planteamos la suma: x + (x + ${diff}) = ${suma}.`,
        `3. Simplificamos: 2x + ${diff} = ${suma}  =>  2x = ${suma - diff}.`,
        `4. Resolvemos: x = ${suma - diff} / 2 = ${luis}.`,
        `5. Luis tiene ${luis} años (y Ana ${ana} años).`,
      ],
    };
  }

  if (type === 'perimetro') {
    const altura = randInt(4, 14);
    const diff = randInt(2, 8);
    const base = altura + diff;
    const perimetro = 2 * (base + altura);
    const text = `El perímetro de un rectángulo es ${perimetro} cm. Sabiendo que la base mide ${diff} cm más que la altura, ¿cuánto mide la altura?`;
    return {
      id: makeId1('prob'),
      course: '1eso',
      topicId: 'problemas',
      topicLabel: 'Problemas de ecuaciones',
      prompt: 'Plantea una ecuación y resuelve el problema:',
      expressionHtml: text,
      expressionText: text,
      answerType: 'number',
      answerValue: altura,
      answerDisplay: `Altura = ${altura} cm`,
      inputLabel: 'Altura (cm) =',
      hint: `El perímetro es 2·base + 2·altura. Si altura = x, base = x + ${diff}.`,
      steps: [
        `1. Llamamos x a la altura. La base mide x + ${diff}.`,
        `2. El perímetro es 2·x + 2·(x + ${diff}) = ${perimetro}.`,
        `3. Quitamos paréntesis: 2x + 2x + ${2 * diff} = ${perimetro}  =>  4x = ${perimetro - 2 * diff}.`,
        `4. Despejamos: x = ${perimetro - 2 * diff} / 4 = ${altura} cm.`,
      ],
    };
  }

  // Compras
  const boli = randInt(1, 3);
  const cuaderno = boli + randInt(2, 4);
  const nCuad = randInt(2, 4);
  const total = nCuad * cuaderno + boli;
  const diff = cuaderno - boli;
  const text = `Marta ha comprado ${nCuad} cuadernos y 1 bolígrafo por ${total} €. Cada cuaderno cuesta ${diff} € más que el bolígrafo. ¿Cuánto cuesta el bolígrafo?`;
  return {
    id: makeId1('prob'),
    course: '1eso',
    topicId: 'problemas',
    topicLabel: 'Problemas de ecuaciones',
    prompt: 'Plantea una ecuación y resuelve el problema:',
    expressionHtml: text,
    expressionText: text,
    answerType: 'number',
    answerValue: boli,
    answerDisplay: `Bolígrafo = ${boli} €`,
    inputLabel: 'Precio (€) =',
    hint: `Llama x al precio del bolígrafo. Cada cuaderno cuesta x + ${diff}.`,
    steps: [
      `1. Sea x el precio del bolígrafo. Un cuaderno cuesta x + ${diff}.`,
      `2. Ecuación del gasto total: ${nCuad}(x + ${diff}) + x = ${total}.`,
      `3. Operamos: ${nCuad}x + ${nCuad * diff} + x = ${total}  =>  ${nCuad + 1}x = ${total - nCuad * diff}.`,
      `4. Resolvemos: x = ${total - nCuad * diff} / ${nCuad + 1} = ${boli} €. El bolígrafo cuesta ${boli} €.`,
    ],
  };
}

export function generate1ESO(topicId, difficulty = 'medio') {
  switch (topicId) {
    case 'expresiones_algebraicas':
      return genExpresionesAlgebraicas(difficulty);
    case 'monomios':
      return genMonomios1ESO(difficulty);
    case 'polinomios':
      return genPolinomios1ESO(difficulty);
    case 'ecuaciones':
      return genEcuacionesConcepto1ESO(difficulty);
    case 'ecuaciones_equivalentes':
      return genEcuacionesEquivalentes1ESO(difficulty);
    case 'resolucion_ecuaciones':
      return genResolucionEcuaciones1ESO(difficulty);
    case 'problemas':
      return genProblemas1ESO(difficulty);
    default:
      return genResolucionEcuaciones1ESO(difficulty);
  }
}

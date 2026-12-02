import {
  randInt,
  randNonZero,
  pick,
  lcm,
  formatPoly,
  formatLinear,
} from './math-utils.js';

export const TOPICS_2ESO = [
  { id: 'monomios', label: 'Monomios' },
  { id: 'polinomios', label: 'Polinomios' },
  { id: 'productos_notables', label: 'Productos notables (a+b)²' },
  { id: 'ecuaciones', label: 'Ecuaciones' },
  { id: 'ecuaciones_primer_grado', label: 'Ecuaciones de primer grado' },
  { id: 'ecuaciones_segundo_grado', label: 'Ecuaciones de segundo grado' },
  { id: 'sistemas_lineales', label: 'Sistemas de ecuaciones lineales' },
  { id: 'resolucion_algebraica_sistemas', label: 'Resolución algebraica de sistemas' },
  { id: 'resolucion_grafica_sistemas', label: 'Resolución gráfica de sistemas' },
];

function makeId2(topic) {
  return `2eso_${topic}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// 1. Monomios (2º ESO)
function genMonomios2ESO(difficulty) {
  const mode =
    difficulty === 'basico'
      ? pick(['producto', 'potencia'])
      : pick(['producto', 'cociente', 'potencia']);

  if (mode === 'producto') {
    const a = randNonZero(-6, 6);
    const b = randNonZero(-6, 6);
    const d1 = randInt(1, 3);
    const d2 = randInt(1, 3);
    const resC = a * b;
    const resD = d1 + d2;
    const resText = formatPoly({ [resD]: resC }, 'x', false);
    return {
      id: makeId2('monomios'),
      course: '2eso',
      topicId: 'monomios',
      topicLabel: 'Monomios',
      prompt: 'Calcula el producto de los siguientes monomios:',
      expressionHtml: `(${formatPoly({ [d1]: a }, 'x', true)}) · (${formatPoly({ [d2]: b }, 'x', true)})`,
      expressionText: `(${formatPoly({ [d1]: a }, 'x', false)}) * (${formatPoly({ [d2]: b }, 'x', false)})`,
      answerType: 'expression',
      expectedExpr: `${resC}*x^${resD}`,
      answerDisplay: resText,
      requireNoParens: true,
      steps: [
        `Multiplicamos los coeficientes: (${a}) · (${b}) = ${resC}.`,
        `Sumamos los exponentes de la parte literal: ${d1} + ${d2} = ${resD}.`,
        `Resultado: ${resText}.`,
      ],
    };
  }

  if (mode === 'cociente') {
    const q = randNonZero(-5, 6);
    const b = randNonZero(-5, 5);
    const a = q * b;
    const d2 = randInt(1, 3);
    const d1 = d2 + randInt(1, 3);
    const resD = d1 - d2;
    const resText = formatPoly({ [resD]: q }, 'x', false);
    return {
      id: makeId2('monomios'),
      course: '2eso',
      topicId: 'monomios',
      topicLabel: 'Monomios',
      prompt: 'Calcula el cociente de los siguientes monomios:',
      expressionHtml: `(${formatPoly({ [d1]: a }, 'x', true)}) : (${formatPoly({ [d2]: b }, 'x', true)})`,
      expressionText: `(${formatPoly({ [d1]: a }, 'x', false)}) : (${formatPoly({ [d2]: b }, 'x', false)})`,
      answerType: 'expression',
      expectedExpr: `${q}*x^${resD}`,
      answerDisplay: resText,
      requireNoParens: true,
      steps: [
        `Dividimos los coeficientes: (${a}) : (${b}) = ${q}.`,
        `Restamos los exponentes de x: ${d1} - ${d2} = ${resD}.`,
        `Resultado: ${resText}.`,
      ],
    };
  }

  // Potencia de monomio
  const a = randNonZero(-4, 4);
  const d = randInt(1, 3);
  const exp = difficulty === 'basico' ? 2 : randInt(2, 3);
  const resC = Math.pow(a, exp);
  const resD = d * exp;
  const resText = formatPoly({ [resD]: resC }, 'x', false);
  return {
    id: makeId2('monomios'),
    course: '2eso',
    topicId: 'monomios',
    topicLabel: 'Monomios',
    prompt: 'Calcula la potencia del monomio:',
    expressionHtml: `(${formatPoly({ [d]: a }, 'x', true)})<sup>${exp}</sup>`,
    expressionText: `(${formatPoly({ [d]: a }, 'x', false)})^${exp}`,
    answerType: 'expression',
    expectedExpr: `${resC}*x^${resD}`,
    answerDisplay: resText,
    requireNoParens: true,
    steps: [
      `Elevamos el coeficiente a ${exp}: (${a})^${exp} = ${resC}.`,
      `Multiplicamos el exponente de x por ${exp}: ${d} · ${exp} = ${resD}.`,
      `Resultado: ${resText}.`,
    ],
  };
}

// 2. Polinomios (2º ESO)
function genPolinomios2ESO(difficulty) {
  if (difficulty === 'basico') {
    // Monomio por polinomio: ax * (bx^2 + cx + d)
    const a = randNonZero(-4, 4);
    const b2 = randNonZero(-3, 4);
    const b1 = randNonZero(-5, 5);
    const b0 = randNonZero(-6, 6);
    const res = { 3: a * b2, 2: a * b1, 1: a * b0 };
    const pHtml = formatPoly({ 2: b2, 1: b1, 0: b0 }, 'x', true);
    const pText = formatPoly({ 2: b2, 1: b1, 0: b0 }, 'x', false);
    const resText = formatPoly(res, 'x', false);

    return {
      id: makeId2('polinomios'),
      course: '2eso',
      topicId: 'polinomios',
      topicLabel: 'Polinomios',
      prompt: 'Multiplica y simplifica el resultado:',
      expressionHtml: `${formatPoly({ 1: a }, 'x', true)} · (${pHtml})`,
      expressionText: `${formatPoly({ 1: a }, 'x', false)} * (${pText})`,
      answerType: 'expression',
      expectedExpr: `${res[3]}*x^3 + (${res[2]})*x^2 + (${res[1]})*x`,
      answerDisplay: resText,
      requireNoParens: true,
      steps: [
        `Aplicamos la propiedad distributiva multiplicando ${a}x por cada término del paréntesis:`,
        `${a}x · (${b2}x²) = ${res[3]}x³`,
        `${a}x · (${b1}x) = ${res[2]}x²`,
        `${a}x · (${b0}) = ${res[1]}x`,
        `Resultado: ${resText}.`,
      ],
    };
  }

  // Producto de dos binomios: (ax + b)(cx + d)
  const a = difficulty === 'medio' ? 1 : randNonZero(-3, 4);
  const c = difficulty === 'medio' ? 1 : randNonZero(-3, 4);
  const b = randNonZero(-6, 6);
  const d = randNonZero(-6, 6);

  const res = {
    2: a * c,
    1: a * d + b * c,
    0: b * d,
  };

  const p1 = formatLinear(a, b, 'x');
  const p2 = formatLinear(c, d, 'x');
  const resText = formatPoly(res, 'x', false);

  return {
    id: makeId2('polinomios'),
    course: '2eso',
    topicId: 'polinomios',
    topicLabel: 'Polinomios',
    prompt: 'Desarrolla y reduce el producto de polinomios:',
    expressionHtml: `(${p1}) · (${p2})`,
    expressionText: `(${p1}) * (${p2})`,
    answerType: 'expression',
    expectedExpr: `${res[2]}*x^2 + (${res[1]})*x + (${res[0]})`,
    answerDisplay: resText,
    requireNoParens: true,
    steps: [
      `Multiplicamos cada término del primer paréntesis por cada término del segundo:`,
      `(${a}x)·(${c}x) + (${a}x)·(${d}) + (${b})·(${c}x) + (${b})·(${d})`,
      `= ${a * c}x² + (${a * d})x + (${b * c})x + (${b * d})`,
      `Agrupamos los términos semejantes en x: ${resText}.`,
    ],
  };
}

// 3. Productos notables (a+b)²
function genProductosNotables(difficulty) {
  const type = pick(['suma', 'diferencia', 'suma_por_dif']);
  const aCoeff = difficulty === 'basico' ? 1 : randInt(2, 4);
  const bVal = randInt(1, 7);
  const aStr = aCoeff === 1 ? 'x' : `${aCoeff}x`;

  if (difficulty === 'avanzado') {
    // Operación combinada: (ax + b)² - cx - d  o  (x + a)² + (x - b)²
    if (Math.random() < 0.5) {
      const a = randInt(1, 3);
      const b = randInt(1, 5);
      const c = randNonZero(-5, 5);
      const d = randNonZero(-6, 6);
      const c2 = a * a;
      const c1 = 2 * a * b + c;
      const c0 = b * b + d;
      const aLabel = a === 1 ? 'x' : `${a}x`;
      const extra = formatLinear(c, d, 'x');
      const extraSign = c >= 0 ? `+ ${extra}` : `- ${formatLinear(-c, -d, 'x')}`;
      const resText = formatPoly({ 2: c2, 1: c1, 0: c0 }, 'x', false);
      return {
        id: makeId2('notables'),
        course: '2eso',
        topicId: 'productos_notables',
        topicLabel: 'Productos notables (a+b)²',
        prompt: 'Desarrolla la identidad notable y reduce los términos semejantes:',
        expressionHtml: `(${aLabel} + ${b})<sup>2</sup> ${extraSign}`,
        expressionText: `(${aLabel} + ${b})^2 ${extraSign}`,
        answerType: 'expression',
        expectedExpr: `${c2}*x^2 + (${c1})*x + (${c0})`,
        answerDisplay: resText,
        requireNoParens: true,
        steps: [
          `1. Desarrollamos el cuadrado: (${aLabel} + ${b})² = ${c2 === 1 ? '' : c2}x² + ${2 * a * b}x + ${b * b}.`,
          `2. Añadimos el resto de términos (${extraSign}) y agrupamos términos semejantes:`,
          `Resultado: ${resText}.`,
        ],
      };
    } else {
      const a = randInt(1, 5);
      const b = randInt(1, 5);
      const c2 = 2;
      const c1 = 2 * a - 2 * b;
      const c0 = a * a + b * b;
      const resText = formatPoly({ 2: c2, 1: c1, 0: c0 }, 'x', false);
      return {
        id: makeId2('notables'),
        course: '2eso',
        topicId: 'productos_notables',
        topicLabel: 'Productos notables (a+b)²',
        prompt: 'Desarrolla ambas identidades notables y reduce:',
        expressionHtml: `(x + ${a})<sup>2</sup> + (x - ${b})<sup>2</sup>`,
        expressionText: `(x + ${a})^2 + (x - ${b})^2`,
        answerType: 'expression',
        expectedExpr: `${c2}*x^2 + (${c1})*x + (${c0})`,
        answerDisplay: resText,
        requireNoParens: true,
        steps: [
          `1. (x + ${a})² = x² + ${2 * a}x + ${a * a}.`,
          `2. (x - ${b})² = x² - ${2 * b}x + ${b * b}.`,
          `3. Sumamos ambos desarrollos: ${resText}.`,
        ],
      };
    }
  }

  if (type === 'suma') {
    const c2 = aCoeff * aCoeff;
    const c1 = 2 * aCoeff * bVal;
    const c0 = bVal * bVal;
    const resText = formatPoly({ 2: c2, 1: c1, 0: c0 }, 'x', false);
    return {
      id: makeId2('notables'),
      course: '2eso',
      topicId: 'productos_notables',
      topicLabel: 'Productos notables (a+b)²',
      prompt: 'Desarrolla aplicando la identidad notable:',
      expressionHtml: `(${aStr} + ${bVal})<sup>2</sup>`,
      expressionText: `(${aStr} + ${bVal})^2`,
      answerType: 'expression',
      expectedExpr: `${c2}*x^2 + ${c1}*x + ${c0}`,
      answerDisplay: resText,
      requireNoParens: true,
      steps: [
        'Aplicamos la fórmula del cuadrado de una suma: (a + b)² = a² + 2·a·b + b².',
        `Aquí a = ${aStr} y b = ${bVal}.`,
        `a² = (${aStr})² = ${c2 === 1 ? '' : c2}x²`,
        `2·a·b = 2 · ${aStr} · ${bVal} = ${c1}x`,
        `b² = ${bVal}² = ${c0}`,
        `Resultado: ${resText}.`,
      ],
    };
  }

  if (type === 'diferencia') {
    const c2 = aCoeff * aCoeff;
    const c1 = -2 * aCoeff * bVal;
    const c0 = bVal * bVal;
    const resText = formatPoly({ 2: c2, 1: c1, 0: c0 }, 'x', false);
    return {
      id: makeId2('notables'),
      course: '2eso',
      topicId: 'productos_notables',
      topicLabel: 'Productos notables (a+b)²',
      prompt: 'Desarrolla aplicando la identidad notable:',
      expressionHtml: `(${aStr} - ${bVal})<sup>2</sup>`,
      expressionText: `(${aStr} - ${bVal})^2`,
      answerType: 'expression',
      expectedExpr: `${c2}*x^2 + (${c1})*x + ${c0}`,
      answerDisplay: resText,
      requireNoParens: true,
      steps: [
        'Aplicamos la fórmula del cuadrado de una diferencia: (a - b)² = a² - 2·a·b + b².',
        `Aquí a = ${aStr} y b = ${bVal}.`,
        `a² = (${aStr})² = ${c2 === 1 ? '' : c2}x²`,
        `-2·a·b = -2 · ${aStr} · ${bVal} = ${c1}x`,
        `b² = ${bVal}² = ${c0}`,
        `Resultado: ${resText}.`,
      ],
    };
  }

  // Suma por diferencia: (ax + b)(ax - b)
  const c2 = aCoeff * aCoeff;
  const c0 = -bVal * bVal;
  const resText = formatPoly({ 2: c2, 0: c0 }, 'x', false);
  return {
    id: makeId2('notables'),
    course: '2eso',
    topicId: 'productos_notables',
    topicLabel: 'Productos notables (a+b)²',
    prompt: 'Desarrolla aplicando suma por diferencia:',
    expressionHtml: `(${aStr} + ${bVal})(${aStr} - ${bVal})`,
    expressionText: `(${aStr} + ${bVal})(${aStr} - ${bVal})`,
    answerType: 'expression',
    expectedExpr: `${c2}*x^2 + (${c0})`,
    answerDisplay: resText,
    requireNoParens: true,
    steps: [
      'Aplicamos la identidad notable: (a + b)(a - b) = a² - b².',
      `Aquí a = ${aStr} y b = ${bVal}.`,
      `a² - b² = (${aStr})² - ${bVal}² = ${resText}.`,
    ],
  };
}

// 4. Ecuaciones (2º ESO: grado y comprobación)
function genEcuaciones2ESO() {
  const r1 = randNonZero(-4, 5);
  const isTrue = Math.random() < 0.55;
  const testVal = isTrue ? r1 : r1 + pick([-2, -1, 1, 2]);
  // x^2 + bx + c = 0 con raíz r1 y otra raíz r2
  const r2 = randNonZero(-4, 4);
  const b = -(r1 + r2);
  const c = r1 * r2;
  const lhsHtml = formatPoly({ 2: 1, 1: b, 0: c }, 'x', true);
  const lhsText = formatPoly({ 2: 1, 1: b, 0: c }, 'x', false);
  const evalVal = testVal * testVal + b * testVal + c;

  return {
    id: makeId2('ecuaciones'),
    course: '2eso',
    topicId: 'ecuaciones',
    topicLabel: 'Ecuaciones',
    prompt: `Comprueba si x = ${testVal} es solución de la ecuación:`,
    expressionHtml: `${lhsHtml} = 0`,
    expressionText: `${lhsText} = 0  (comprobar x = ${testVal})`,
    answerType: 'choice',
    options: ['Sí, es solución', 'No, no es solución'],
    correctIndex: isTrue ? 0 : 1,
    answerDisplay: isTrue ? 'Sí, es solución' : 'No, no es solución',
    steps: [
      `Sustituimos x = ${testVal} en el primer miembro:`,
      `(${testVal})² + (${b})·(${testVal}) + (${c}) = ${testVal * testVal} + (${b * testVal}) + (${c}) = ${evalVal}.`,
      isTrue
        ? `Como el resultado es 0, x = ${testVal} SÍ es solución.`
        : `Como ${evalVal} ≠ 0, x = ${testVal} NO es solución.`,
    ],
  };
}

// 5. Ecuaciones de primer grado (2º ESO)
function genEcuacionesPrimerGrado2ESO(difficulty) {
  const sol = randNonZero(-6, 8);

  if (difficulty === 'basico') {
    const a = randInt(2, 5);
    const b = randNonZero(-5, 5);
    const c = randNonZero(-4, 4);
    const d = a * (sol + b) + c * sol;
    const lhs = `${a}(${formatLinear(1, b, 'x')})`;
    const rhs = formatLinear(-c, d, 'x');
    return {
      id: makeId2('ec1'),
      course: '2eso',
      topicId: 'ecuaciones_primer_grado',
      topicLabel: 'Ecuaciones de primer grado',
      prompt: 'Resuelve la ecuación de primer grado:',
      expressionHtml: `${lhs} = ${rhs}`,
      expressionText: `${lhs} = ${rhs}`,
      answerType: 'number',
      answerValue: sol,
      answerDisplay: `x = ${sol}`,
      inputLabel: 'x =',
      steps: [
        `Quitamos el paréntesis: ${formatLinear(a, a * b, 'x')} = ${rhs}.`,
        `Agrupamos términos con x a la izquierda y números a la derecha: ${a + c}x = ${d - a * b}.`,
        `Despejamos x: x = ${d - a * b} / ${a + c} = ${sol}.`,
      ],
    };
  }

  if (difficulty === 'medio') {
    const a = randInt(3, 6);
    const c = randInt(1, a - 1);
    const b = randNonZero(-5, 5);
    const d = randNonZero(-5, 5);
    const rhs = a * (sol + b) - c * (sol + d);
    const inner1 = formatLinear(1, b, 'x');
    const inner2 = formatLinear(1, d, 'x');
    return {
      id: makeId2('ec1'),
      course: '2eso',
      topicId: 'ecuaciones_primer_grado',
      topicLabel: 'Ecuaciones de primer grado',
      prompt: 'Resuelve la ecuación con paréntesis:',
      expressionHtml: `${a}(${inner1}) - ${c}(${inner2}) = ${rhs}`,
      expressionText: `${a}(${inner1}) - ${c}(${inner2}) = ${rhs}`,
      answerType: 'number',
      answerValue: sol,
      answerDisplay: `x = ${sol}`,
      inputLabel: 'x =',
      steps: [
        `Quitamos los paréntesis (cuidado con el signo menos): ${a}x + (${a * b}) - ${c}x + (${-c * d}) = ${rhs}.`,
        `Agrupamos: ${a - c}x = ${rhs - (a * b - c * d)}.`,
        `Despejamos x: x = ${sol}.`,
      ],
    };
  }

  // Avanzado: con denominadores y signo menos entre fracciones: (x + a)/d1 - (x + b)/d2 = rhs
  const d1 = pick([2, 3]);
  const d2 = pick([2, 3, 4, 5].filter((v) => v !== d1));
  const mcm = lcm(d1, d2);
  // Escogemos sol múltiplo o que dé entero
  const a = randInt(-4, 5);
  const b = randInt(-4, 5);
  // Para que (sol+a)/d1 + (sol+b)/d2 sea entero, ajustamos sol:
  const s = randInt(-3, 5);
  const xSol = s * mcm - a; // así (xSol + a) es múltiplo de mcm (y de d1)
  // Ajustamos b para que (xSol + b) sea múltiplo de d2
  const rem = (xSol + b) % d2;
  const bAdj = b - rem;
  const rhs = (xSol + a) / d1 + (xSol + bAdj) / d2;

  const num1 = formatLinear(1, a, 'x');
  const num2 = formatLinear(1, bAdj, 'x');

  const exprHtml = `<span class="frac"><span class="frac-num">${num1}</span><span class="frac-den">${d1}</span></span> + <span class="frac"><span class="frac-num">${num2}</span><span class="frac-den">${d2}</span></span> = ${rhs}`;
  const exprText = `(${num1})/${d1} + (${num2})/${d2} = ${rhs}`;

  const f1 = mcm / d1;
  const f2 = mcm / d2;

  return {
    id: makeId2('ec1'),
    course: '2eso',
    topicId: 'ecuaciones_primer_grado',
    topicLabel: 'Ecuaciones de primer grado',
    prompt: 'Resuelve la siguiente ecuación con denominadores:',
    expressionHtml: exprHtml,
    expressionText: exprText,
    answerType: 'number',
    answerValue: xSol,
    answerDisplay: `x = ${xSol}`,
    inputLabel: 'x =',
    steps: [
      `Calculamos el m.c.m. de los denominadores (${d1} y ${d2}): m.c.m. = ${mcm}.`,
      `Multiplicamos toda la ecuación por ${mcm}: ${f1}(${num1}) + ${f2}(${num2}) = ${mcm * rhs}.`,
      `Quitamos paréntesis: ${f1}x + (${f1 * a}) + ${f2}x + (${f2 * bAdj}) = ${mcm * rhs}.`,
      `Agrupamos: ${f1 + f2}x = ${mcm * rhs - f1 * a - f2 * bAdj}.`,
      `Dividimos entre ${f1 + f2}: x = ${xSol}.`,
    ],
  };
}

// 6. Ecuaciones de segundo grado (2º ESO)
function genEcuacionesSegundoGrado(difficulty) {
  if (difficulty === 'basico') {
    // Incompleta ax^2 + c = 0 ó ax^2 + bx = 0
    if (Math.random() < 0.5) {
      const a = pick([1, 2, 3]);
      const r = randInt(1, 6);
      const c = -a * r * r;
      const eqHtml = formatPoly({ 2: a, 0: c }, 'x', true);
      const eqText = formatPoly({ 2: a, 0: c }, 'x', false);
      return {
        id: makeId2('ec2'),
        course: '2eso',
        topicId: 'ecuaciones_segundo_grado',
        topicLabel: 'Ecuaciones de segundo grado',
        prompt: 'Resuelve la ecuación de segundo grado incompleta:',
        expressionHtml: `${eqHtml} = 0`,
        expressionText: `${eqText} = 0`,
        answerType: 'two_roots',
        roots: [r, -r],
        allowNoSolution: true,
        answerDisplay: `x₁ = ${r}, x₂ = -${r}`,
        steps: [
          `Es una ecuación incompleta sin término en x. Despejamos x²:`,
          `${a === 1 ? '' : a}x² = ${-c}${a !== 1 ? `  =>  x² = ${r * r}` : ''}.`,
          `Hacemos la raíz cuadrada con doble signo: x = ±√${r * r} = ±${r}.`,
          `Soluciones: x₁ = ${r} y x₂ = -${r}.`,
        ],
      };
    } else {
      const a = pick([1, 2, 3]);
      const r2 = randNonZero(-6, 6);
      const b = -a * r2;
      const eqHtml = formatPoly({ 2: a, 1: b }, 'x', true);
      const eqText = formatPoly({ 2: a, 1: b }, 'x', false);
      return {
        id: makeId2('ec2'),
        course: '2eso',
        topicId: 'ecuaciones_segundo_grado',
        topicLabel: 'Ecuaciones de segundo grado',
        prompt: 'Resuelve la ecuación de segundo grado incompleta:',
        expressionHtml: `${eqHtml} = 0`,
        expressionText: `${eqText} = 0`,
        answerType: 'two_roots',
        roots: [0, r2],
        allowNoSolution: true,
        answerDisplay: `x₁ = 0, x₂ = ${r2}`,
        steps: [
          `Sacamos factor común x: x·(${formatLinear(a, b, 'x')}) = 0.`,
          `Igualamos cada factor a cero:`,
          `Primer factor: x₁ = 0.`,
          `Segundo factor: ${formatLinear(a, b, 'x')} = 0  =>  x₂ = ${r2}.`,
        ],
      };
    }
  }

  // Ocasionalmente sin solución real en avanzado
  if (difficulty === 'avanzado' && Math.random() < 0.25) {
    const a = 1;
    const b = randInt(-4, 4);
    const c = Math.floor((b * b) / 4) + randInt(2, 6);
    const disc = b * b - 4 * a * c;
    const eqHtml = formatPoly({ 2: a, 1: b, 0: c }, 'x', true);
    const eqText = formatPoly({ 2: a, 1: b, 0: c }, 'x', false);
    return {
      id: makeId2('ec2'),
      course: '2eso',
      topicId: 'ecuaciones_segundo_grado',
      topicLabel: 'Ecuaciones de segundo grado',
      prompt: 'Resuelve la ecuación de segundo grado:',
      expressionHtml: `${eqHtml} = 0`,
      expressionText: `${eqText} = 0`,
      answerType: 'two_roots',
      roots: [],
      allowNoSolution: true,
      answerDisplay: 'Sin solución real',
      steps: [
        `Identificamos coeficientes: a = ${a}, b = ${b}, c = ${c}.`,
        `Calculamos el discriminante Δ = b² - 4ac = (${b})² - 4·(${a})·(${c}) = ${disc}.`,
        `Como Δ = ${disc} < 0, no existe raíz cuadrada real de un número negativo.`,
        `Por tanto, la ecuación no tiene solución real.`,
      ],
    };
  }

  // Completa con raíces enteras distintas (o doble)
  const r1 = randNonZero(-6, 6);
  let r2 = randNonZero(-6, 6);
  if (difficulty === 'medio' && r1 === r2) r2 = -r1;
  const a = difficulty === 'avanzado' ? pick([1, 2]) : 1;
  const b = -a * (r1 + r2);
  const c = a * r1 * r2;
  const disc = b * b - 4 * a * c;
  const sqrtDisc = Math.round(Math.sqrt(disc));

  const eqHtml = formatPoly({ 2: a, 1: b, 0: c }, 'x', true);
  const eqText = formatPoly({ 2: a, 1: b, 0: c }, 'x', false);
  const roots = r1 === r2 ? [r1] : [r1, r2];

  return {
    id: makeId2('ec2'),
    course: '2eso',
    topicId: 'ecuaciones_segundo_grado',
    topicLabel: 'Ecuaciones de segundo grado',
    prompt: 'Resuelve la ecuación de segundo grado completa:',
    expressionHtml: `${eqHtml} = 0`,
    expressionText: `${eqText} = 0`,
    answerType: 'two_roots',
    roots,
    allowNoSolution: true,
    answerDisplay: r1 === r2 ? `x = ${r1} (doble)` : `x₁ = ${r1}, x₂ = ${r2}`,
    steps: [
      `Identificamos: a = ${a}, b = ${b}, c = ${c}.`,
      `Aplicamos la fórmula x = (-b ± √(b² - 4ac)) / (2a):`,
      `Discriminante: Δ = (${b})² - 4·(${a})·(${c}) = ${b * b} - (${4 * a * c}) = ${disc}, y √${disc} = ${sqrtDisc}.`,
      `x = (${-b} ± ${sqrtDisc}) / ${2 * a}`,
      r1 === r2
        ? `Solución doble: x = ${r1}.`
        : `x₁ = (${-b} + ${sqrtDisc}) / ${2 * a} = ${(-b + sqrtDisc) / (2 * a)},  x₂ = (${-b} - ${sqrtDisc}) / ${2 * a} = ${(-b - sqrtDisc) / (2 * a)}.`,
    ],
  };
}

// Helper para crear un sistema 2x2 con solución entera (xSol, ySol)
function createCleanSystem(difficulty) {
  const xSol = randInt(-4, 5);
  const ySol = randInt(-4, 5);

  let a1 = difficulty === 'basico' ? 1 : randNonZero(-3, 4);
  let b1 = difficulty === 'basico' ? pick([1, -1]) : randNonZero(-3, 4);
  let a2 = randNonZero(-3, 4);
  let b2 = randNonZero(-3, 4);

  // Asegurar determinante != 0
  while (a1 * b2 - a2 * b1 === 0) {
    a2 = randNonZero(-3, 4);
    b2 = randNonZero(-3, 4);
  }

  const c1 = a1 * xSol + b1 * ySol;
  const c2 = a2 * xSol + b2 * ySol;

  const fmtEq = (a, b, c) => {
    const t1 = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
    const signB = b >= 0 ? ' + ' : ' - ';
    const absB = Math.abs(b) === 1 ? 'y' : `${Math.abs(b)}y`;
    return `${t1}${signB}${absB} = ${c}`;
  };

  return {
    xSol,
    ySol,
    a1,
    b1,
    c1,
    a2,
    b2,
    c2,
    eq1Str: fmtEq(a1, b1, c1),
    eq2Str: fmtEq(a2, b2, c2),
  };
}

// 7. Sistemas de ecuaciones lineales (comprobación)
function genSistemasLineales2ESO(difficulty) {
  const sys = createCleanSystem(difficulty);
  const isTrue = Math.random() < 0.55;
  const tx = isTrue ? sys.xSol : sys.xSol + pick([-1, 1, 2]);
  const ty = isTrue ? sys.ySol : sys.ySol + pick([-1, 1]);

  const e1 = sys.a1 * tx + sys.b1 * ty;
  const e2 = sys.a2 * tx + sys.b2 * ty;

  return {
    id: makeId2('sis_lin'),
    course: '2eso',
    topicId: 'sistemas_lineales',
    topicLabel: 'Sistemas de ecuaciones lineales',
    prompt: `Comprueba si el par (x = ${tx}, y = ${ty}) es solución del sistema:`,
    expressionHtml: `<div class="system-box"><span>${sys.eq1Str}</span><span>${sys.eq2Str}</span></div>`,
    expressionText: `{ ${sys.eq1Str} ; ${sys.eq2Str} }  (comprobar x=${tx}, y=${ty})`,
    answerType: 'choice',
    options: ['Sí, es solución del sistema', 'No, no es solución'],
    correctIndex: isTrue ? 0 : 1,
    answerDisplay: isTrue ? 'Sí, es solución del sistema' : 'No, no es solución',
    steps: [
      `Sustituimos x = ${tx}, y = ${ty} en la 1ª ecuación: ${sys.a1}·(${tx}) + (${sys.b1})·(${ty}) = ${e1} ${e1 === sys.c1 ? '=' : '≠'} ${sys.c1}.`,
      `Sustituimos x = ${tx}, y = ${ty} en la 2ª ecuación: ${sys.a2}·(${tx}) + (${sys.b2})·(${ty}) = ${e2} ${e2 === sys.c2 ? '=' : '≠'} ${sys.c2}.`,
      isTrue
        ? 'Como se cumplen AMBAS ecuaciones a la vez, SÍ es solución del sistema.'
        : 'Como no se cumplen ambas igualdades, NO es solución del sistema.',
    ],
  };
}

// 8. Resolución algebraica de sistemas
function genResolucionAlgebraicaSistemas(difficulty) {
  const sys = createCleanSystem(difficulty);
  const method = pick(['sustitucion', 'igualacion', 'reduccion']);
  const methodNames = {
    sustitucion: 'Sustitución',
    igualacion: 'Igualación',
    reduccion: 'Reducción',
  };

  let steps;
  if (method === 'sustitucion') {
    steps = [
      `Método sugerido: Sustitución.`,
      `1. Despejamos una incógnita en la 1ª ecuación (${sys.eq1Str}), por ejemplo x = (${sys.c1} - (${sys.b1})y) / ${sys.a1}.`,
      `2. Sustituimos esa expresión en la 2ª ecuación (${sys.eq2Str}) y resolvemos la ecuación resultante en y.`,
      `3. Obtenemos y = ${sys.ySol}.`,
      `4. Sustituimos y = ${sys.ySol} en la expresión despejada para hallar x = ${sys.xSol}.`,
      `Solución: x = ${sys.xSol}, y = ${sys.ySol}.`,
    ];
  } else if (method === 'igualacion') {
    steps = [
      `Método sugerido: Igualación.`,
      `1. Despejamos x en ambas ecuaciones:`,
      `   De la 1ª: x = (${sys.c1} - (${sys.b1})y) / ${sys.a1}`,
      `   De la 2ª: x = (${sys.c2} - (${sys.b2})y) / ${sys.a2}`,
      `2. Igualamos ambas expresiones y resolvemos multiplicando en cruz para obtener y = ${sys.ySol}.`,
      `3. Sustituimos y = ${sys.ySol} en cualquiera de las ecuaciones despejadas: x = ${sys.xSol}.`,
    ];
  } else {
    steps = [
      `Método sugerido: Reducción.`,
      `1. Multiplicamos la 1ª ecuación por ${sys.a2} y la 2ª por ${-sys.a1} para igualar con signo opuesto los coeficientes de x.`,
      `2. Sumamos ambas ecuaciones: desaparece la x y despejamos y = ${sys.ySol}.`,
      `3. Sustituimos y = ${sys.ySol} en la 1ª ecuación (${sys.eq1Str}) y despejamos x = ${sys.xSol}.`,
    ];
  }

  return {
    id: makeId2('sis_alg'),
    course: '2eso',
    topicId: 'resolucion_algebraica_sistemas',
    topicLabel: 'Resolución algebraica de sistemas',
    prompt: `Resuelve el siguiente sistema de ecuaciones (método de ${methodNames[method]}):`,
    expressionHtml: `<div class="system-box"><span>${sys.eq1Str}</span><span>${sys.eq2Str}</span></div>`,
    expressionText: `{ ${sys.eq1Str} ; ${sys.eq2Str} }`,
    answerType: 'system',
    x: sys.xSol,
    y: sys.ySol,
    answerDisplay: `x = ${sys.xSol}, y = ${sys.ySol}`,
    steps,
  };
}

// 9. Resolución gráfica de sistemas
function genResolucionGraficaSistemas() {
  // Generamos rectas con pendientes limpias y punto de corte en [-4, 4]
  const xSol = randInt(-3, 3);
  const ySol = randInt(-3, 3);
  const m1 = pick([-2, -1, 1, 2]);
  let m2 = pick([-2, -1, 1, 2]);
  while (m2 === m1) m2 = pick([-2, -1, 1, 2]);

  // y = m1*x + n1  =>  -m1*x + y = n1
  const n1 = ySol - m1 * xSol;
  const n2 = ySol - m2 * xSol;

  const fmtExplicit = (m, n) => {
    const mStr = m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`;
    const nStr = n === 0 ? '' : n > 0 ? ` + ${n}` : ` - ${Math.abs(n)}`;
    return `y = ${mStr}${nStr}`;
  };

  const eq1Label = fmtExplicit(m1, n1);
  const eq2Label = fmtExplicit(m2, n2);

  return {
    id: makeId2('sis_graf'),
    course: '2eso',
    topicId: 'resolucion_grafica_sistemas',
    topicLabel: 'Resolución gráfica de sistemas',
    prompt: 'Observa la gráfica de las dos rectas del sistema e indica las coordenadas (x, y) del punto de corte:',
    expressionHtml: `<div class="system-box"><span>${eq1Label}</span><span>${eq2Label}</span></div>`,
    expressionText: `{ ${eq1Label} ; ${eq2Label} }`,
    answerType: 'system',
    x: xSol,
    y: ySol,
    answerDisplay: `Punto de corte: (${xSol}, ${ySol}) -> x = ${xSol}, y = ${ySol}`,
    graphData: {
      eq1: { m: m1, n: n1, label: eq1Label },
      eq2: { m: m2, n: n2, label: eq2Label },
      solX: xSol,
      solY: ySol,
    },
    steps: [
      `1. Hacemos una tabla de valores para la recta 1 (${eq1Label}): por ejemplo para x = 0 -> y = ${n1}; para x = ${xSol} -> y = ${ySol}.`,
      `2. Hacemos una tabla de valores para la recta 2 (${eq2Label}): para x = 0 -> y = ${n2}; para x = ${xSol} -> y = ${ySol}.`,
      `3. Representamos ambas rectas en los ejes cartesianos.`,
      `4. El punto donde se cortan es (${xSol}, ${ySol}), luego la solución es x = ${xSol}, y = ${ySol}.`,
    ],
  };
}

// 10. Problemas (2º ESO: 1º grado, 2º grado y sistemas)
export function genProblemas2ESO(difficulty = 'medio') {
  const type =
    difficulty === 'basico'
      ? 'sistema_numeros'
      : difficulty === 'medio'
      ? pick(['sistema_animales', 'sistema_monedas'])
      : 'ec2_area';

  if (type === 'sistema_animales') {
    const gallinas = randInt(5, 18);
    const conejos = randInt(4, 14);
    const cabezas = gallinas + conejos;
    const patas = 2 * gallinas + 4 * conejos;
    const text = `En una granja hay gallinas y conejos. Si contamos ${cabezas} cabezas y ${patas} patas en total, ¿cuántas gallinas y cuántos conejos hay?`;
    return {
      id: makeId2('prob2'),
      course: '2eso',
      topicId: 'problemas',
      topicLabel: 'Problemas (Sistemas)',
      prompt: 'Plantea un sistema de ecuaciones y resuelve:',
      expressionHtml: text,
      expressionText: text,
      answerType: 'multi_number',
      fields: [
        { label: 'Gallinas (x) =', expected: gallinas },
        { label: 'Conejos (y) =', expected: conejos },
      ],
      answerDisplay: `${gallinas} gallinas y ${conejos} conejos`,
      hint: 'Cada animal tiene 1 cabeza. Las gallinas tienen 2 patas y los conejos 4 patas.',
      steps: [
        `1. Incógnitas: x = nº de gallinas, y = nº de conejos.`,
        `2. Sistema: x + y = ${cabezas}  ;  2x + 4y = ${patas}.`,
        `3. Despejamos x = ${cabezas} - y en la 1ª y sustituimos en la 2ª: 2(${cabezas} - y) + 4y = ${patas}.`,
        `4. ${2 * cabezas} + 2y = ${patas}  =>  2y = ${patas - 2 * cabezas}  =>  y = ${conejos} conejos.`,
        `5. x = ${cabezas} - ${conejos} = ${gallinas} gallinas.`,
      ],
    };
  }

  if (type === 'sistema_monedas') {
    const m2 = randInt(3, 12);
    const m5 = randInt(3, 10);
    const totalBilletes = m2 + m5;
    const totalEuros = 2 * m2 + 5 * m5;
    const text = `Tengo ${totalBilletes} monedas y billetes entre monedas de 2 € y billetes de 5 €, que suman en total ${totalEuros} €. ¿Cuántas monedas de 2 € (x) y billetes de 5 € (y) tengo?`;
    return {
      id: makeId2('prob2'),
      course: '2eso',
      topicId: 'problemas',
      topicLabel: 'Problemas (Sistemas)',
      prompt: 'Plantea un sistema de ecuaciones y resuelve:',
      expressionHtml: text,
      expressionText: text,
      answerType: 'multi_number',
      fields: [
        { label: 'Monedas 2€ (x) =', expected: m2 },
        { label: 'Billetes 5€ (y) =', expected: m5 },
      ],
      answerDisplay: `x = ${m2} de 2 €, y = ${m5} de 5 €`,
      hint: `Plantea dos ecuaciones: una para la cantidad total (${totalBilletes}) y otra para el valor en euros (${totalEuros}).`,
      steps: [
        `1. Sea x el número de monedas de 2 € e y el número de billetes de 5 €.`,
        `2. Sistema: x + y = ${totalBilletes}  ;  2x + 5y = ${totalEuros}.`,
        `3. Por reducción, multiplicamos la 1ª por -2: -2x - 2y = ${-2 * totalBilletes}.`,
        `4. Sumamos con la 2ª: 3y = ${totalEuros - 2 * totalBilletes}  =>  y = ${m5}.`,
        `5. Calculamos x = ${totalBilletes} - ${m5} = ${m2}.`,
      ],
    };
  }

  if (type === 'ec2_area') {
    const ancho = randInt(4, 12);
    const diff = randInt(2, 6);
    const largo = ancho + diff;
    const area = ancho * largo;
    const text = `El largo de un rectángulo mide ${diff} cm más que su ancho. Si su área es de ${area} cm², ¿cuánto mide el ancho?`;
    return {
      id: makeId2('prob2'),
      course: '2eso',
      topicId: 'problemas',
      topicLabel: 'Problemas (2º grado)',
      prompt: 'Plantea una ecuación de segundo grado y resuelve:',
      expressionHtml: text,
      expressionText: text,
      answerType: 'number',
      answerValue: ancho,
      answerDisplay: `Ancho = ${ancho} cm`,
      inputLabel: 'Ancho (cm) =',
      hint: `Si el ancho es x, el largo es x + ${diff}. El área es base · altura = ${area}.`,
      steps: [
        `1. Sea x el ancho. El largo será x + ${diff}.`,
        `2. Área: x(x + ${diff}) = ${area}  =>  x² + ${diff}x - ${area} = 0.`,
        `3. Aplicamos la fórmula de 2º grado: Δ = ${diff}² - 4·1·(-${area}) = ${diff * diff + 4 * area}.`,
        `4. √Δ = ${Math.round(Math.sqrt(diff * diff + 4 * area))}. Obtenemos x₁ = ${ancho} y x₂ = -${largo}.`,
        `5. Descartamos la solución negativa porque una longitud no puede ser negativa: el ancho mide ${ancho} cm.`,
      ],
    };
  }

  // sistema_numeros
  const x = randInt(6, 20);
  const y = randInt(2, x - 1);
  const suma = x + y;
  const dif = x - y;
  const text = `La suma de dos números es ${suma} y su diferencia es ${dif}. ¿Cuáles son esos dos números?`;
  return {
    id: makeId2('prob2'),
    course: '2eso',
    topicId: 'problemas',
    topicLabel: 'Problemas (Sistemas)',
    prompt: 'Plantea un sistema de ecuaciones y resuelve:',
    expressionHtml: text,
    expressionText: text,
    answerType: 'multi_number',
    fields: [
      { label: 'Mayor (x) =', expected: x },
      { label: 'Menor (y) =', expected: y },
    ],
    answerDisplay: `x = ${x}, y = ${y}`,
    hint: `Plantea x + y = ${suma} y x - y = ${dif}, y súmalas por reducción.`,
    steps: [
      `1. Sean x e y los dos números (x > y).`,
      `2. Sistema: x + y = ${suma}  ;  x - y = ${dif}.`,
      `3. Sumamos ambas ecuaciones (reducción): 2x = ${suma + dif}  =>  x = ${x}.`,
      `4. Sustituimos en la primera: ${x} + y = ${suma}  =>  y = ${y}.`,
    ],
  };
}

export function generate2ESO(topicId, difficulty = 'medio') {
  switch (topicId) {
    case 'monomios':
      return genMonomios2ESO(difficulty);
    case 'polinomios':
      return genPolinomios2ESO(difficulty);
    case 'productos_notables':
      return genProductosNotables(difficulty);
    case 'ecuaciones':
      return genEcuaciones2ESO(difficulty);
    case 'ecuaciones_primer_grado':
      return genEcuacionesPrimerGrado2ESO(difficulty);
    case 'ecuaciones_segundo_grado':
      return genEcuacionesSegundoGrado(difficulty);
    case 'sistemas_lineales':
      return genSistemasLineales2ESO(difficulty);
    case 'resolucion_algebraica_sistemas':
      return genResolucionAlgebraicaSistemas(difficulty);
    case 'resolucion_grafica_sistemas':
      return genResolucionGraficaSistemas(difficulty);
    case 'problemas':
      return genProblemas2ESO(difficulty);
    default:
      return genEcuacionesPrimerGrado2ESO(difficulty);
  }
}

(() => {
'use strict';

// === math-utils.js ===
// Utilidades matemáticas, formateo y comprobación de respuestas para 1º y 2º ESO

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randNonZero(min, max) {
  let v = 0;
  while (v === 0) v = randInt(min, max);
  return v;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function simplifyFrac(num, den) {
  if (den === 0) return { num: 0, den: 1 };
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function fracToText(num, den = 1) {
  const f = simplifyFrac(num, den);
  if (f.den === 1) return `${f.num}`;
  return `${f.num}/${f.den}`;
}

function fracToHtml(num, den = 1) {
  const f = simplifyFrac(num, den);
  if (f.den === 1) return `${f.num}`;
  const sign = f.num < 0 ? '-' : '';
  return `${sign}<span class="frac"><span class="frac-num">${Math.abs(f.num)}</span><span class="frac-den">${f.den}</span></span>`;
}

// Formatea un polinomio dado como mapa { grado: coef } en texto o HTML
function formatPoly(coeffsMap, variable = 'x', asHtml = true) {
  const degrees = Object.keys(coeffsMap)
    .map(Number)
    .filter((d) => coeffsMap[d] !== 0)
    .sort((a, b) => b - a);

  if (degrees.length === 0) return '0';

  return degrees
    .map((deg, idx) => {
      const c = coeffsMap[deg];
      const absC = Math.abs(c);
      const sign = idx === 0 ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + ';

      let term = '';
      if (deg === 0) {
        term = `${absC}`;
      } else {
        const coeffStr = absC === 1 ? '' : `${absC}`;
        if (deg === 1) {
          term = `${coeffStr}${variable}`;
        } else {
          term = asHtml
            ? `${coeffStr}${variable}<sup>${deg}</sup>`
            : `${coeffStr}${variable}${deg === 2 ? '²' : deg === 3 ? '³' : '^' + deg}`;
        }
      }
      return `${sign}${term}`;
    })
    .join('');
}

// Formatea un término suelto ax + b (útil para lados de ecuaciones)
function formatLinear(a, b, variable = 'x') {
  return formatPoly({ 1: a, 0: b }, variable, false);
}

// Limpia texto para PDF con fuentes estándar WinAnsi (evita caracteres no soportados)
function sanitizeForPdf(str) {
  if (!str) return '';
  return String(str)
    .replace(/<sup>(\d+)<\/sup>/gi, '^$1')
    .replace(/<span class="frac"><span class="frac-num">(.*?)<\/span><span class="frac-den">(.*?)<\/span><\/span>/gi, '($1)/($2)')
    .replace(/<\/span>\s*<span>/gi, ' ; ')
    .replace(/<[^>]+>/g, '')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/·/g, '*')
    .replace(/×/g, 'x')
    .replace(/−/g, '-')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/→/g, '->')
    .replace(/⇒/g, '=>')
    .replace(/≠/g, '!=')
    .replace(/±/g, '+/-')
    .replace(/√/g, 'raiz');
}

// Parsea número entero, decimal (coma o punto) o fracción "a/b"
function parseNumberInput(raw) {
  if (raw == null) return null;
  let s = String(raw).trim().toLowerCase();
  if (!s) return null;

  // Quitar prefijos tipo "x =" o "x1 ="
  s = s.replace(/^[a-z][0-9₁₂]*\s*=\s*/, '').trim();
  s = s.replace(/,/g, '.').replace(/\s+/g, '');

  if (/^[+-]?\d+(\.\d+)?$/.test(s)) {
    const val = parseFloat(s);
    return Number.isFinite(val) ? val : null;
  }

  const fracMatch = s.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fracMatch) {
    const num = parseInt(fracMatch[1], 10);
    const den = parseInt(fracMatch[2], 10);
    if (den === 0) return null;
    return num / den;
  }

  return null;
}

function checkNumberAnswer(rawInput, expectedValue) {
  const val = parseNumberInput(rawInput);
  if (val === null) return false;
  return Math.abs(val - expectedValue) < 1e-4;
}

function checkTwoRoots(in1, in2, expectedRoots) {
  // expectedRoots: [] (sin solución), [r] (doble o única), [r1, r2]
  const v1 = parseNumberInput(in1);
  const v2 = parseNumberInput(in2);

  if (expectedRoots.length === 0) {
    return false;
  }
  if (expectedRoots.length === 1) {
    const r = expectedRoots[0];
    if (v1 !== null && v2 === null) return Math.abs(v1 - r) < 1e-4;
    if (v1 === null && v2 !== null) return Math.abs(v2 - r) < 1e-4;
    if (v1 !== null && v2 !== null) {
      return Math.abs(v1 - r) < 1e-4 && Math.abs(v2 - r) < 1e-4;
    }
    return false;
  }

  if (v1 === null || v2 === null) return false;
  const [r1, r2] = expectedRoots;
  const direct = Math.abs(v1 - r1) < 1e-4 && Math.abs(v2 - r2) < 1e-4;
  const swapped = Math.abs(v1 - r2) < 1e-4 && Math.abs(v2 - r1) < 1e-4;
  return direct || swapped;
}

// Normaliza y evalúa expresiones algebraicas polinómicas en variables (x, y, a, b, n)
// para comprobar equivalencia algebraica.
function normalizeExprString(raw) {
  let s = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/·/g, '*')
    .replace(/−/g, '-')
    .replace(/,/g, '.');

  // Insertar multiplicación implícita: 2x -> 2*x, 2(x -> 2*(x, )( -> )*(, x( -> x*(, xy -> x*y
  s = s.replace(/(\d)([a-z(])/g, '$1*$2');
  s = s.replace(/([a-z)])(\d)/g, '$1*$2');
  s = s.replace(/(\))(\()/g, '$1*$2');
  s = s.replace(/([a-z])(\()/g, '$1*$2');
  s = s.replace(/(\))([a-z])/g, '$1*$2');
  // Variables juntas de 1 letra: ab -> a*b, xy -> x*y
  s = s.replace(/([a-z])(?=[a-z])/g, '$1*');
  // Potencia JS: agrupar base^exp entre paréntesis para evitar SyntaxError con signo menos unario (-x**2)
  s = s.replace(/([a-z0-9.]+)\^(\d+)/g, '($1**$2)');
  s = s.replace(/\^/g, '**');
  return s;
}

function safeEvalExpr(normStr, vars) {
  // Solo permitir dígitos, operadores, paréntesis, punto y nombres de variables de 1 letra
  if (!/^[0-9a-z+\-*/().\s]+$/.test(normStr)) return null;
  try {
    const fn = new Function(
      'x',
      'y',
      'a',
      'b',
      'n',
      `"use strict"; return (${normStr});`
    );
    const res = fn(vars.x, vars.y, vars.a, vars.b, vars.n);
    return Number.isFinite(res) ? res : null;
  } catch {
    return null;
  }
}

function checkAlgebraicExpression(rawInput, expectedExpr, options = {}) {
  if (!rawInput || !String(rawInput).trim()) return false;
  const rawStr = String(rawInput).trim();

  if (options.requireNoParens && /[()]/.test(rawStr)) {
    return false;
  }

  const normIn = normalizeExprString(rawStr);
  const normExp = normalizeExprString(expectedExpr);

  const testPoints = [
    { x: 2, y: 3, a: 5, b: 7, n: 11 },
    { x: -3, y: 4, a: -2, b: 6, n: -5 },
    { x: 7, y: -2, a: 3, b: -4, n: 2 },
    { x: 0.5, y: 1.5, a: 2.5, b: -1.5, n: 3.5 },
    { x: -1.2, y: -2.3, a: 4.1, b: 1.7, n: -0.5 },
  ];

  for (const pt of testPoints) {
    const vIn = safeEvalExpr(normIn, pt);
    const vExp = safeEvalExpr(normExp, pt);
    if (vIn === null || vExp === null) return false;
    if (Math.abs(vIn - vExp) > 1e-4) return false;
  }
  return true;
}

// Formatea ecuaciones bonitas en HTML a partir de texto con ^2, ^3, /
function mathTextToHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/\^(\d+)/g, '<sup>$1</sup>')
    .replace(/²/g, '<sup>2</sup>')
    .replace(/³/g, '<sup>3</sup>');
}

// === generators-1eso.js ===
const TOPICS_1ESO = [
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
function genProblemas1ESO(difficulty = 'medio') {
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

function generate1ESO(topicId, difficulty = 'medio') {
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

// === generators-2eso.js ===
const TOPICS_2ESO = [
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
function genProblemas2ESO(difficulty = 'medio') {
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

function generate2ESO(topicId, difficulty = 'medio') {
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

// === graph-svg.js ===
// Generador de plano cartesiano SVG y Canvas para "Resolución gráfica de sistemas"

function renderSystemSvg(graphData, showSolutionPoint = false) {
  const { eq1, eq2, solX, solY } = graphData;
  const size = 320;
  const pad = 28;
  const minC = -6;
  const maxC = 6;
  const span = maxC - minC;
  const plotSize = size - 2 * pad;

  const toPxX = (x) => pad + ((x - minC) / span) * plotSize;
  const toPxY = (y) => pad + ((maxC - y) / span) * plotSize;

  let gridLines = '';
  let labels = '';

  for (let c = minC; c <= maxC; c++) {
    const px = toPxX(c);
    const py = toPxY(c);
    const isAxis = c === 0;
    gridLines += `<line x1="${px}" y1="${pad}" x2="${px}" y2="${size - pad}" stroke="${isAxis ? '#334155' : '#e2e8f0'}" stroke-width="${isAxis ? 1.8 : 1}" />`;
    gridLines += `<line x1="${pad}" y1="${py}" x2="${size - pad}" y2="${py}" stroke="${isAxis ? '#334155' : '#e2e8f0'}" stroke-width="${isAxis ? 1.8 : 1}" />`;

    if (c !== 0 && c % 2 === 0) {
      labels += `<text x="${px}" y="${toPxY(0) + 14}" font-size="10" fill="#64748b" text-anchor="middle">${c}</text>`;
      labels += `<text x="${toPxX(0) - 10}" y="${py + 3}" font-size="10" fill="#64748b" text-anchor="end">${c}</text>`;
    }
  }

  const lineSegment = (m, n, color) => {
    const x1 = minC;
    const y1 = m * x1 + n;
    const x2 = maxC;
    const y2 = m * x2 + n;
    return `<line x1="${toPxX(x1)}" y1="${toPxY(y1)}" x2="${toPxX(x2)}" y2="${toPxY(y2)}" stroke="${color}" stroke-width="2.5" clip-path="url(#plot-clip)" />`;
  };

  const solDot = showSolutionPoint
    ? `<circle cx="${toPxX(solX)}" cy="${toPxY(solY)}" r="5.5" fill="#10b981" stroke="#ffffff" stroke-width="2" />
       <text x="${toPxX(solX) + 8}" y="${toPxY(solY) - 8}" font-size="11" font-weight="bold" fill="#047857">(${solX}, ${solY})</text>`
    : '';

  return `
    <svg viewBox="0 0 ${size} ${size}" class="system-svg" role="img" aria-label="Gráfica del sistema de ecuaciones">
      <defs>
        <clipPath id="plot-clip">
          <rect x="${pad}" y="${pad}" width="${plotSize}" height="${plotSize}" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="${size}" height="${size}" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      ${gridLines}
      ${labels}
      <text x="${size - pad + 8}" y="${toPxY(0) + 4}" font-size="11" font-weight="bold" fill="#334155">X</text>
      <text x="${toPxX(0) + 6}" y="${pad - 8}" font-size="11" font-weight="bold" fill="#334155">Y</text>
      ${lineSegment(eq1.m, eq1.n, '#2563eb')}
      ${lineSegment(eq2.m, eq2.n, '#e11d48')}
      ${solDot}
    </svg>
    <div class="svg-legend">
      <span class="legend-item"><i class="dot-blue"></i> ${eq1.label}</span>
      <span class="legend-item"><i class="dot-red"></i> ${eq2.label}</span>
    </div>
  `;
}

// Dibuja la gráfica en un canvas oculto para incrustarla en el PDF
function renderSystemToDataUrl(graphData) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const size = 320;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const { eq1, eq2 } = graphData;
  const pad = 28;
  const minC = -6;
  const maxC = 6;
  const span = maxC - minC;
  const plotSize = size - 2 * pad;

  const toPxX = (x) => pad + ((x - minC) / span) * plotSize;
  const toPxY = (y) => pad + ((maxC - y) / span) * plotSize;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';

  for (let c = minC; c <= maxC; c++) {
    const px = toPxX(c);
    const py = toPxY(c);
    ctx.strokeStyle = c === 0 ? '#334155' : '#e2e8f0';
    ctx.lineWidth = c === 0 ? 1.8 : 1;

    ctx.beginPath();
    ctx.moveTo(px, pad);
    ctx.lineTo(px, size - pad);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pad, py);
    ctx.lineTo(size - pad, py);
    ctx.stroke();

    if (c !== 0 && c % 2 === 0) {
      ctx.fillStyle = '#64748b';
      ctx.fillText(String(c), px, toPxY(0) + 12);
      ctx.fillText(String(c), toPxX(0) - 12, py + 3);
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, plotSize, plotSize);
  ctx.clip();

  const drawLine = (m, n, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(toPxX(minC), toPxY(m * minC + n));
    ctx.lineTo(toPxX(maxC), toPxY(m * maxC + n));
    ctx.stroke();
  };

  drawLine(eq1.m, eq1.n, '#2563eb');
  drawLine(eq2.m, eq2.n, '#e11d48');
  ctx.restore();

  return canvas.toDataURL('image/png');
}

// === answer-checker.js ===
/**
 * Comprueba la respuesta del usuario frente al ejercicio generado.
 * userInput depende de exercise.answerType:
 *  - 'number': { value: string }
 *  - 'expression': { value: string }
 *  - 'two_roots': { r1: string, r2: string, noSolution: boolean }
 *  - 'system': { x: string, y: string }
 *  - 'choice': { selectedIndex: number | null }
 *  - 'multi_number': { values: string[] }
 */
function checkExerciseAnswer(exercise, userInput) {
  switch (exercise.answerType) {
    case 'number':
      return checkNumberAnswer(userInput.value, exercise.answerValue);

    case 'expression':
      return checkAlgebraicExpression(userInput.value, exercise.expectedExpr, {
        requireNoParens: Boolean(exercise.requireNoParens),
      });

    case 'two_roots':
      if (exercise.roots.length === 0) {
        return Boolean(userInput.noSolution);
      }
      if (userInput.noSolution) return false;
      return checkTwoRoots(userInput.r1, userInput.r2, exercise.roots);

    case 'system':
      return (
        checkNumberAnswer(userInput.x, exercise.x) &&
        checkNumberAnswer(userInput.y, exercise.y)
      );

    case 'choice':
      return userInput.selectedIndex === exercise.correctIndex;

    case 'multi_number':
      if (!Array.isArray(userInput.values)) return false;
      return exercise.fields.every((field, idx) =>
        checkNumberAnswer(userInput.values[idx], field.expected)
      );

    default:
      return false;
  }
}

// === pdf-generator.js ===
function buildWorksheetItems(selections, difficulty = 'medio') {
  const sections = [];
  for (const sel of selections) {
    const items = [];
    for (let i = 0; i < sel.count; i++) {
      const ex =
        sel.course === '1eso'
          ? generate1ESO(sel.topicId, difficulty)
          : generate2ESO(sel.topicId, difficulty);
      items.push(ex);
    }
    sections.push({
      course: sel.course,
      courseLabel: sel.course === '1eso' ? '1º ESO' : '2º ESO',
      topicId: sel.topicId,
      topicLabel: sel.topicLabel,
      items,
    });
  }
  return sections;
}

function renderWorksheetPreviewHtml(sections, options) {
  const { title, subtitle, includeSolutions, includeSteps } = options;
  let globalIndex = 1;

  const sectionsHtml = sections
    .map((sec) => {
      const itemsHtml = sec.items
        .map((ex) => {
          const num = globalIndex++;
          const graphHtml = ex.graphData
            ? `<div class="pdf-graph">${renderSystemSvg(ex.graphData, false)}</div>`
            : '';
          const optionsHtml =
            ex.answerType === 'choice'
              ? `<div class="pdf-choices">${ex.options.map((o, idx) => `<span>${String.fromCharCode(97 + idx)}) ${o}</span>`).join(' &nbsp;&nbsp; ')}</div>`
              : '';
          return `
            <div class="pdf-item">
              <div class="pdf-item-num">${num}.</div>
              <div class="pdf-item-body">
                <div class="pdf-prompt">${ex.prompt}</div>
                <div class="pdf-expr">${ex.expressionHtml}</div>
                ${optionsHtml}
                ${graphHtml}
                <div class="pdf-work-space"></div>
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="pdf-section">
          <h3 class="pdf-section-title">${sec.courseLabel} · ${sec.topicLabel}</h3>
          ${itemsHtml}
        </div>
      `;
    })
    .join('');

  let solutionsHtml = '';
  if (includeSolutions) {
    let solIdx = 1;
    const solItems = sections
      .flatMap((sec) => sec.items)
      .map((ex) => {
        const num = solIdx++;
        const stepsList = includeSteps
          ? `<ul class="pdf-steps">${ex.steps.map((s) => `<li>${s}</li>`).join('')}</ul>`
          : '';
        return `
          <div class="pdf-sol-item">
            <strong>${num}.</strong> ${ex.answerDisplay}
            ${stepsList}
          </div>
        `;
      })
      .join('');

    solutionsHtml = `
      <div class="pdf-solutions-page">
        <h2 class="pdf-sol-header">Soluciones</h2>
        ${solItems}
      </div>
    `;
  }

  return `
    <div class="worksheet-sheet">
      <div class="worksheet-header">
        <div>
          <h2>${title || 'Ficha de Álgebra y Ecuaciones'}</h2>
          <p class="worksheet-sub">${subtitle || 'Matemáticas ESO'}</p>
        </div>
        <div class="worksheet-meta">
          <span>Nombre: ___________________________</span>
          <span>Curso/Grupo: _________ &nbsp; Fecha: __________</span>
        </div>
      </div>
      ${sectionsHtml}
      ${solutionsHtml}
    </div>
  `;
}

function downloadWorksheetPdf(sections, options) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    window.print();
    return { usedFallbackPrint: true };
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = 210;
  const pageH = 297;
  const margin = 15;
  const contentW = pageW - 2 * margin;
  let y = margin;

  const checkPage = (needed = 16) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Cabecera
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(sanitizeForPdf(options.title || 'Ficha de Algebra y Ecuaciones'), margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  doc.text(sanitizeForPdf(options.subtitle || 'Matematicas ESO'), margin, y);
  y += 7;

  doc.setTextColor(30, 30, 30);
  doc.setDrawColor(180, 180, 180);
  doc.text('Nombre: ____________________________________   Curso: ________   Fecha: __________', margin, y);
  y += 4;
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  let qNum = 1;
  for (const sec of sections) {
    checkPage(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(37, 99, 235);
    doc.text(sanitizeForPdf(`${sec.courseLabel} - ${sec.topicLabel}`), margin, y);
    y += 6;
    doc.setTextColor(20, 20, 20);

    for (const ex of sec.items) {
      checkPage(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      const promptLines = doc.splitTextToSize(
        sanitizeForPdf(`${qNum}. ${ex.prompt}`),
        contentW
      );
      doc.text(promptLines, margin, y);
      y += promptLines.length * 5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const exprLines = doc.splitTextToSize(
        sanitizeForPdf(ex.expressionText),
        contentW - 6
      );
      doc.text(exprLines, margin + 5, y);
      y += exprLines.length * 5.2;

      if (ex.answerType === 'choice') {
        const optsText = ex.options
          .map((o, idx) => `${String.fromCharCode(97 + idx)}) ${o}`)
          .join('    ');
        const optLines = doc.splitTextToSize(sanitizeForPdf(optsText), contentW - 6);
        doc.setFontSize(10);
        doc.text(optLines, margin + 5, y);
        y += optLines.length * 4.8;
      }

      if (ex.graphData) {
        const dataUrl = renderSystemToDataUrl(ex.graphData);
        if (dataUrl) {
          checkPage(55);
          doc.addImage(dataUrl, 'PNG', margin + 5, y, 48, 48);
          y += 51;
        }
      }

      // Espacio para resolver
      y += ex.topicId === 'problemas' ? 14 : 7;
      qNum++;
    }
    y += 3;
  }

  // Hoja de soluciones
  if (options.includeSolutions) {
    doc.addPage();
    y = margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(37, 99, 235);
    doc.text('Soluciones', margin, y);
    y += 8;
    doc.setTextColor(20, 20, 20);

    let sNum = 1;
    for (const sec of sections) {
      for (const ex of sec.items) {
        checkPage(16);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        const ansLines = doc.splitTextToSize(
          sanitizeForPdf(`${sNum}. ${ex.answerDisplay}`),
          contentW
        );
        doc.text(ansLines, margin, y);
        y += ansLines.length * 4.8;

        if (options.includeSteps && ex.steps) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.2);
          doc.setTextColor(70, 70, 70);
          for (const step of ex.steps) {
            checkPage(8);
            const sLines = doc.splitTextToSize(
              sanitizeForPdf(`- ${step}`),
              contentW - 6
            );
            doc.text(sLines, margin + 5, y);
            y += sLines.length * 4.3;
          }
          doc.setTextColor(20, 20, 20);
          y += 2;
        }
        sNum++;
      }
    }
  }

  const fileSlug = (options.title || 'ficha_algebra')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  doc.save(`${fileSlug || 'ficha_algebra'}.pdf`);
  return { usedFallbackPrint: false };
}

// === app.js ===
const ALL_PDF_TOPICS_1ESO = [
  ...TOPICS_1ESO,
  { id: 'problemas', label: 'Problemas' },
];
const ALL_PDF_TOPICS_2ESO = [
  ...TOPICS_2ESO,
  { id: 'problemas', label: 'Problemas' },
];

const state = {
  course: '1eso',
  tab: 'algebra',
  topic1ESO: TOPICS_1ESO[0].id,
  topic2ESO: TOPICS_2ESO[0].id,
  algebraExercise: null,
  probExercise: null,
  lastFocusedInput: null,
  streak: 0,
  correct: 0,
  total: 0,
  pdfMode: 'individual',
  lastSections: null,
};

// Elements
const statStreak = document.getElementById('stat-streak');
const statCorrect = document.getElementById('stat-correct');
const statTotal = document.getElementById('stat-total');

const algebraTopicsEl = document.getElementById('algebra-topics');
const algebraDiffEl = document.getElementById('algebra-difficulty');
const algebraBadgeEl = document.getElementById('algebra-badge');
const algebraPromptEl = document.getElementById('algebra-prompt');
const algebraDisplayEl = document.getElementById('algebra-display');
const algebraGraphEl = document.getElementById('algebra-graph');
const algebraInputsEl = document.getElementById('algebra-inputs');
const algebraKeypadEl = document.getElementById('algebra-keypad');
const algebraKeypadAlgEl = document.getElementById('algebra-keypad-alg');
const algebraFeedbackEl = document.getElementById('algebra-feedback');
const algebraStepsEl = document.getElementById('algebra-steps');

const probCourseLabelEl = document.getElementById('prob-course-label');
const probDiffEl = document.getElementById('prob-difficulty');
const probBadgeEl = document.getElementById('prob-badge');
const probPromptEl = document.getElementById('prob-prompt');
const probDisplayEl = document.getElementById('prob-display');
const probInputsEl = document.getElementById('prob-inputs');
const probHintEl = document.getElementById('prob-hint');
const probFeedbackEl = document.getElementById('prob-feedback');
const probStepsEl = document.getElementById('prob-steps');

const pdfIndCourseEl = document.getElementById('pdf-ind-course');
const pdfIndTopicEl = document.getElementById('pdf-ind-topic');
const pdfIndCountEl = document.getElementById('pdf-ind-count');
const pdfList1El = document.getElementById('pdf-list-1eso');
const pdfList2El = document.getElementById('pdf-list-2eso');
const pdfPreviewEl = document.getElementById('pdf-preview-container');

function updateStats(isCorrect) {
  state.total++;
  if (isCorrect) {
    state.correct++;
    state.streak++;
  } else {
    state.streak = 0;
  }
  statStreak.textContent = state.streak;
  statCorrect.textContent = state.correct;
  statTotal.textContent = state.total;
}

function renderTopicPills() {
  const topics = state.course === '1eso' ? TOPICS_1ESO : TOPICS_2ESO;
  const activeId = state.course === '1eso' ? state.topic1ESO : state.topic2ESO;

  algebraTopicsEl.innerHTML = topics
    .map(
      (t) =>
        `<button type="button" class="topic-pill ${t.id === activeId ? 'active' : ''}" data-topic="${t.id}">${t.label}</button>`
    )
    .join('');

  algebraTopicsEl.querySelectorAll('.topic-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.course === '1eso') state.topic1ESO = btn.dataset.topic;
      else state.topic2ESO = btn.dataset.topic;
      renderTopicPills();
      loadAlgebraExercise();
    });
  });
}

function renderAnswerInputs(container, exercise, prefix) {
  container.innerHTML = '';
  state.lastFocusedInput = null;

  if (exercise.answerType === 'number' || exercise.answerType === 'expression') {
    const labelText =
      exercise.answerType === 'number'
        ? exercise.inputLabel || 'Respuesta ='
        : 'Expresión =';
    const placeholder =
      exercise.answerType === 'expression' ? 'Ej: 3x² - 2x + 1' : 'Ej: 4 o 3/2';
    container.innerHTML = `
      <div class="input-group">
        <label for="${prefix}-in-0">${labelText}</label>
        <input type="text" id="${prefix}-in-0" placeholder="${placeholder}" autocomplete="off" />
      </div>
    `;
  } else if (exercise.answerType === 'two_roots') {
    container.innerHTML = `
      <div class="input-group">
        <label for="${prefix}-r1">x₁ =</label>
        <input type="text" id="${prefix}-r1" placeholder="Raíz 1" autocomplete="off" />
      </div>
      <div class="input-group">
        <label for="${prefix}-r2">x₂ =</label>
        <input type="text" id="${prefix}-r2" placeholder="Raíz 2" autocomplete="off" />
      </div>
      <label class="checkbox-label">
        <input type="checkbox" id="${prefix}-nosol" />
        Sin solución real
      </label>
    `;
  } else if (exercise.answerType === 'system') {
    container.innerHTML = `
      <div class="input-group">
        <label for="${prefix}-sx">x =</label>
        <input type="text" id="${prefix}-sx" placeholder="Valor de x" autocomplete="off" />
      </div>
      <div class="input-group">
        <label for="${prefix}-sy">y =</label>
        <input type="text" id="${prefix}-sy" placeholder="Valor de y" autocomplete="off" />
      </div>
    `;
  } else if (exercise.answerType === 'multi_number') {
    container.innerHTML = exercise.fields
      .map(
        (f, i) => `
      <div class="input-group">
        <label for="${prefix}-m-${i}">${f.label}</label>
        <input type="text" id="${prefix}-m-${i}" autocomplete="off" />
      </div>
    `
      )
      .join('');
  } else if (exercise.answerType === 'choice') {
    container.innerHTML = `
      <div class="choice-list">
        ${exercise.options
          .map(
            (opt, idx) => `
          <label class="choice-option">
            <input type="radio" name="${prefix}-choice" value="${idx}" />
            <span>${opt}</span>
          </label>
        `
          )
          .join('')}
      </div>
    `;
  }

  container.querySelectorAll('input[type="text"]').forEach((inp) => {
    inp.addEventListener('focus', () => {
      state.lastFocusedInput = inp;
    });
  });
  const firstText = container.querySelector('input[type="text"]');
  if (firstText) state.lastFocusedInput = firstText;
}

function readUserInput(container, exercise, prefix) {
  if (exercise.answerType === 'number' || exercise.answerType === 'expression') {
    return { value: document.getElementById(`${prefix}-in-0`)?.value || '' };
  }
  if (exercise.answerType === 'two_roots') {
    return {
      r1: document.getElementById(`${prefix}-r1`)?.value || '',
      r2: document.getElementById(`${prefix}-r2`)?.value || '',
      noSolution: Boolean(document.getElementById(`${prefix}-nosol`)?.checked),
    };
  }
  if (exercise.answerType === 'system') {
    return {
      x: document.getElementById(`${prefix}-sx`)?.value || '',
      y: document.getElementById(`${prefix}-sy`)?.value || '',
    };
  }
  if (exercise.answerType === 'multi_number') {
    return {
      values: exercise.fields.map(
        (_, i) => document.getElementById(`${prefix}-m-${i}`)?.value || ''
      ),
    };
  }
  if (exercise.answerType === 'choice') {
    const checked = container.querySelector(`input[name="${prefix}-choice"]:checked`);
    return { selectedIndex: checked ? parseInt(checked.value, 10) : null };
  }
  return {};
}

function renderStepsBox(boxEl, exercise) {
  boxEl.innerHTML = `
    <h4>Solución paso a paso</h4>
    <ol>
      ${exercise.steps.map((s) => `<li>${s}</li>`).join('')}
    </ol>
    <p style="margin:0.6rem 0 0"><strong>Respuesta final:</strong> ${exercise.answerDisplay}</p>
  `;
}

function loadAlgebraExercise() {
  const diff = algebraDiffEl.value;
  const topicId = state.course === '1eso' ? state.topic1ESO : state.topic2ESO;
  const ex =
    state.course === '1eso'
      ? generate1ESO(topicId, diff)
      : generate2ESO(topicId, diff);

  state.algebraExercise = ex;
  algebraBadgeEl.textContent = `${state.course === '1eso' ? '1º ESO' : '2º ESO'} · ${ex.topicLabel}`;
  algebraPromptEl.textContent = ex.prompt;
  algebraDisplayEl.innerHTML = ex.expressionHtml;

  if (ex.graphData) {
    algebraGraphEl.hidden = false;
    algebraGraphEl.innerHTML = renderSystemSvg(ex.graphData, false);
  } else {
    algebraGraphEl.hidden = true;
    algebraGraphEl.innerHTML = '';
  }

  algebraKeypadEl.hidden = ex.answerType === 'choice';
  if (algebraKeypadAlgEl) {
    algebraKeypadAlgEl.hidden = ex.answerType !== 'expression';
  }
  algebraFeedbackEl.hidden = true;
  algebraStepsEl.hidden = true;

  renderAnswerInputs(algebraInputsEl, ex, 'alg');
}

function loadProblemExercise() {
  const diff = probDiffEl.value;
  const ex =
    state.course === '1eso'
      ? generate1ESO('problemas', diff)
      : generate2ESO('problemas', diff);

  state.probExercise = ex;
  probCourseLabelEl.textContent = state.course === '1eso' ? '1º ESO' : '2º ESO';
  probBadgeEl.textContent = `${state.course === '1eso' ? '1º ESO' : '2º ESO'} · ${ex.topicLabel}`;
  probPromptEl.textContent = ex.prompt;
  probDisplayEl.innerHTML = ex.expressionHtml;

  probHintEl.hidden = true;
  probFeedbackEl.hidden = true;
  probStepsEl.hidden = true;

  renderAnswerInputs(probInputsEl, ex, 'prob');
}

// Event listeners: Course & Tabs
document.querySelectorAll('.course-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.course-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.course = btn.dataset.course;
    renderTopicPills();
    loadAlgebraExercise();
    loadProblemExercise();
  });
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.tab = btn.dataset.tab;
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.hidden = p.id !== `tab-${state.tab}`;
    });
  });
});

// Algebra actions
algebraDiffEl.addEventListener('change', loadAlgebraExercise);
document.getElementById('algebra-new-btn').addEventListener('click', loadAlgebraExercise);

// Modo Pizarra Digital
const boardModeBtn = document.getElementById('board-mode-btn');
if (boardModeBtn) {
  boardModeBtn.addEventListener('click', () => {
    document.body.classList.toggle('board-mode');
    boardModeBtn.classList.toggle('active');
  });
}

// Toggle teclado táctil
document.querySelectorAll('.btn-keypad-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    if (target) target.hidden = !target.hidden;
  });
});

// Teclado numérico/algebraico táctil (para Álgebra y Problemas)
document.querySelectorAll('.touch-keypad button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const isProb = Boolean(btn.closest('#prob-keypad'));
    const fallbackId = isProb ? 'prob-in-0' : 'alg-in-0';
    const container = isProb ? probInputsEl : algebraInputsEl;
    let inp = state.lastFocusedInput;
    if (!inp || !container.contains(inp)) {
      inp = document.getElementById(fallbackId) || container.querySelector('input[type="text"]');
    }
    if (!inp) return;

    const action = btn.dataset.action;
    if (action === 'backspace') {
      const start = inp.selectionStart ?? inp.value.length;
      const end = inp.selectionEnd ?? inp.value.length;
      if (start !== end) {
        inp.value = inp.value.slice(0, start) + inp.value.slice(end);
        inp.setSelectionRange(start, start);
      } else if (start > 0) {
        inp.value = inp.value.slice(0, start - 1) + inp.value.slice(start);
        inp.setSelectionRange(start - 1, start - 1);
      }
      inp.focus();
      return;
    }
    if (action === 'clear') {
      inp.value = '';
      inp.focus();
      return;
    }

    const val = btn.dataset.insert;
    if (val == null) return;
    const start = inp.selectionStart ?? inp.value.length;
    const end = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, start) + val + inp.value.slice(end);
    inp.focus();
    inp.setSelectionRange(start + val.length, start + val.length);
  });
});

document.getElementById('algebra-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const ex = state.algebraExercise;
  const userIn = readUserInput(algebraInputsEl, ex, 'alg');
  const ok = checkExerciseAnswer(ex, userIn);
  updateStats(ok);

  algebraFeedbackEl.hidden = false;
  algebraFeedbackEl.className = `feedback ${ok ? 'ok' : 'err'}`;
  algebraFeedbackEl.textContent = ok
    ? '¡Correcto! Muy bien resuelto.'
    : 'No es correcto todavía. Revisa tus cálculos o pulsa «Solución paso a paso».';

  if (ok && ex.graphData) {
    algebraGraphEl.innerHTML = renderSystemSvg(ex.graphData, true);
  }
});

document.getElementById('algebra-steps-btn').addEventListener('click', () => {
  const ex = state.algebraExercise;
  if (algebraStepsEl.hidden) {
    renderStepsBox(algebraStepsEl, ex);
    algebraStepsEl.hidden = false;
    if (ex.graphData) {
      algebraGraphEl.innerHTML = renderSystemSvg(ex.graphData, true);
    }
  } else {
    algebraStepsEl.hidden = true;
  }
});

// Problem actions
probDiffEl.addEventListener('change', loadProblemExercise);
document.getElementById('prob-new-btn').addEventListener('click', loadProblemExercise);

document.getElementById('prob-hint-btn').addEventListener('click', () => {
  const ex = state.probExercise;
  if (probHintEl.hidden) {
    probHintEl.textContent = ex.hint || 'Identifica la incógnita y traduce cada frase a lenguaje algebraico.';
    probHintEl.hidden = false;
  } else {
    probHintEl.hidden = true;
  }
});

document.getElementById('prob-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const ex = state.probExercise;
  const userIn = readUserInput(probInputsEl, ex, 'prob');
  const ok = checkExerciseAnswer(ex, userIn);
  updateStats(ok);

  probFeedbackEl.hidden = false;
  probFeedbackEl.className = `feedback ${ok ? 'ok' : 'err'}`;
  probFeedbackEl.textContent = ok
    ? '¡Exacto! Problema resuelto correctamente.'
    : 'Respuesta incorrecta. Puedes usar la «Pista» o ver la «Solución paso a paso».';
});

document.getElementById('prob-steps-btn').addEventListener('click', () => {
  const ex = state.probExercise;
  if (probStepsEl.hidden) {
    renderStepsBox(probStepsEl, ex);
    probStepsEl.hidden = false;
  } else {
    probStepsEl.hidden = true;
  }
});

// PDF Generator UI
function populatePdfTopics() {
  const course = pdfIndCourseEl.value;
  const list = course === '1eso' ? ALL_PDF_TOPICS_1ESO : ALL_PDF_TOPICS_2ESO;
  pdfIndTopicEl.innerHTML = list
    .map((t) => `<option value="${t.id}">${t.label}</option>`)
    .join('');
}

function renderCombinedChecklists() {
  const renderList = (container, topics, course) => {
    container.innerHTML = topics
      .map(
        (t) => `
      <div class="topic-check-row">
        <label>
          <input type="checkbox" class="pdf-comb-check" data-course="${course}" data-topic="${t.id}" data-label="${t.label}" />
          <span>${t.label}</span>
        </label>
        <input type="number" class="pdf-comb-count" min="1" max="15" value="3" aria-label="Cantidad de ${t.label}" />
      </div>
    `
      )
      .join('');
  };
  renderList(pdfList1El, ALL_PDF_TOPICS_1ESO, '1eso');
  renderList(pdfList2El, ALL_PDF_TOPICS_2ESO, '2eso');
}

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.pdfMode = btn.dataset.pdfMode;
    document.getElementById('pdf-individual-box').hidden = state.pdfMode !== 'individual';
    document.getElementById('pdf-combined-box').hidden = state.pdfMode !== 'combinado';
  });
});

pdfIndCourseEl.addEventListener('change', populatePdfTopics);

document.getElementById('pdf-sel-1eso').addEventListener('click', () => {
  pdfList1El.querySelectorAll('.pdf-comb-check').forEach((c) => (c.checked = true));
});
document.getElementById('pdf-sel-2eso').addEventListener('click', () => {
  pdfList2El.querySelectorAll('.pdf-comb-check').forEach((c) => (c.checked = true));
});
document.getElementById('pdf-sel-clear').addEventListener('click', () => {
  document.querySelectorAll('.pdf-comb-check').forEach((c) => (c.checked = false));
});

function getPdfSelections() {
  if (state.pdfMode === 'individual') {
    const course = pdfIndCourseEl.value;
    const topicId = pdfIndTopicEl.value;
    const topicLabel = pdfIndTopicEl.options[pdfIndTopicEl.selectedIndex]?.text || topicId;
    const count = Math.max(1, Math.min(30, parseInt(pdfIndCountEl.value, 10) || 6));
    return [{ course, topicId, topicLabel, count }];
  }

  const selections = [];
  document.querySelectorAll('.topic-check-row').forEach((row) => {
    const chk = row.querySelector('.pdf-comb-check');
    const cnt = row.querySelector('.pdf-comb-count');
    if (chk && chk.checked) {
      selections.push({
        course: chk.dataset.course,
        topicId: chk.dataset.topic,
        topicLabel: chk.dataset.label,
        count: Math.max(1, Math.min(15, parseInt(cnt.value, 10) || 3)),
      });
    }
  });
  return selections;
}

function getPdfOptions() {
  return {
    title: document.getElementById('pdf-title').value.trim(),
    subtitle: document.getElementById('pdf-subtitle').value.trim(),
    difficulty: document.getElementById('pdf-difficulty').value,
    includeSolutions: document.getElementById('pdf-inc-solutions').checked,
    includeSteps: document.getElementById('pdf-inc-steps').checked,
  };
}

function generatePreviewSections() {
  const selections = getPdfSelections();
  if (selections.length === 0) {
    alert('Selecciona al menos un contenido para generar la ficha.');
    return null;
  }
  const opts = getPdfOptions();
  const sections = buildWorksheetItems(selections, opts.difficulty);
  state.lastSections = sections;
  pdfPreviewEl.innerHTML = renderWorksheetPreviewHtml(sections, opts);
  return { sections, opts };
}

document.getElementById('pdf-preview-btn').addEventListener('click', generatePreviewSections);

document.getElementById('pdf-download-btn').addEventListener('click', () => {
  const data = generatePreviewSections();
  if (!data) return;
  downloadWorksheetPdf(data.sections, data.opts);
});

document.getElementById('pdf-print-btn').addEventListener('click', () => {
  if (!state.lastSections) {
    const res = generatePreviewSections();
    if (!res) return;
  }
  window.print();
});

// Init
renderTopicPills();
loadAlgebraExercise();
loadProblemExercise();
populatePdfTopics();
renderCombinedChecklists();

})();

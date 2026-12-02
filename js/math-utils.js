// Utilidades matemáticas, formateo y comprobación de respuestas para 1º y 2º ESO

export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randNonZero(min, max) {
  let v = 0;
  while (v === 0) v = randInt(min, max);
  return v;
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

export function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

export function simplifyFrac(num, den) {
  if (den === 0) return { num: 0, den: 1 };
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function fracToText(num, den = 1) {
  const f = simplifyFrac(num, den);
  if (f.den === 1) return `${f.num}`;
  return `${f.num}/${f.den}`;
}

export function fracToHtml(num, den = 1) {
  const f = simplifyFrac(num, den);
  if (f.den === 1) return `${f.num}`;
  const sign = f.num < 0 ? '-' : '';
  return `${sign}<span class="frac"><span class="frac-num">${Math.abs(f.num)}</span><span class="frac-den">${f.den}</span></span>`;
}

// Formatea un polinomio dado como mapa { grado: coef } en texto o HTML
export function formatPoly(coeffsMap, variable = 'x', asHtml = true) {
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
export function formatLinear(a, b, variable = 'x') {
  return formatPoly({ 1: a, 0: b }, variable, false);
}

// Limpia texto para PDF con fuentes estándar WinAnsi (evita caracteres no soportados)
export function sanitizeForPdf(str) {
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
export function parseNumberInput(raw) {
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

export function checkNumberAnswer(rawInput, expectedValue) {
  const val = parseNumberInput(rawInput);
  if (val === null) return false;
  return Math.abs(val - expectedValue) < 1e-4;
}

export function checkTwoRoots(in1, in2, expectedRoots) {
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

export function checkAlgebraicExpression(rawInput, expectedExpr, options = {}) {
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
export function mathTextToHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/\^(\d+)/g, '<sup>$1</sup>')
    .replace(/²/g, '<sup>2</sup>')
    .replace(/³/g, '<sup>3</sup>');
}

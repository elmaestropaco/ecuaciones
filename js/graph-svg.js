// Generador de plano cartesiano SVG y Canvas para "Resolución gráfica de sistemas"

export function renderSystemSvg(graphData, showSolutionPoint = false) {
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
export function renderSystemToDataUrl(graphData) {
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

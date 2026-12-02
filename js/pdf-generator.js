import { generate1ESO } from './generators-1eso.js';
import { generate2ESO } from './generators-2eso.js';
import { sanitizeForPdf } from './math-utils.js';
import { renderSystemSvg, renderSystemToDataUrl } from './graph-svg.js';

export function buildWorksheetItems(selections, difficulty = 'medio') {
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

export function renderWorksheetPreviewHtml(sections, options) {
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

export function downloadWorksheetPdf(sections, options) {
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

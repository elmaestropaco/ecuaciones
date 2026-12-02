import { TOPICS_1ESO, generate1ESO } from './generators-1eso.js';
import { TOPICS_2ESO, generate2ESO } from './generators-2eso.js';
import { checkExerciseAnswer } from './answer-checker.js';
import { renderSystemSvg } from './graph-svg.js';
import {
  buildWorksheetItems,
  renderWorksheetPreviewHtml,
  downloadWorksheetPdf,
} from './pdf-generator.js';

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

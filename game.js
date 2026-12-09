const cases = [
  {
    number: '07',
    titles: ['Psicosis', 'Psycho'],
    description: 'Una mujer que huye con dinero robado se hospeda en un motel administrado por un joven cuya relación con su madre es particularmente inquietante.',
    error: 'Identificación incorrecta. Esperábamos algo más de ti.'
  },
  {
    number: '05',
    titles: ['Interestelar', 'Interstellar'],
    description: 'Un padre emprende un viaje del que podría regresar siendo más joven que su propia hija, mientras intenta garantizar la supervivencia de la humanidad.',
    error: 'Observa los detalles. Vuelve a intentarlo.'
  },
  {
    number: '10',
    titles: ['Oppenheimer'],
    description: 'Un científico logra cambiar el curso de una guerra, pero deberá convivir con las consecuencias de su propio descubrimiento.',
    error: 'Una deducción equivocada puede tener consecuencias. Inténtalo nuevamente.'
  }
];

const evidence = [
  {
    number: '02',
    titles: ['Avatar'],
    image: 'images/evidence-02.jpg',
    description: 'Dos figuras atraviesan un bosque nocturno iluminado por la vegetación.',
    hint: 'La vegetación emite su propia luz. Fíjate en las proporciones de las figuras.',
    success: 'Origen identificado. Expediente recuperado.',
    error: 'Una imagen puede contener más información de la que parece. Observa nuevamente.'
  },
  {
    number: '03',
    titles: ['Rocky'],
    image: 'images/evidence-03.jpg',
    description: 'Un hombre con ropa gris de entrenamiento corre por Filadelfia.',
    hint: 'La carrera forma parte de un entrenamiento para un combate de boxeo.',
    success: 'Identificación confirmada. Tus capacidades de observación parecen prometedoras.',
    error: 'Identificación incorrecta. Concéntrate en los detalles.'
  },
  {
    number: '11',
    titles: ['Django Unchained', 'Django', 'Django sin cadenas', 'Django desencadenado'],
    image: 'images/evidence-11.jpg',
    description: 'Un hombre lleva un traje azul de época en un paraje arbolado.',
    hint: 'El vestuario y el paisaje sitúan la escena en el sur de Estados Unidos del siglo XIX.',
    success: 'Última evidencia identificada. Análisis completado.',
    error: 'Las apariencias pueden engañar. Vuelve a examinar la evidencia.'
  }
];

const recordings = [
  {
    number: '04',
    titles: ['Terminator 2', 'Terminator 2 Judgment Day', 'Terminator 2 El juicio final', 'Terminator 2 El día del juicio final', 'T2'],
    audio: 'audio/recording-04.mp3',
    description: '«Hasta la vista, baby».',
    success: 'Coincidencia confirmada. Grabación identificada y expediente recuperado.',
    error: 'La memoria puede ser engañosa. Escucha nuevamente.'
  },
  {
    number: '08',
    titles: ['Apolo 13', 'Apollo 13', 'Apolo XIII', 'Apollo XIII'],
    audio: 'audio/recording-08.mp3',
    description: '«Houston, tenemos un problema».',
    success: 'Procedencia verificada. Segundo expediente recuperado.',
    error: 'Identificación incorrecta. Presta atención al contexto de la conversación.'
  },
  {
    number: '12',
    titles: ['Indiana Jones y la última cruzada', 'Indiana Jones and the Last Crusade', 'Indiana Jones la última cruzada', 'Indiana Jones Last Crusade', 'Indiana Jones 3', 'Indiana Jones III', 'La última cruzada', 'The Last Crusade'],
    audio: 'audio/recording-12.mp3',
    description: '«Has elegido sabiamente».',
    partialTitle: 'Indiana Jones',
    partialError: 'Has identificado al protagonista, pero necesitamos que seas más preciso. ¿A qué película pertenece la grabación?',
    success: 'Has elegido sabiamente. Última grabación identificada. Análisis de inteligencia completado.',
    error: 'Una elección equivocada puede tener consecuencias. Escucha nuevamente.'
  }
];

const byId = (id) => document.getElementById(id);
const form = byId('answer-form');
const answer = byId('answer');
const feedback = byId('feedback');
const verify = byId('verify');
const advance = byId('advance');
const evidencePrint = byId('evidence-print');
const evidenceImage = byId('evidence-image');
const evidenceHint = byId('evidence-hint');
const board = document.querySelector('.board');
const trial = document.body.dataset.trial ?? 'I';
const activeFiles = { I: cases, II: evidence, III: recordings }[trial];
const kind = { I: 'Expediente', II: 'Evidencia', III: 'Grabación' }[trial];
const player = trial === 'III' ? createRecorder() : null;
let caseIndex = 0;
let solved = false;

function showScreen(id, step) {
  const screen = byId(id);
  if (trial === 'II') {
    evidencePrint.hidden = id !== 'case';
    board.hidden = id === 'case';
  }
  if (player) {
    player.panel.hidden = id !== 'case';
    board.hidden = id === 'case';
    if (id !== 'case') player.stop();
  }
  document.querySelector('.screen.current').classList.remove('current');
  document.querySelectorAll('.screen').forEach((section) => {
    section.hidden = section !== screen;
  });
  // Restart the transition when the shared case screen displays a new file.
  void screen.offsetWidth;
  screen.classList.add('current');
  byId('step').textContent = String(step).padStart(2, '0') + ' / 06';
  screen.querySelector('h1').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function showCase() {
  const file = activeFiles[caseIndex];
  solved = false;
  byId('case-order').textContent = kind.toUpperCase() + ' ' + (caseIndex + 1) + ' DE ' + activeFiles.length;
  byId('case-title').textContent = kind + ' ' + file.number;
  if (player) {
    player.load(file);
  } else if (trial === 'II') {
    evidenceHint.open = false;
    evidenceImage.src = file.image;
    evidenceImage.alt = file.description;
    byId('evidence-label').textContent = 'EVIDENCIA ' + file.number;
    byId('hint-text').textContent = file.hint;
  } else {
    byId('case-description').textContent = '«' + file.description + '»';
  }
  form.reset();
  answer.readOnly = false;
  answer.removeAttribute('aria-invalid');
  feedback.textContent = '';
  feedback.className = 'feedback';
  verify.hidden = false;
  advance.hidden = true;
  advance.textContent = 'Ver evaluación';
  if (caseIndex < activeFiles.length - 1) {
    advance.textContent = 'Abrir siguiente ' + kind.toLowerCase();
  }
  showScreen('case', caseIndex + 3);
}

function normalizeTitle(title) {
  return title.normalize('NFD').toLowerCase().replace(/[\p{M}\p{P}\s]/gu, '');
}

byId('accept').addEventListener('click', () => showScreen('mission', 2));
byId('open-cases').addEventListener('click', showCase);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (solved) return;

  const file = activeFiles[caseIndex];
  const response = normalizeTitle(answer.value);
  solved = file.titles.some((title) => normalizeTitle(title) === response);
  if (!solved) {
    feedback.className = 'feedback error';
    feedback.textContent = file.partialTitle && normalizeTitle(file.partialTitle) === response
      ? file.partialError
      : file.error;
    answer.setAttribute('aria-invalid', 'true');
    answer.focus();
    answer.select();
    return;
  }

  answer.removeAttribute('aria-invalid');
  answer.readOnly = true;
  feedback.className = 'feedback success';
  feedback.textContent = file.success ?? 'Identificación confirmada. Expediente recuperado.';
  verify.hidden = true;
  advance.hidden = false;
  advance.focus();
});

advance.addEventListener('click', () => {
  if (!solved) return;
  caseIndex += 1;
  if (caseIndex < activeFiles.length) {
    showCase();
    return;
  }

  solved = false;
  const folders = activeFiles.map((file) => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    const title = document.createElement('strong');
    label.textContent = 'EXPEDIENTE ' + file.number;
    title.textContent = file.titles[0];
    item.append(label, title);
    return item;
  });
  byId('recovered').replaceChildren(...folders);
  showScreen('evaluation', 6);
});

function downloadFiles(files, trial, filename) {
  const entries = files.map((file) => (
    'Expediente ' + file.number + ' — ' + file.titles[0] + '\r\n' + file.description
  ));
  const content = ['PROTOCOLO SÖZE — PRUEBA ' + trial, ...entries].join('\r\n\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

byId('download-cases').addEventListener('click', () => {
  const suffix = trial === 'I' ? '' : '-prueba-' + trial.toLowerCase();
  const filename = 'protocolo-soze-expedientes' + suffix + '.txt';
  downloadFiles(activeFiles, trial, filename);
});

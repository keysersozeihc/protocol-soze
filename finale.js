function createFinale(showScreen) {
  const terminal = byId('cipher-terminal');
  const cipherStatus = byId('cipher-status');
  const cipherCount = byId('cipher-count');
  const complete = byId('cipher-complete');
  const skip = byId('skip-typing');
  const close = byId('close-connection');
  const reread = byId('reread-letter');
  const lastLine = byId('last-line');
  const revelation = byId('revelation');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const paragraphs = Array.from(byId('final-letter-text').querySelectorAll('p'), (element) => ({
    element,
    text: element.textContent
  }));
  let typingFrame;
  let closingTimer;
  let exitTimer;

  function load(file, index, total) {
    byId('cipher-label').textContent = 'MSG-0' + file.number;
    cipherStatus.textContent = 'PENDIENTE DE DESCIFRADO';
    cipherCount.textContent = index + ' de ' + total + ' mensajes descifrados';
    terminal.dataset.state = 'pending';
    complete.hidden = true;
    const symbols = file.symbols.map((symbol, position) => {
      const span = document.createElement('span');
      span.textContent = symbol;
      span.style.setProperty('--delay', position * 140 + 'ms');
      return span;
    });
    byId('cipher-symbols').replaceChildren(...symbols);
  }

  function validate(solved, index, total) {
    terminal.dataset.state = 'processing';
    void terminal.offsetWidth;
    terminal.dataset.state = solved ? 'decoded' : 'retry';
    if (!solved) return;

    cipherStatus.textContent = 'DESCIFRADO';
    cipherCount.textContent = (index + 1) + ' de ' + total + ' mensajes descifrados';
    if (index + 1 === total) {
      terminal.dataset.state = 'complete';
      complete.hidden = false;
    }
  }

  function endConnection() {
    clearTimeout(closingTimer);
    lastLine.hidden = true;
    reread.hidden = true;
    showScreen('connection-ended', 7);
    exitTimer = setTimeout(() => {
      lastLine.hidden = false;
      reread.hidden = false;
    }, 2500);
  }

  function showFullLetter(autoClose) {
    cancelAnimationFrame(typingFrame);
    paragraphs.forEach(({ element, text }) => {
      element.textContent = text;
      element.hidden = false;
    });
    if (document.activeElement === skip) byId('final-letter-title').focus({ preventScroll: true });
    skip.hidden = true;
    revelation.hidden = false;
    close.hidden = false;
    if (autoClose) closingTimer = setTimeout(endConnection, 30000);
  }

  function openLetter(replay) {
    clearTimeout(exitTimer);
    showScreen('final-letter', 7);
    if (replay || reducedMotion.matches) {
      showFullLetter(!replay);
      return;
    }

    paragraphs.forEach(({ element }) => {
      element.textContent = '';
      element.hidden = true;
    });
    skip.hidden = false;
    let startedAt;
    let paragraphIndex = 0;
    let consumed = 0;

    function type(now) {
      startedAt ??= now;
      const visibleCharacters = Math.floor((now - startedAt) / 10) + 1;
      while (paragraphIndex < paragraphs.length) {
        const { element, text } = paragraphs[paragraphIndex];
        const length = visibleCharacters - consumed;
        if (length <= 0) break;
        element.hidden = false;
        element.textContent = text.slice(0, length);
        if (length < text.length) break;
        consumed += text.length;
        paragraphIndex += 1;
      }
      if (paragraphIndex === paragraphs.length) {
        showFullLetter(true);
      } else {
        typingFrame = requestAnimationFrame(type);
      }
    }

    typingFrame = requestAnimationFrame(type);
  }

  byId('open-final-letter').addEventListener('click', () => openLetter(false));
  skip.addEventListener('click', () => showFullLetter(true));
  close.addEventListener('click', endConnection);
  reread.addEventListener('click', () => openLetter(true));

  return { terminal, load, validate };
}

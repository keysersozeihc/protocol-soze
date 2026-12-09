function createRecorder() {
  const panel = document.getElementById('recorder');
  const label = document.getElementById('recording-label');
  const audio = document.getElementById('recording-audio');
  const play = document.getElementById('play-recording');
  const reset = document.getElementById('reset-recording');
  const seek = document.getElementById('recording-seek');
  const volume = document.getElementById('recording-volume');
  const elapsed = document.getElementById('elapsed');
  const duration = document.getElementById('duration');
  const status = document.getElementById('recording-status');
  const waveform = document.getElementById('waveform');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bars = Array.from({ length: 32 }, () => document.createElement('span'));
  waveform.append(...bars);
  let context;
  let analyser;
  let frequencies;
  let frame = 0;

  function formatTime(seconds) {
    const wholeSeconds = Math.floor(seconds);
    return Math.floor(wholeSeconds / 60) + ':' + String(wholeSeconds % 60).padStart(2, '0');
  }

  function syncPosition() {
    const ready = Number.isFinite(audio.duration) && audio.duration > 0 && !audio.error;
    seek.disabled = !ready;
    reset.disabled = !ready;
    seek.max = ready ? audio.duration : 0;
    seek.value = ready ? audio.currentTime : 0;
    elapsed.textContent = formatTime(ready ? audio.currentTime : 0);
    duration.textContent = formatTime(ready ? audio.duration : 0);
  }

  function draw(time) {
    if (audio.paused || audio.ended || reducedMotion.matches) return;
    if (analyser) analyser.getByteFrequencyData(frequencies);
    bars.forEach((bar, index) => {
      const level = analyser
        ? frequencies[index] / 255
        : .35 + .27 * Math.sin(time / 140 + index * 1.35);
      bar.style.transform = 'scaleY(' + (.08 + .92 * level) + ')';
    });
    frame = requestAnimationFrame(draw);
  }

  function syncPlayback() {
    const playing = !audio.paused && !audio.ended;
    play.textContent = playing ? 'Pausar' : 'Reproducir';
    cancelAnimationFrame(frame);
    if (playing && !reducedMotion.matches) {
      frame = requestAnimationFrame(draw);
    } else {
      bars.forEach((bar) => bar.style.removeProperty('transform'));
    }
  }

  function enableAnalyser() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    // Audio from file:// may play normally but be silenced by a media source node.
    if (!AudioContext || !['http:', 'https:'].includes(location.protocol)) return;
    if (!context) {
      context = new AudioContext();
      const meter = context.createAnalyser();
      meter.fftSize = 256;
      meter.connect(context.destination);
      context.createMediaElementSource(audio).connect(meter);
      frequencies = new Uint8Array(meter.frequencyBinCount);
      analyser = meter;
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function report(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function stop() {
    audio.pause();
    if (audio.readyState > 0) audio.currentTime = 0;
    syncPlayback();
    syncPosition();
  }

  function load(file) {
    stop();
    label.textContent = 'REC-0' + file.number;
    report('');
    audio.src = file.audio;
    audio.load();
    syncPosition();
  }

  play.addEventListener('click', () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    report('');
    try {
      enableAnalyser();
    } catch {
      // Keep the standard audio player and decorative meter available.
    }
    audio.play().catch((error) => {
      if (error.name !== 'AbortError') {
        report(audio.error
          ? 'Grabación no disponible. Comprueba que el archivo de audio esté en su carpeta.'
          : 'No se pudo iniciar la reproducción. Vuelve a intentarlo.');
      }
    });
  });
  reset.addEventListener('click', () => {
    audio.currentTime = 0;
    syncPosition();
  });
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    syncPosition();
  });
  volume.addEventListener('input', () => {
    audio.volume = Number(volume.value);
  });
  ['loadedmetadata', 'durationchange', 'timeupdate'].forEach((event) => {
    audio.addEventListener(event, syncPosition);
  });
  ['play', 'pause', 'ended'].forEach((event) => {
    audio.addEventListener(event, syncPlayback);
  });
  audio.addEventListener('error', () => {
    syncPlayback();
    syncPosition();
    report('Grabación no disponible. Comprueba que el archivo de audio esté en su carpeta.');
  });
  window.addEventListener('pagehide', stop);

  return { panel, load, stop };
}

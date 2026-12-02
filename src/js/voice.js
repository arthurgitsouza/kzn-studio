// Depoimento em áudio no estilo de mensagem de voz do WhatsApp: tocar/pausar, ondas que acompanham, arrastar para avançar, velocidade e transcrição.
const fmt = (s) => {
  s = Math.max(0, Math.round(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function initVoice() {
  document.querySelectorAll('[data-voice]').forEach(setup);
  document.querySelectorAll('.voice__tbtn').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const label = btn.querySelector('span');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      label.textContent = open ? 'Ocultar transcrição' : 'Ver transcrição';
    });
  });
}

function setup(root) {
  const audio = root.querySelector('audio');
  const play = root.querySelector('.voice__play');
  const wave = root.querySelector('.voice__wave');
  const time = root.querySelector('.voice__time');
  const speed = root.querySelector('.voice__speed');
  const peaks = root.dataset.peaks.split(',').map(Number);
  let duration = Number(root.dataset.duration) || 0;

  const bars = peaks.map((p) => {
    const i = document.createElement('i');
    i.style.height = `${Math.max(12, p)}%`;
    wave.appendChild(i);
    return i;
  });
  const knob = document.createElement('span');
  knob.className = 'voice__knob';
  wave.appendChild(knob);

  const paint = () => {
    const t = audio.currentTime || 0;
    const r = duration ? Math.min(1, t / duration) : 0;
    const on = Math.round(r * bars.length);
    bars.forEach((b, i) => b.classList.toggle('is-on', i < on));
    knob.style.left = `${r * 100}%`;
    const playing = !audio.paused;
    time.textContent = playing || t > 0 ? fmt(t) : fmt(duration);
    wave.setAttribute('aria-valuenow', String(Math.round(t)));
    wave.setAttribute('aria-valuetext', `${fmt(t)} de ${fmt(duration)}`);
  };
  let raf = 0;
  const loop = () => {
    paint();
    if (!audio.paused) raf = requestAnimationFrame(loop);
  };

  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) duration = audio.duration;
    wave.setAttribute('aria-valuemax', String(Math.round(duration)));
    paint();
  });
  audio.addEventListener('play', () => {
    root.classList.add('is-playing', 'is-heard');
    play.setAttribute('aria-label', 'Pausar o áudio');
    document.querySelectorAll('[data-voice] audio').forEach((a) => a !== audio && a.pause());
    cancelAnimationFrame(raf);
    loop();
  });
  audio.addEventListener('pause', () => {
    root.classList.remove('is-playing');
    play.setAttribute('aria-label', 'Ouvir o áudio');
    paint();
  });
  audio.addEventListener('ended', () => {
    audio.currentTime = 0;
    paint();
  });

  play.addEventListener('click', () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));

  const seekTo = (clientX) => {
    const rect = wave.getBoundingClientRect();
    const r = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    if (duration) audio.currentTime = r * duration;
    paint();
  };
  wave.addEventListener('pointerdown', (e) => {
    wave.setPointerCapture(e.pointerId);
    seekTo(e.clientX);
    const move = (ev) => seekTo(ev.clientX);
    const up = () => {
      wave.removeEventListener('pointermove', move);
      wave.removeEventListener('pointerup', up);
      wave.removeEventListener('pointercancel', up);
    };
    wave.addEventListener('pointermove', move);
    wave.addEventListener('pointerup', up);
    wave.addEventListener('pointercancel', up);
  });
  wave.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 5, ArrowLeft: -5, ArrowUp: 5, ArrowDown: -5 }[e.key];
    if (step) {
      e.preventDefault();
      audio.currentTime = Math.min(duration, Math.max(0, audio.currentTime + step));
      paint();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      play.click();
    }
  });

  const rates = [1, 1.5, 2];
  speed.addEventListener('click', () => {
    const next = rates[(rates.indexOf(audio.playbackRate) + 1) % rates.length] || 1;
    audio.playbackRate = next;
    speed.textContent = `${String(next).replace('.', ',')}×`;
  });

  paint();
}

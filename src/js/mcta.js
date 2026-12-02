// Celular: barra de CTA fixa no rodapé da tela.
// Aparece depois que a capa sai da tela e some quando o formulário (ou o rodapé) está visível.
export function initMobileCta() {
  const bar = document.getElementById('mcta');
  const hero = document.querySelector('.hero');
  const form = document.getElementById('contato');
  const footer = document.querySelector('.footer');
  if (!bar || !hero || !('IntersectionObserver' in window)) return;
  bar.hidden = false;

  const seen = new Map();
  const update = () => {
    const show = seen.get(hero) === false && !seen.get(form) && !seen.get(footer);
    bar.classList.toggle('is-on', show);
    bar.toggleAttribute('inert', !show);
  };
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      update();
    },
    { threshold: 0 },
  );
  [hero, form, footer].filter(Boolean).forEach((el) => io.observe(el));
  bar.toggleAttribute('inert', true);
}

// Logos de clientes: no celular (sem hover) o toque abre o segmento da marca; tocar de novo ou fora fecha.
export function initClients() {
  const list = document.querySelector('.clients');
  if (!list) return;
  const items = [...list.querySelectorAll('.client')];
  const close = (except) => items.forEach((el) => el !== except && el.classList.remove('is-open'));

  list.addEventListener('click', (e) => {
    if (matchMedia('(hover: hover)').matches) return;
    const item = e.target.closest('.client');
    if (!item) return;
    close(item);
    item.classList.toggle('is-open');
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.clients')) close();
  });
  list.addEventListener('keydown', (e) => {
    const item = e.target.closest('.client');
    if (item && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      close(item);
      item.classList.toggle('is-open');
    }
  });
}

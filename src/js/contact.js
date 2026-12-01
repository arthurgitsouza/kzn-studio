// Liga contatos e rastreamento a partir de src/config.js.
// O HTML nunca tem número/@/e-mail: só data-wa, data-ig, data-mail, data-portfolio.

export function waUrl(config, text) {
  const n = String(config.whatsapp.number).replace(/\D/g, '');
  const msg = encodeURIComponent(text ?? config.whatsapp.message);
  return `https://wa.me/${n}?text=${msg}`;
}

function setLink(el, href) {
  if (href) {
    el.setAttribute('href', href);
    return true;
  }
  // Não configurado: não deixa link quebrado — leva ao formulário.
  el.setAttribute('href', '#contato');
  el.removeAttribute('target');
  el.removeAttribute('rel');
  el.dataset.unset = 'true';
  const quick = el.closest('.channels li');
  if (quick) quick.hidden = true;
  return false;
}

export function applyConfig(config) {
  document.body.classList.toggle('show-ph', !!config.showPlaceholders);

  document.querySelectorAll('[data-wa]').forEach((a) => setLink(a, waUrl(config, a.dataset.waText)));
  document.querySelectorAll('[data-ig]').forEach((a) => setLink(a, config.instagram));
  document.querySelectorAll('[data-mail]').forEach((a) => setLink(a, config.email ? `mailto:${config.email}` : ''));
  document.querySelectorAll('[data-portfolio]').forEach((a) => setLink(a, config.portfolio));
  // Seção marcada com data-hide-if-empty que só tem blocos de exemplo: some inteira (e os links para ela),
  // em vez de mostrar um título solto. Quando entrar conteúdo real (sem data-pending), ela volta sozinha.
  if (!config.showPlaceholders) {
    document.querySelectorAll('[data-hide-if-empty]').forEach((sec) => {
      const blocks = [...sec.querySelectorAll('ul, ol, figure, blockquote')].filter((el) => !el.closest('[data-pending]'));
      if (blocks.length) return;
      sec.hidden = true;
      document.querySelectorAll(`a[href="#${sec.id}"]`).forEach((a) => ((a.closest('li') || a).hidden = true));
    });
  }
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  // Só rastreia no site publicado: no servidor de desenvolvimento (npm run dev) não manda visita falsa para o Pixel/GTM do cliente
  // Também não roda em prévias (Vercel, Cloudflare, localhost): só no domínio oficial definido em siteUrl.
  if (!import.meta.env?.DEV && isProductionHost(config)) injectTracking(config.tracking || {});

  if (import.meta.env?.DEV && /^5598?0+$/.test(String(config.whatsapp.number))) {
    console.info('[KZN] WhatsApp ainda é o número de exemplo — troque em src/config.js');
  }
}

function isProductionHost(config) {
  try {
    const prod = new URL(config.siteUrl).hostname.replace(/^www\./, '');
    return location.hostname.replace(/^www\./, '') === prod;
  } catch {
    return false;
  }
}

function injectTracking({ gtmId, ga4Id, metaPixelId }) {
  // Os scripts de terceiros (GTM, Meta) só são baixados depois que a página terminou de carregar e o navegador está ocioso.
  // Os eventos já ficam na fila (dataLayer e fbq), então um envio de formulário rápido não perde o lead.
  const later = (fn) => {
    const run = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500));
    if (document.readyState === 'complete') run();
    else window.addEventListener('load', run, { once: true });
  };
  const add = (src) =>
    later(() => {
      const s = document.createElement('script');
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    });
  window.dataLayer = window.dataLayer || [];

  if (gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    add(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
  }
  if (ga4Id) {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', ga4Id);
    add(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`);
  }
  if (metaPixelId) {
    const f = window;
    if (!f.fbq) {
      const n = (f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      });
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      add('https://connect.facebook.net/en_US/fbevents.js');
    }
    window.fbq('init', metaPixelId);
    window.fbq('track', 'PageView');
  }
}

export function trackLead() {
  try {
    window.dataLayer?.push({ event: 'generate_lead', form: 'kzn-lead' });
    window.gtag?.('event', 'generate_lead');
    window.fbq?.('track', 'Lead');
  } catch {
    /* rastreamento nunca pode quebrar o envio */
  }
}

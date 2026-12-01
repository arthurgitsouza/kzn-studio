import '@fontsource/poppins/latin-300.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import 'lenis/dist/lenis.css';
import './styles/tokens.css';
import './styles/components.css';
import './styles/sections.css';
import './styles/v2.css';

import { config } from './config.js';
import { applyConfig } from './js/contact.js';
import { splitHeadings } from './js/split.js';
import { initPreloader } from './js/preloader.js';
import { initHeader } from './js/header.js';
import { initFaq } from './js/faq.js';
import { initForm } from './js/form.js';
import { initAnchors } from './js/anchors.js';
import { initCaseVideo } from './js/media.js';
import { initTeam } from './js/team.js';
import { initMobileCta } from './js/mcta.js';
import { initClients } from './js/clients.js';
import { initVoice } from './js/voice.js';

const root = document.documentElement;
const motion = root.classList.contains('motion'); // definido no <head>: false se prefers-reduced-motion

applyConfig(config);
initHeader();
initFaq();
initForm(config);
initAnchors();
initCaseVideo(config);
initTeam();
initMobileCta();
initClients();
initVoice();

if (motion) {
  splitHeadings();
  const ready = initPreloader();
  import('./js/motion.js')
    .then((m) => m.initMotion({ ready }))
    .catch((err) => {
      // Se o movimento falhar por qualquer motivo, a página inteira aparece sem animação.
      console.error('[KZN] movimento indisponível:', err);
      root.classList.add('failsafe');
      root.classList.remove('is-loading');
    });
}

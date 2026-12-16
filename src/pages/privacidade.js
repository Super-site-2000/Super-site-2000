/**
 * Privacidade & Termos de Utilização — CCS 2027
 * Gere o botão de limpeza explícita dos dados guardados em localStorage.
 */
import { initLayout } from '../components/layout.js';
import { getLang, onLangChange, ui } from '../i18n/translations.js';

initLayout();

const PROJECT_STORAGE_KEYS = [
  'ccs2027_saved_sessions',
  'ccs2027_mobility_checklist',
  'ccs2027_alerts_subscription',
  'ccs2027_eco_mode_v2',
  'ccs2027_eco_mode',
  'ccs2027_lang',
];

const clearBtn = document.getElementById('clear-local-data-btn');
const feedbackEl = document.getElementById('clear-local-data-feedback');
let lastClearedState = null;

function renderFeedback() {
  if (!feedbackEl || lastClearedState === null) return;
  const lang = getLang();
  feedbackEl.textContent =
    lastClearedState > 0
      ? ui('privacy.clearedMsg', {}, lang)
      : ui('privacy.nothingToClearMsg', {}, lang);
}

if (clearBtn && feedbackEl) {
  clearBtn.addEventListener('click', () => {
    let removedCount = 0;
    try {
      PROJECT_STORAGE_KEYS.forEach(key => {
        if (localStorage.getItem(key) !== null) {
          localStorage.removeItem(key);
          removedCount += 1;
        }
      });
    } catch {
      // Ignorar erro caso o armazenamento local esteja indisponível
    }

    lastClearedState = removedCount;
    renderFeedback();
    feedbackEl.classList.remove('hidden');
  });

  onLangChange(renderFeedback);
}

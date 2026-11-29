/**
 * Privacidade & Termos de Utilização — CCS 2027
 * Gere o botão de limpeza explícita dos dados guardados em localStorage.
 */
import { initLayout } from '../components/layout.js';

initLayout();

const PROJECT_STORAGE_KEYS = [
  'ccs2027_saved_sessions',
  'ccs2027_mobility_checklist',
  'ccs2027_alerts_subscription',
  'ccs2027_eco_mode_v2',
  'ccs2027_eco_mode',
];

const clearBtn = document.getElementById('clear-local-data-btn');
const feedbackEl = document.getElementById('clear-local-data-feedback');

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

    feedbackEl.textContent =
      removedCount > 0
        ? 'Dados locais eliminados com sucesso: o "Meu Percurso", a Checklist Sustentável, os alertas e a preferência do Eco Mode (ccs2027_eco_mode_v2) foram limpos neste dispositivo.'
        : 'Não existiam dados guardados neste dispositivo. O armazenamento local encontra-se totalmente limpo.';
    feedbackEl.classList.remove('hidden');
  });
}

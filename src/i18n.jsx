import { useSyncExternalStore } from 'react';
import { messages } from './locales/en';

const dictionary = messages;
const listeners = new Set();
export let chosen = false;
let language = 'pt';
try {
  const requested = new URLSearchParams(location.search).get('lang');
  const stored = localStorage.getItem('portfolio-language');
  if (requested === 'pt' || requested === 'en') { language = requested; chosen = true; } else if (stored === 'en') language = 'en';
} catch { /* sem armazenamento, segue em português */ }

function updateDocument() {
  document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  document.title = language === 'en' ? 'Arthur Moury | Portfolio' : 'Arthur Moury | Portfólio';
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('Arthur Moury, estudante de Ciência da Computação na CESAR School. Agentes de IA, automação, desenvolvimento full stack e produtos digitais.'));
}
export function t(text) { return language === 'en' ? dictionary[text] ?? text : text; }
export const getLanguage = () => language;
export function setLanguage(next) {
  if (next !== 'pt' && next !== 'en') return;
  language = next; try { localStorage.setItem('portfolio-language', next); } catch { /* idem */ }
  updateDocument(); listeners.forEach(f => f());
}
export const useLanguage = () => useSyncExternalStore(f => { listeners.add(f); return () => listeners.delete(f); }, () => language);
updateDocument();

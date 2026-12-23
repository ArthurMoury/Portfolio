import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './global.css';

// Sem WebGL, ou com movimento reduzido, o site abre na versão estática completa.
const query = new URLSearchParams(location.search).get('motion');
let stored = null; try { stored = localStorage.getItem('portfolio-motion'); } catch { /* sem armazenamento */ }
const calm = query ? query === 'reduce' : stored ? stored === 'reduce' : matchMedia('(prefers-reduced-motion: reduce)').matches;
let webgl = false; try { webgl = !!document.createElement('canvas').getContext('webgl2'); } catch { /* sem WebGL */ }
document.documentElement.dataset.mode = calm || !webgl ? 'static' : 'stage';
createRoot(document.getElementById('root')).render(<App/>);

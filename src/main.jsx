import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { useLanguage } from './i18n';
import './global.css';

function LocalizedApp() {
  return <App key={useLanguage()}/>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><LocalizedApp/></React.StrictMode>);

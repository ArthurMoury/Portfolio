import React, { useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import LanguageIntro from './LanguageIntro';
import { setLanguage, useLanguage } from './i18n';
import './global.css';

function LocalizedApp() {
  const language=useLanguage();
  const [entered,setEntered]=useState(false);
  useLayoutEffect(()=>{
    if(entered && !location.hash) document.getElementById('hero-title')?.focus({preventScroll:true});
  },[entered]);
  function enter(code) {
    setLanguage(code,{restart:false});
    setEntered(true);
  }
  return entered ? <App key={language}/> : <LanguageIntro onChoose={enter}/>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><LocalizedApp/></React.StrictMode>);

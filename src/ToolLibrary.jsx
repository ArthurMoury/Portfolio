import { useEffect, useRef, useState } from 'react';
import { t } from './i18n';
import s from './ToolLibrary.module.css';
import { siPandas, siPytest, siPytorch, siReact, siNextdotjs, siJavascript, siTypescript, siHtml5, siCss, siThreedotjs, siPython, siDjango, siFastapi, siC, siPostgresql, siSupabase, siDocker, siGit, siGooglegemini, siClaude, siGooglecloud } from 'simple-icons';

const groups = {
  'Front-end': [siReact, siNextdotjs, siJavascript, siTypescript, siHtml5, siCss, siThreedotjs],
  'Back-end': [siPython, siDjango, siFastapi, {title:'Java', mark:'Java'}, siC],
  'IA': [{title:'ChatGPT', mark:'ChatGPT'}, siClaude, siGooglegemini, {title:'RAG', mark:'RAG'}, siPytorch],
  'Ciência de dados': [
    siPandas,
    {title:'Matplotlib', path:'M2 2h2v18h18v2H2z M5 15l5-7 5 4 6-9 2 1-7.5 11-5-4-4 5.5z'},
    {title:'Seaborn', path:'M1 6Q6 0 12 6T23 6v3Q18 15 12 9T1 9z M1 12Q6 6 12 12T23 12v3Q18 21 12 15T1 15z M1 18Q6 12 12 18T23 18v2Q18 26 12 20T1 20z'},
  ],
  'Automação de testes': [siPytest],
  'Dados e infraestrutura': [{title:'SQL', mark:'SQL'}, siPostgresql, siSupabase, siDocker, siGooglecloud, siGit],
};
const all = Object.values(groups).flat();

export default function ToolLibrary({reduced}) {
  const [filter,setFilter] = useState('Todas');
  const tools = groups[filter] ?? all;
  const [selected,setSelected] = useState(all[0]);
  const grid = useRef(null);
  const viewer=useRef(null);
  const current=useRef(selected);
  useEffect(()=>{current.current=selected;viewer.current?.show(selected);},[selected]);
  useEffect(()=>{
    let disposed = false;
    import('./toolKeys').then(({mountKeys})=>{
      if(!disposed) viewer.current = mountKeys(grid.current,current.current,reduced);
    }).catch(()=>{}); // The labels and filters also work without WebGL.
    return ()=>{ disposed=true; viewer.current?.dispose(); viewer.current=null; };
  },[reduced]);
  return <section id="ferramentas" className={s.section} aria-labelledby="tools-title">
    <h2 id="tools-title">{t('Minhas ferramentas')}</h2>
    <div className={s.filters}>
      {['Todas',...Object.keys(groups)].map(name=><button key={name} type="button" aria-pressed={filter===name} onClick={()=>{setFilter(name);setSelected((groups[name] ?? all)[0]);}}>{t(name)}</button>)}
    </div>
    <div className={s.showcase}>
      <figure>
        <div ref={grid} className={s.stage} aria-hidden="true">
          {selected.path?<svg viewBox="0 0 24 24"><path d={selected.path}/></svg>:<strong>{selected.mark}</strong>}
        </div>
        <figcaption aria-live="polite">{selected.title}</figcaption>
      </figure>
      <div className={s.catalog}>
        {tools.map(tool=><button type="button" key={tool.title} aria-pressed={selected===tool}
          onPointerEnter={event=>{if(event.pointerType==='mouse')setSelected(tool);}}
          onClick={()=>setSelected(tool)}>{tool.title}</button>)}
      </div>
    </div>
  </section>;
}

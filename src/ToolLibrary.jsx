import { useEffect, useRef, useState } from 'react';
import { t } from './i18n';
import s from './ToolLibrary.module.css';
import { siReact, siNextdotjs, siJavascript, siTypescript, siHtml5, siCss, siThreedotjs, siPython, siDjango, siFastapi, siC, siPostgresql, siSupabase, siDocker, siGit, siGooglegemini, siClaude, siGooglecloud } from 'simple-icons';

const groups = {
  'Front-end': [siReact, siNextdotjs, siJavascript, siTypescript, siHtml5, siCss, siThreedotjs],
  'Back-end': [siPython, siDjango, siFastapi, {title:'Java', mark:'Java'}, siC],
  'IA': [{title:'OpenAI', mark:'OpenAI'}, siClaude, siGooglegemini],
  'Dados e infraestrutura': [{title:'SQL', mark:'SQL'}, siPostgresql, siSupabase, siDocker, siGooglecloud, siGit],
};
const all = Object.values(groups).flat();

export default function ToolLibrary({reduced}) {
  const [filter,setFilter] = useState('Todas');
  const tools = groups[filter] ?? all;
  const grid = useRef(null);
  useEffect(()=>{
    let disposed = false, cleanup;
    import('./toolKeys').then(({mountKeys})=>{
      if(!disposed) cleanup = mountKeys(grid.current,tools,reduced);
    }).catch(()=>{}); // The labels and filters also work without WebGL.
    return ()=>{ disposed=true; cleanup?.(); };
  },[tools,reduced]);
  return <section id="ferramentas" className={s.section} aria-labelledby="tools-title">
    <h2 id="tools-title">{t('Minhas ferramentas')}</h2>
    <div className={s.filters}>
      {['Todas',...Object.keys(groups)].map(name=><button key={name} type="button" aria-pressed={filter===name} onClick={()=>setFilter(name)}>{t(name)}</button>)}
    </div>
    <div ref={grid} className={s.grid}>
      {tools.map(tool=><div key={tool.title} className={s.item}>
        <div data-key="" aria-hidden="true">{tool.path?<svg viewBox="0 0 24 24"><path d={tool.path}/></svg>:tool.mark}</div>
        <span>{tool.title}</span>
      </div>)}
    </div>
  </section>;
}

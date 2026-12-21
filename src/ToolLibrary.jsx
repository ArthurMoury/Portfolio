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
const categories=Object.values(groups);
const all=Array.from({length:Math.max(...categories.map(group=>group.length))},(_,row)=>
  categories.map(group=>group[row]).filter(Boolean)
).flat();

export default function ToolLibrary({reduced}) {
  const [filter,setFilter] = useState('Todas');
  const tools = groups[filter] ?? all;
  const grid = useRef(null);
  useEffect(()=>{
    let disposed = false, cleanup;
    import('./toolKeys').then(({mountKeys})=>{
      if(!disposed) cleanup = mountKeys(grid.current,tools,reduced,tools.map(tool=>categories.findIndex(group=>group.includes(tool))));
    }).catch(()=>{}); // The labels and filters also work without WebGL.
    return ()=>{ disposed=true; cleanup?.(); };
  },[tools,reduced]);
  const drag=useRef(null);
  useEffect(()=>{
    if(reduced)return;
    const rail=grid.current;
    let frame,previous=0,offset=0,visible=false,paused=false,resumeAt=0;
    function tick(now){
      const limit=rail.scrollWidth-rail.clientWidth;
      if(limit>1 && !paused && !drag.current && now>resumeAt && !rail.matches(':focus-visible')){
        const cycle=rail.scrollWidth/2;
        offset=(offset+Math.min(now-previous,50)*.032)%cycle;
        rail.scrollLeft=offset;
      }else offset=rail.scrollLeft;
      previous=now;
      frame=requestAnimationFrame(tick);
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      cancelAnimationFrame(frame);
      if(visible)frame=requestAnimationFrame(tick);
    });
    observer.observe(rail);
    const events=new AbortController();
    const options={signal:events.signal};
    rail.addEventListener('pointerleave',()=>{paused=false;},options);
    rail.addEventListener('pointerdown',()=>{paused=true;},options);
    function resume(){
      paused=false;
      resumeAt=performance.now()+1800;
    }
    for(const type of ['pointerup','pointercancel'])rail.addEventListener(type,resume,options);
    rail.addEventListener('wheel',()=>{resumeAt=performance.now()+1800;},options);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);events.abort();drag.current=null;};
  },[tools,reduced]);
  function startDrag(event){
    if(event.pointerType!=='mouse'||event.button!==0)return;
    const rail=event.currentTarget;
    drag.current={x:event.clientX,left:rail.scrollLeft};
    rail.setPointerCapture(event.pointerId);
    rail.style.scrollSnapType='none';
  }
  return <section id="ferramentas" className={s.section} aria-labelledby="tools-title">
    <h2 id="tools-title">{t('Minhas ferramentas')}</h2>
    <div className={s.filters}>
      {['Todas',...Object.keys(groups)].map(name=><button key={name} type="button" aria-pressed={filter===name} onClick={()=>setFilter(name)}>{t(name)}</button>)}
    </div>
    <div className={s.carousel}>
      <div key={filter} ref={grid} className={s.grid} data-count={tools.length} tabIndex={0}
        onPointerDown={startDrag}
        onPointerMove={event=>{
          if(drag.current)event.currentTarget.scrollLeft=drag.current.left+drag.current.x-event.clientX;
        }}
        onLostPointerCapture={event=>{
          drag.current=null;
          event.currentTarget.style.removeProperty('scroll-snap-type');
        }} aria-labelledby="tools-title">
      {(reduced?tools:tools.concat(tools)).map((tool,index)=><div key={index} className={s.item} aria-hidden={index>=tools.length||undefined}>
        <div data-key="" aria-hidden="true">{tool.path?<svg viewBox="0 0 24 24"><path d={tool.path}/></svg>:tool.mark}</div>
        <span>{tool.title}</span>
      </div>)}
      </div>
    </div>
  </section>;
}

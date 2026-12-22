import { useEffect, useRef, useState } from 'react';
import { t, useLanguage } from './i18n';
import { toolDetails } from './data/toolDetails';
import { X } from 'lucide-react';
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
  const dialog=useRef(null);
  const language=useLanguage();
  const [selected,setSelected]=useState(null);
  const moved=useRef(false);
  function openTool(tool){
    setSelected(tool);
  }
  useEffect(()=>{
    let disposed = false, cleanup;
    import('./toolKeys').then(({mountKeys})=>{
      if(!disposed) cleanup = mountKeys(grid.current,tools,reduced,tools.map(tool=>categories.findIndex(group=>group.includes(tool))));
    }).catch(()=>{}); // The labels and filters also work without WebGL.
    return ()=>{ disposed=true; cleanup?.(); };
  },[tools,reduced]);
  useEffect(()=>{
    if(selected)dialog.current.showModal();
  },[selected]);
  const drag=useRef(null);
  useEffect(()=>{
    if(reduced)return;
    const rail=grid.current;
    let frame,previous=0,offset=0,visible=false,resumeAt=0;
    function tick(now){
      const limit=rail.scrollWidth-rail.clientWidth;
      if(limit>1 && !drag.current?.moving && now>resumeAt && !rail.querySelector(':focus-visible')){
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
    rail.addEventListener('touchmove',()=>{resumeAt=performance.now()+650;},{...options,passive:true});
    rail.addEventListener('wheel',e=>{if(e.deltaX)resumeAt=performance.now()+650;},options);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);events.abort();drag.current=null;};
  },[tools,reduced]);
  function startDrag(event){
    moved.current=false;
    if(event.pointerType!=='mouse'||event.button!==0)return;
    const rail=event.currentTarget;
    drag.current={x:event.clientX,left:rail.scrollLeft};
  }
  return <section id="ferramentas" className={s.section} aria-labelledby="tools-title">
    <h2 id="tools-title">{t('Minhas ferramentas')}</h2>
    <div className={s.filters}>
      {['Todas',...Object.keys(groups)].map(name=><button key={name} type="button" aria-pressed={filter===name} onClick={()=>setFilter(name)}>{t(name)}</button>)}
    </div>
    <div className={s.carousel}>
      <div key={filter} ref={grid} className={s.grid} data-count={tools.length}
        onPointerDown={startDrag}
        onPointerMove={event=>{
          const start=drag.current;
          if(!start || !(event.buttons&1))return;
          const dx=start.x-event.clientX;
          if(!start.moving && Math.abs(dx)<6)return;
          if(!start.moving){
            event.currentTarget.setPointerCapture(event.pointerId);
            start.moving=true;
            moved.current=true;
          }
          event.currentTarget.scrollLeft=start.left+dx;
        }}
        onPointerUp={()=>{drag.current=null;}}
        onPointerCancel={()=>{drag.current=null;}}
        onLostPointerCapture={()=>{drag.current=null;}} aria-labelledby="tools-title">
      {(reduced?tools:tools.concat(tools)).map((tool,index)=><button type="button" key={index} className={s.item}
        style={{'--accent-tool':toolDetails[tool.title][0]}}
        aria-haspopup="dialog" tabIndex={index>=tools.length?-1:0}
        onClick={event=>{if(!event.detail || !moved.current)openTool(tool);}}>
        <span data-key="" aria-hidden="true">{tool.path?<svg viewBox="0 0 24 24"><path d={tool.path}/></svg>:tool.mark}</span>
        <span>{tool.title}</span>
      </button>)}
      </div>
    </div>
    <dialog ref={dialog} onClose={()=>setSelected(null)} className={s.details} aria-labelledby="tool-name"
      onClick={event=>{if(event.target===dialog.current)dialog.current.close();}}>
      {selected&&<article style={{'--accent-tool':toolDetails[selected.title][0]}}>
        <button type="button" aria-label={t('Fechar')} onClick={()=>dialog.current.close()}><X size={22}/></button>
        {selected.path&&<svg aria-hidden="true" viewBox="0 0 24 24"><path d={selected.path}/></svg>}
        <h3 id="tool-name">{selected.title}</h3>
        <p>{toolDetails[selected.title][language==='en'?2:1]}</p>
      </article>}
    </dialog>
  </section>;
}

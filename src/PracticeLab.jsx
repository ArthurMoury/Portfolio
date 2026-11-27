import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { localize } from './i18n';
import s from './PracticeLab.module.css';

const steps=[
  ['Sopro','A gaita adaptada permite jogar com o sopro.'],
  ['Pressão','O sensor BMP180 mede a pressão do ar no canal.'],
  ['Comando','O Arduino converte a leitura em um comando para o jogo.'],
];

export default function PracticeLab({reduced}) {
  const root=useRef(null),art=useRef(null);
  const [failed,setFailed]=useState(false);
  const animated=!reduced&&!failed;
  useLayoutEffect(()=>{
    if(!animated){ScrollTrigger.refresh();return;}
    const node=root.current,host=art.current,labels=[...node.querySelectorAll('li')];
    let scene,disposed=false,entry=0,travel=0;
    const refresh=()=>scene?.update(entry,travel);
    const enter=ScrollTrigger.create({
      trigger:node,start:'top 93%',end:'top 12%',
      onUpdate:self=>{entry=self.progress;refresh();},
      onRefresh:self=>{entry=self.progress;refresh();},
    });
    function frame({progress}){
      travel=progress;
      const beat=progress<.35?0:progress<.69?1:2;
      node.dataset.beat=String(beat);
      labels.forEach((label,i)=>{
        const fadeIn=i===0?1:Math.min(1,Math.max(0,(progress-(i===1?.35:.69))/.08));
        const fadeOut=i===2?0:Math.min(1,Math.max(0,(progress-(i===0?.27:.61))/.08));
        label.style.opacity=fadeIn*(1-fadeOut);
        label.style.transform='translateY('+((1-fadeIn-fadeOut)*18)+'px)';
      });
      refresh();
    }
    const playhead={progress:0};
    const flight=gsap.to(playhead,{
      progress:1,ease:'none',onUpdate:()=>frame(playhead),
      scrollTrigger:{trigger:node,start:'top top',end:'bottom bottom',scrub:.35,invalidateOnRefresh:true},
    });
    entry=enter.progress;
    flight.progress(flight.scrollTrigger.progress);
    frame(playhead);
    function fallback(){if(!disposed)setFailed(true);}
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(item=>item.isIntersecting))return;
      observer.disconnect();
      import('./gaitaScene').then(({mountGaita})=>{
        if(disposed)return;
        scene=mountGaita(host);
        host.addEventListener('webglcontextlost',fallback,true);
        node.dataset.ready='true';refresh();
      }).catch(fallback);
    },{rootMargin:'800px 0px'});
    observer.observe(node);
    return ()=>{
      disposed=true;observer.disconnect();enter.kill();flight.scrollTrigger.kill();flight.kill();
      host.removeEventListener('webglcontextlost',fallback,true);scene?.dispose();
      delete node.dataset.ready;delete node.dataset.beat;
      labels.forEach(label=>{label.style.removeProperty('opacity');label.style.removeProperty('transform');});
    };
  },[animated]);
  return localize(<section ref={root} id="processo" className={s.section} data-animated={animated} aria-labelledby="studies-title">
    <div className={s.stage}>
      <div className={s.heading}>
        <h2 id="studies-title"><span data-study-word>Na prática</span></h2>
        <span>Gaita Hero</span>
      </div>
      <div className={s.visual}>
        <img src="/projects/gaita-prototipo.webp" loading="lazy" alt="Protótipo da gaita adaptada com cinco canais de sopro"/>
        {animated&&<div ref={art} className={s.art} aria-hidden="true"/>}
      </div>
      <ol className={s.captions}>{steps.map(([title,copy])=><li key={title}><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </div>
  </section>);
}

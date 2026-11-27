import { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { localize, t } from './i18n';
import s from './KineticHero.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function KineticHero({reduced}) {
  const root=useRef(null), art=useRef(null), stage=useRef(null);
  const subtitle=t('Software e automação');
  useLayoutEffect(()=>{
    if(reduced)return;
    const hero=root.current, about=hero.parentElement.querySelector('#sobre');
    const actions=hero.querySelector('[data-hero-actions]');
    const playback={entry:0,scroll:0};
    let scene,disposed=false;
    function draw() {
      const {scroll}=playback;
      const profileOpacity=gsap.utils.clamp(0,1,(scroll-.52)/.25);
      about.style.opacity=profileOpacity;
      about.style.visibility=profileOpacity?'visible':'hidden';
      about.inert=scroll<.76;
      actions.inert=scroll>.23;
      hero.style.visibility=scroll>=.998?'hidden':'visible';
      hero.style.setProperty('--actions-opacity',gsap.utils.clamp(0,1,1-scroll/.23));
      hero.style.setProperty('--display-height',gsap.utils.clamp(0,1,(.24-scroll)/.16));
      hero.style.setProperty('--fallback-zoom',1+3*gsap.utils.clamp(0,1,(scroll-.265)/.735)**2);
      scene?.draw();
    }
    const flight=ScrollTrigger.create({
      id:'opening-flight',trigger:hero.parentElement,start:'top top',
      end:()=>'+='+Math.round(innerHeight*(innerWidth<900?1.12:1.4)),
      pin:true,invalidateOnRefresh:true,refreshPriority:2,
      onUpdate:self=>{playback.scroll=self.progress;draw();},
      onRefresh:self=>{playback.scroll=self.progress;draw();},
    });
    playback.scroll=flight.progress;
    const entry=gsap.timeline();
    entry.to(playback,{entry:1,duration:1.12,ease:'power2.out',onUpdate:draw},0)
      .fromTo(hero.querySelectorAll('[data-shutter]'),{scaleX:1},{scaleX:0,duration:.8,stagger:.055,ease:'power3.inOut'},0);
    draw();
    import('./monitorScene').then(({mountMonitor})=>{
      if(!disposed)scene=mountMonitor(art.current,stage.current,about,playback,subtitle);
    }).catch(()=>{ /* A CSS monitor presents the same title without WebGL. */ });
    return ()=>{
      disposed=true;
      flight.kill();entry.kill();scene?.dispose();
      about.inert=false;actions.inert=false;
      for(const key of ['opacity','visibility','clip-path'])about.style.removeProperty(key);
      about.firstElementChild.style.removeProperty('transform');
      for(const key of ['visibility','--actions-opacity','--display-height','--fallback-zoom'])hero.style.removeProperty(key);
    };
  },[reduced,subtitle]);
  return localize(<section ref={root} id="inicio" className={s.hero} aria-labelledby="hero-title">
    <h1 id="hero-title" className={s.srOnly} tabIndex={-1}>Arthur Moury</h1>
    <p className={s.srOnly}>{subtitle}</p>
    <div className={s.layout}>
      <div ref={stage} className={s.stage} aria-hidden="true">
        <div className={s.still}><div className={s.display}><strong>Arthur<br/>Moury.</strong><span>{subtitle}</span></div><i/><b/></div>
      </div>
      <div className={s.actions} data-hero-actions>
        <a href="#sobre">Entrar <ArrowDown size={16}/></a>
        <a href="#projetos">Ver projetos</a>
        <a href="/Arthur-Moury-CV.pdf" target="_blank" rel="noopener noreferrer">Currículo <ArrowUpRight size={15}/></a>
      </div>
    </div>
    <div ref={art} className={s.art} aria-hidden="true"/>
    {!reduced&&<div className={s.shutters} aria-hidden="true">{[0,1,2,3,4].map(i=><i key={i} data-shutter/>)}</div>}
  </section>);
}

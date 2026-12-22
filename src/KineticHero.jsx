import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { t } from './i18n';
import DecryptedText from './components/react-bits/DecryptedText';
import LetterGlitch from './components/react-bits/LetterGlitch';
import LanguageIntro from './LanguageIntro';
import s from './KineticHero.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function KineticHero({reduced,phase,onChoose,onFinish,onNavStage}) {
  const root=useRef(null), art=useRef(null), stage=useRef(null), scene=useRef(null);
  const playback=useRef({entry:0,turn:0,scroll:0,powered:true,yaw:0,pitch:0,mouseX:0,mouseZ:0,mousePressed:false});
  const render=useRef(null);
  const [powered,setPowered]=useState(true);
  const subtitle=[t('Entendo problemas.'),t('Construo possibilidades.')].join('\n');
  const label=useRef(subtitle);
  const locked=!powered && (phase==='turn'||phase==='browse');

  useLayoutEffect(()=>{
    const hero=root.current, about=hero.parentElement.querySelector('#sobre');
    const state=playback.current;
    let disposed=false;
    function draw() {
      const {entry,turn,scroll}=state;
      const profileOpacity=gsap.utils.clamp(0,1,(scroll-.52)/.25);
      if(!reduced){
        about.style.opacity=profileOpacity;
        about.style.visibility=profileOpacity?'visible':'hidden';
        about.inert=scroll<.72;
        for(const [name,start,end] of [['badge',.52,.72],['heading',.72,.81],['text',.81,.91],['links',.91,.99]]){
          about.style.setProperty('--reveal-'+name,gsap.parseEase('power2.out')(gsap.utils.clamp(0,1,(scroll-start)/(end-start))));
        }
      }
      hero.style.visibility=scroll>=.998?'hidden':'visible';
      hero.style.setProperty('--boot',entry);
      hero.style.setProperty('--gate-opacity',gsap.utils.clamp(0,1,(entry-.15)/.65)*(1-gsap.utils.clamp(0,1,turn/.2)));
      hero.style.setProperty('--signal',gsap.utils.clamp(0,1,(turn-.29)/.45)*(1-gsap.utils.clamp(0,1,(scroll-.14)/.48)));
      hero.style.setProperty('--tilt',(-12*turn-15*Math.sin(Math.PI*turn))+'deg');
      hero.style.setProperty('--display-height',1);
      hero.style.setProperty('--fallback-zoom',1+3*gsap.utils.clamp(0,1,(scroll-.265)/.735)**2);
      scene.current?.draw();
    }
    render.current=draw;
    state.entry=reduced?1:0;
    const entry=reduced?null:gsap.to(state,{entry:1,duration:1.15,ease:'power2.out',onUpdate:draw});
    draw();
    const handset = matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 500px) and (max-width: 1000px)');
    let buildScene;
    function mountDevice() {
      scene.current?.dispose();
      scene.current=buildScene(art.current,stage.current,about,state,label.current,handset.matches,reduced);
    }
    import('./monitorScene').then(({mountMonitor})=>{
      if(disposed)return;
      buildScene=mountMonitor;
      mountDevice();
      handset.addEventListener('change',mountDevice);
    }).catch(()=>{ /* The CSS device remains available without WebGL. */ });
    return ()=>{
      handset.removeEventListener('change',mountDevice);
      disposed=true;entry?.kill();scene.current?.dispose();scene.current=null;
      about.inert=false;
      for(const name of ['badge','heading','text','links'])about.style.removeProperty('--reveal-'+name);
      for(const key of ['opacity','visibility','clip-path'])about.style.removeProperty(key);
      about.firstElementChild.style.removeProperty('transform');
    };
  },[reduced]);
  useLayoutEffect(()=>{
    label.current=subtitle;
    scene.current?.setSubtitle(subtitle);
  },[subtitle]);
  useLayoutEffect(()=>{
    if(phase!=='turn')return;
    const state=playback.current;
    if(reduced){state.turn=1;render.current();onFinish();return;}
    const move=gsap.to(state,{turn:1,duration:1.32,ease:'power2.inOut',onUpdate:()=>render.current(),onComplete:onFinish});
    return ()=>move.kill();
  },[phase,reduced,onFinish]);
  useLayoutEffect(()=>{
    if(reduced||phase!=='browse')return;
    const changed=self=>{
      playback.current.scroll=self.progress;
      onNavStage(self.progress<.04?'intro':self.progress<.97?'zoom':'profile');
      render.current();
    };
    const flight=ScrollTrigger.create({
      id:'opening-flight',trigger:root.current.parentElement,start:'top top',
      end:()=>'+='+Math.round(innerHeight*(innerWidth<900?1.12:1.4)),
      pin:true,invalidateOnRefresh:true,refreshPriority:2,onUpdate:changed,onRefresh:changed,
    });
    changed(flight);
    return ()=>{flight.kill();playback.current.scroll=0;};
  },[phase,reduced,onNavStage]);

  const drag=useRef(null);
  useLayoutEffect(()=>{
    playback.current.powered=powered;
    render.current();
  },[powered]);
  useLayoutEffect(()=>{
    if(!locked || phase!=='browse')return;
    const hero=root.current;
    const blocked=[];
    let branch=hero;
    while(branch && !branch.hasAttribute('data-intro-locked')){
      for(const sibling of branch.parentElement.children){
        if(sibling!==branch && sibling instanceof HTMLElement && !sibling.inert){
          sibling.inert=true;
          blocked.push(sibling);
        }
      }
      branch=branch.parentElement;
    }
    hero.querySelector('[aria-pressed]')?.focus({preventScroll:true});
    return ()=>{for(const element of blocked)element.inert=false;};
  },[locked,phase]);
  function startDrag(event) {
    if(!event.isPrimary || event.button!==0 || playback.current.scroll>.08)return;
    if(!event.target.closest('button') && scene.current?.pressKey(event.clientX,event.clientY))return;
    const mouse=event.target.closest('[data-desk-mouse]');
    if(!mouse && (!scene.current?.phone || event.target.closest('button')))return;
    const state=playback.current;
    state.mousePressed=Boolean(mouse);
    render.current();
    drag.current={id:event.pointerId,mouse,x:event.clientX,y:event.clientY,yaw:state.yaw,pitch:state.pitch,mx:state.mouseX,mz:state.mouseZ};
    event.target.setPointerCapture(event.pointerId);
  }
  function moveDrag(event){
    const start=drag.current;
    if(!start || event.pointerId!==start.id)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    const state=playback.current, clamp=gsap.utils.clamp;
    if(start.mouse){
      state.mouseX=clamp(-.65,.55,start.mx+dx/root.current.clientWidth*7);
      state.mouseZ=clamp(-.55,.5,start.mz+dy/root.current.clientHeight*8);
    }else{
      state.yaw=clamp(-.48,.48,start.yaw+dx*.006);
      state.pitch=clamp(-.18,.18,start.pitch+dy*.003);
    }
    render.current();
  }
  return <section data-screen-lock={locked} data-power={powered?'on':'off'} ref={root}
    onPointerDown={startDrag} onPointerMove={moveDrag} onLostPointerCapture={()=>{drag.current=null;playback.current.mousePressed=false;render.current();}} id="inicio" className={s.hero} aria-labelledby={phase==='choose'?'language-title':'hero-title'}>
    <h1 id="hero-title" className={s.srOnly} tabIndex={-1}>Arthur Moury</h1>
    <p className={s.srOnly}>{subtitle}</p>
    {phase==='boot'&&!reduced&&<div className={s.bootCode} aria-hidden="true">
      <LetterGlitch characters="01ABCDEF{}[]=+/&lt;&gt;" glitchColors={['#646b73','#a6acb3','#ececea']}
        baseColor="#a6acb3" fontFamily="Sora, sans-serif" fontSize={14} baseOpacity={.28}
        intro={false} density={.76} flow={.75} interactive={false} centerFade={.6} dpr={1.25}/>
    </div>}
    <div ref={stage} className={s.stage}>
      <div className={s.still} aria-hidden="true"><div className={s.display}><strong>Arthur<br/>Moury.</strong><span>{subtitle}</span></div><i/><b/></div>
    </div>
    <div ref={art} className={s.art} aria-hidden="true"/>
    <button type="button" className={s.power} aria-label={powered?t('Desligar tela'):t('Ligar tela')} aria-pressed={powered} onClick={()=>setPowered(value=>!value)}>⏻</button>
    {locked&&<div className={s.powerNotice} role="status">
      <button type="button" onClick={()=>setPowered(true)}>
        <span aria-hidden="true">⏻</span>
        <DecryptedText text={t('Ligue a tela para continuar')} animateOn="view" speed={28} sequential/>
      </button>
    </div>}
    <button type="button" data-desk-mouse className={s.mouse} aria-label={t('Mover mouse')} onClick={event=>{
      if(event.detail===0){playback.current.mouseX=playback.current.mouseX>.1?-.4:.4;render.current();}
    }}/>
    {phase!=='browse'&&<div className={s.glass}>{phase==='boot'?<div className={s.bootScreen} role="status" aria-label="Inicializando / Starting up">
        <strong><DecryptedText text="Arthur Moury" animateOn="view" speed={165} sequential characters="01ABCDEF"/></strong>
        <i className={s.bootTrack} aria-hidden="true"/>
      </div>:<div className={s.languageReveal}><LanguageIntro onChoose={onChoose} disabled={!powered||phase!=='choose'}/></div>}</div>}
    {!reduced&&phase==='boot'&&<div className={s.shutters} aria-hidden="true">{[0,1,2,3,4].map(i=><i key={i}/>)}</div>}
  </section>;
}

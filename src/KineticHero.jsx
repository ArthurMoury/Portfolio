import { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { localize } from './i18n';
import s from './KineticHero.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function KineticHero({ reduced }) {
  const root = useRef(null);
  const art = useRef(null);
  const stage = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const hero = root.current;
    const about = hero.parentElement.querySelector('#sobre');
    const copy = hero.querySelector('[data-hero-copy]');
    let progress = 0, scene, disposed = false;
    function render(value) {
      progress = value;
      const profileOpacity = gsap.utils.clamp(0,1,(value-.36)/.30);
      about.style.opacity = profileOpacity;
      about.style.visibility = profileOpacity ? 'visible' : 'hidden';
      about.inert = value < .68;
      copy.inert = value >= .25;
      hero.style.visibility = value >= .998 ? 'hidden' : 'visible';
      hero.style.setProperty('--copy-opacity',gsap.utils.clamp(0,1,1-value*4));
      scene?.draw();
    }
    const flight = ScrollTrigger.create({
      id:'opening-flight', trigger:hero.parentElement, start:'top top',
      end:()=>'+='+Math.round(innerHeight*(innerWidth < 900 ? .78 : 1.18)),
      pin:true, invalidateOnRefresh:true, refreshPriority:2,
      onUpdate:self=>render(self.progress), onRefresh:self=>render(self.progress),
    });
    render(flight.progress);
    import('./monitorScene').then(({mountMonitor})=>{
      if (!disposed) scene = mountMonitor(art.current,stage.current,about,()=>progress);
    }).catch(()=>{ /* The CSS monitor stays visible when WebGL is unavailable. */ });
    return ()=>{
      disposed=true;
      flight.kill();
      scene?.dispose();
      about.inert=false;
      copy.inert=false;
      for(const key of ['opacity','visibility','clip-path']) about.style.removeProperty(key);
      about.firstElementChild.style.removeProperty('transform');
      hero.style.removeProperty('visibility');
      hero.style.removeProperty('--copy-opacity');
    };
  },[reduced]);
  return localize(<section ref={root} id="inicio" className={s.hero} aria-labelledby="hero-title">
    <div className={s.layout}>
      <div className={s.copy} data-hero-copy>
        <h1 id="hero-title">Arthur<br/>Moury.</h1>
        <p>Desenvolvo software e automações.<br/>Trabalho com IA Ops na Roomi.</p>
        <div className={s.actions}>
          <a href="#projetos">Ver projetos <ArrowDown size={16}/></a>
          <a href="/Arthur-Moury-CV.pdf" target="_blank" rel="noopener noreferrer">Currículo <ArrowUpRight size={15}/></a>
        </div>
      </div>
      <div ref={stage} className={s.stage} aria-hidden="true">
        <div className={s.still}><i/><b/></div>
      </div>
    </div>
    <div ref={art} className={s.art} aria-hidden="true"/>
  </section>);
}

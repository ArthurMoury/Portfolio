import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export function useReducedMotion() {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const [system, setSystem] = useState(media.matches);
  const [choice] = useState(() => {
    const query = new URLSearchParams(location.search).get('motion');
    if (query === 'reduce' || query === 'full') return query;
    try { return localStorage.getItem('portfolio-motion'); } catch { return null; }
  });
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = event => setSystem(event.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  return choice === 'reduce' || (choice !== 'full' && system);
}

export function usePageMotion(root,reduced,setActiveSection,enabled,language) {
  useEffect(()=>{
    if(!enabled)return;
    let frame=0;
    let disposed=false;
    const sections=[...root.current.querySelectorAll('main section[id]')];
    const update=()=>{
      frame=0;
      let activeSection='inicio';
      for(const section of sections)if(section.getBoundingClientRect().top<=180)activeSection=section.id;
      const flight=ScrollTrigger.getById('opening-flight');
      setActiveSection(flight && scrollY<flight.end*.68 ? 'inicio' : activeSection);
    };
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const jumpToAbout=e=>{
      if(e.target.closest('a[href="#sobre"]')&&ScrollTrigger.getById('opening-flight')){
        e.preventDefault();
        const flight=ScrollTrigger.getById('opening-flight');
        if(flight)window.scrollTo({top:flight.end,behavior:'smooth'});
      }
    };
    document.addEventListener('click',jumpToAbout);
    update();
    window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
    const ctx=gsap.context(()=>{
      const q=gsap.utils.selector(root);
      if(reduced)return;
      q('#contato').forEach(section => {
        const sequence = gsap.timeline({
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 33%', scrub: .3 },
        });
        sequence.fromTo(section, { '--fold-height': 0 }, { '--fold-height': 1, duration: .42, ease: 'sine.out' })
          .to(section, { '--fold-height': 0, duration: .58, ease: 'sine.inOut' })
          .fromTo(section.querySelector('h2'), { y: 22, opacity: .35 }, {
            y: 0, opacity: 1, duration: .65, ease: 'power2.out',
          }, .22);
      });
      const formIntro = q('#contato form > p')[0];
      gsap.from(formIntro, {
        y: 14, duration: .6, ease: 'power2.out', clearProps: 'transform',
        scrollTrigger: { trigger: formIntro, start: 'top 94%', once: true },
      });
      const transition=q('[data-section-transition]')[0];
      if(transition)gsap.fromTo(q('[data-transition-surface]'),{attr:{d:'M0 160Q720 -100 1440 160V200H0Z'}},{attr:{d:'M0 0Q720 0 1440 0V200H0Z'},ease:'none',scrollTrigger:{trigger:transition,start:'top bottom',end:'bottom 35%',scrub:.7}});
    },root);
    const refresh=()=>{if(!disposed){ScrollTrigger.refresh();queue();}};
    document.fonts.ready.then(()=>{
      if(disposed) return;
      refresh();
      // React mounts after the browser's first anchor lookup on a direct URL.
      const id=window.location.hash.slice(1);
      if(id && (reduced || !id.startsWith('capitulo-')) && window.scrollY===0){
        const flight=ScrollTrigger.getById('opening-flight');
        if(id==='sobre'&&flight)window.scrollTo({top:flight.end,behavior:'instant'});
        else document.getElementById(id)?.scrollIntoView({behavior:'instant',block:'start'});
      }
      queue();
    });
    window.addEventListener('load',refresh);
    return()=>{disposed=true;document.removeEventListener('click',jumpToAbout);cancelAnimationFrame(frame);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);window.removeEventListener('load',refresh);ctx.revert();};
  },[root,reduced,setActiveSection,enabled,language]);
}

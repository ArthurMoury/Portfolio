import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { localize } from './i18n';
import QueryCircuit from './QueryCircuit';
import s from './PracticeLab.module.css';

const examples = [
  {question:'Quando vence o convite?', excerpt:'O convite expira em 48 horas.', answer:'A pessoa convidada tem dois dias para entrar na equipe.', file:'convites.md'},
  {question:'Quando sai a nota fiscal?', excerpt:'A nota fiscal da empresa fictícia é disponibilizada em até 3 dias úteis após a confirmação do pagamento.', answer:'Depois que o pagamento for confirmado, a nota fica disponível em até três dias úteis.', file:'fatura.md'},
];

export default function PracticeLab({reduced}) {
  const [active,setActive]=useState(0);
  const root=useRef(null);
  const example=examples[active];
  useLayoutEffect(()=>{
    if(reduced)return;
    const node=root.current, stages=node.querySelectorAll('article');
    const signal=node.querySelector('[data-circuit-track]'), pulse=node.querySelector('[data-circuit-pulse]');
    const boards=[...node.querySelectorAll('[data-circuit-board]')].reverse();
    const length=signal.getTotalLength();
    function paint({progress}){
      signal.style.strokeDashoffset=1-progress;
      const point=signal.getPointAtLength(length*progress);
      pulse.setAttribute('cx',point.x);
      pulse.setAttribute('cy',point.y);
      const current=Math.round(progress*2);
      boards.forEach((board,i)=>{
        const weight=Math.max(0,1-Math.abs(progress*2-i));
        board.style.transform='translateY('+((i-1)*progress*5-weight*6)+'px)';
        board.dataset.lit=String(i===current);
      });
      node.dataset.stage=String(current);
    }
    const animation=ScrollTrigger.create({
      trigger:stages[0],endTrigger:stages[2],start:'center 63%',end:'center 63%',
      onUpdate:paint,onRefresh:paint,invalidateOnRefresh:true,
    });
    paint(animation);
    return ()=>{
      animation.kill();
      boards.forEach(board=>{board.style.removeProperty('transform');delete board.dataset.lit;});
      signal.style.removeProperty('stroke-dashoffset');
      pulse.setAttribute('cx',106);pulse.setAttribute('cy',79);
      delete node.dataset.stage;
    };
  },[reduced]);
  return localize(<section ref={root} id="processo" className={s.section} aria-labelledby="studies-title">
    <div className={s.layout}>
      <div className={s.instrument}><div><h2 id="studies-title"><span data-study-word>Na prática</span></h2><a href="#projeto-nexo-ai">Ver Nexo AI <ArrowUpRight size={16}/></a></div><QueryCircuit/></div>
      <div className={s.steps}>
        <article><h3>Consulta de exemplo</h3><p className={s.intro}>No Nexo AI, cada resposta parte de um documento.</p>
          <div className={s.options}>{examples.map((item,i)=><button type="button" key={item.file} aria-pressed={active===i} onClick={()=>setActive(i)}>{item.question}</button>)}</div>
        </article>
        <article><h3>Fonte</h3><blockquote>{example.excerpt}</blockquote><a href={'https://github.com/ArthurMoury/nexo-suporte-ia/blob/HEAD/python_api/documents/'+example.file} target="_blank" rel="noreferrer">{example.file}<ArrowUpRight size={15}/></a></article>
        <article><h3>Resposta</h3><p className={s.answer} aria-live="polite">{example.answer}</p></article>
      </div>
    </div>
  </section>);
}

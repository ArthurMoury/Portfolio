import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { localize, t } from './i18n';
import s from './PracticeLab.module.css';

const examples = [
  {question:'Quando vence o convite?', excerpt:'O convite expira em 48 horas.', answer:'A pessoa convidada tem dois dias para entrar na equipe.', file:'convites.md'},
  {question:'Quando sai a nota fiscal?', excerpt:'A nota fiscal da empresa fictícia é disponibilizada em até 3 dias úteis após a confirmação do pagamento.', answer:'Depois que o pagamento for confirmado, a nota fica disponível em até três dias úteis.', file:'fatura.md'},
];

export default function PracticeLab() {
  const [active,setActive] = useState(0);
  const example = examples[active];
  return localize(<section id="processo" className={s.section} aria-labelledby="studies-title">
    <div className={s.layout}>
      <div><h2 id="studies-title">Na prática</h2><p className={s.intro}>No Nexo AI, cada resposta parte de um documento.</p><a href="#projeto-nexo-ai">Ver Nexo AI <ArrowUpRight size={16}/></a></div>
      <div className={s.demo}>
        <h3>Consulta de exemplo</h3>
        <div className={s.options}>{examples.map((item,i)=><button type="button" key={item.file} aria-pressed={active===i} onClick={()=>setActive(i)}>{item.question}</button>)}</div>
        <div aria-live="polite" aria-atomic="true"><div className={s.source}><a href={'https://github.com/ArthurMoury/nexo-suporte-ia/blob/HEAD/python_api/documents/'+example.file} target="_blank" rel="noreferrer">{example.file}<ArrowUpRight size={14}/></a><blockquote>{t(example.excerpt)}</blockquote></div>
        <p className={s.answer}><span>Resposta</span>{example.answer}</p></div>
      </div>
    </div>
  </section>);
}

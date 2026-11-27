import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { certificates } from './data/certificates';
import { localize } from './i18n';
import s from './Certificates.module.css';

const experienceTitles = /Claude|Agent Skills|AWS|incubação|expositor|oficina|REC’n’Play|Mostra/;
const groups = [
  ['IA, nuvem e experiências', certificates.filter(item=>experienceTitles.test(item.title))],
  ['Programação e dados', certificates.filter(item=>!experienceTitles.test(item.title))],
];

export default function Certificates({ onOpen }) {
  const section=useRef(null);
  useLayoutEffect(()=>{
    const resize=new ResizeObserver(()=>ScrollTrigger.refresh());
    resize.observe(section.current);
    return ()=>resize.disconnect();
  },[]);
  return localize(<section id="certificados" ref={section} className={s.section} aria-labelledby="certificates-title">
    <header><h2 id="certificates-title">Certificados</h2><a href="https://drive.google.com/drive/folders/1XRFKKlfDYoGV3jMZjAE0DvzvVM1JhHvk" target="_blank" rel="noreferrer">Ver pasta no Drive <ArrowUpRight size={16}/></a></header>
    {groups.map(([label,items])=><details key={label}><summary>{label}<small>{items.length}</small><ChevronDown size={19}/></summary>
      <ul>{items.map(item=><li key={item.id}><button onClick={()=>onOpen({image:item.image,title:item.title,caption:item.issuer,url:item.redacted?undefined:item.url})}><img src={item.thumbnail} alt="" width="64" height="44" loading="lazy"/><span>{item.title}<small>{item.issuer}</small></span><ArrowUpRight size={16}/></button></li>)}</ul>
    </details>)}
  </section>);
}

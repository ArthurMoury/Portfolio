import { useRef, useState } from 'react';
import { ArrowUpRight, Maximize2, X } from 'lucide-react';
import { localize } from './i18n';
import s from './ProjectEvidence.module.css';

export default function ProjectEvidence({ project }) {
  const dialog=useRef(null);
  const [moved,setMoved]=useState(false);
  const sync=project.id==='freesb';
  const title=sync?'Quadro compartilhado':project.name;
  return localize(<>
    <button className={s.trigger} type="button" onClick={()=>{setMoved(false);dialog.current.showModal();}}><Maximize2 size={15}/>{sync?'Testar sincronização':'Ver captura'}</button>
    <dialog ref={dialog} className={s.dialog} aria-label={title} onClick={e=>{if(e.target===dialog.current)dialog.current.close();}} onCancel={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}>
      <div className={s.body}><header><h2>{title}</h2><button aria-label="Fechar" onClick={()=>dialog.current.close()}><X size={20}/></button></header>
      {sync?<><div className={s.boards}>{['Participante A','Participante B'].map(person=><div key={person}><small>{person}</small><div className={s.board}><span className={s.note} data-moved={moved}>Ideia</span></div></div>)}</div>
        <p>Exemplo local de uma nota compartilhada entre dois participantes.</p><button className={s.trigger} type="button" onClick={()=>setMoved(!moved)}>Mover nota</button></>
        :<figure><img src={project.image} alt={project.imageType+': '+project.name}/><figcaption>{project.caption}</figcaption></figure>}
      </div>
    </dialog>
    {project.id==='sollie'&&<a href="/certificates/certificate-01.webp" target="_blank" rel="noreferrer">Pré-incubação no Porto Digital <ArrowUpRight size={15}/></a>}
  </>);
}

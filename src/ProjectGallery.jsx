import { useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import Github from './GithubIcon';
import { projects } from './data/portfolio';
import { localize, t } from './i18n';
import { leaveProject, projectFromLocation, setProjectLocation } from './projectNavigation';
import ProjectRing from './ProjectRing';
import s from './ProjectGallery.module.css';

const external = { target: '_blank', rel: 'noreferrer noopener' };

function ProjectDetail({ index, reduced, source, onClose }) {
  const dialog = useRef(null);
  const reveal = useRef(null);
  const closing = useRef(false);
  function dismiss() {
    if (closing.current) return;
    closing.current = true;
    const animation = reveal.current;
    if (!animation || reduced) { onClose(); return; }
    dialog.current.dataset.closing = 'true';
    animation.onfinish = onClose;
    animation.reverse();
  }
  const project = projects[index];
  useLayoutEffect(() => {
    const node = dialog.current, previousOverflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';
    let animation;
    if (!reduced && node.animate) {
      const box = node.getBoundingClientRect();
      const x = source ? (source.left + source.width / 2 - box.left - box.width / 2) * .12 : 0;
      const y = source ? (source.top + source.height / 2 - box.top - box.height / 2) * .12 : 16;
      animation = node.animate([
        { transform: `translate(${x}px,${y}px) scale(.94)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ], { duration: 360, fill: 'both', easing: 'cubic-bezier(.22,.74,.18,1)' });
    }
    reveal.current = animation;
    closing.current = false;
    return () => { if (animation) animation.onfinish = null; animation?.cancel(); node.close(); document.body.style.overflow = previousOverflow; };
  }, [source, reduced]);

  return localize(<dialog ref={dialog} className={s.dialog} aria-labelledby="project-detail-title"
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
    }}>
    <div className={s.dialogHeader}>
      <h3 id="project-detail-title">{project.name}</h3>
      <button type="button" autoFocus className={s.close} aria-label="Fechar projeto" onClick={dismiss}><X size={21} aria-hidden="true"/></button>
    </div>
    <div className={s.detailBody}>
      <div className={s.preview}><img src={project.image} alt={project.imageType + ': ' + project.name} width="1280" height="720" draggable={false}/></div>
      <div className={s.copy}>
        <p className={s.topic}>{project.topic}</p><p className={s.description}>{project.detail}</p>
        <ul className={s.stack} aria-label="Tecnologias">{project.tech.map(tech => <li key={tech}>{tech}</li>)}</ul>
        <div className={s.actions}>
          {project.repo && !project.private
            ? <a href={'https://github.com/' + project.repo} {...external} aria-label={'GitHub de ' + project.name}><Github size={16}/>GitHub</a>
            : <span>{project.private ? 'Código privado' : 'Código não publicado'}</span>}
          {project.id !== 'cortech' && (project.live
            ? <a href={project.live} {...external} aria-label={'Acessar ' + project.name}>Acessar</a>
            : <span>Acesso em atualização</span>)}
        </div>
      </div>
    </div>
  </dialog>);
}

export default function ProjectGallery({ reduced }) {
  const section = useRef(null), steering = useRef(null), links = useRef([]);
  const origin = useRef(null), previous = useRef(-1);
  const returnPosition = useRef(null);
  const [front, setFront] = useState(0), [highlighted, setHighlighted] = useState(null), [selected, setSelected] = useState(-1);

  useLayoutEffect(() => {
    function readLocation() {
      const index = projectFromLocation();
      origin.current = null;
      if (index >= 0) {
        const bounds = section.current.getBoundingClientRect();
        if (bounds.top >= innerHeight || bounds.bottom < 0) section.current.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      setSelected(index);
    }
    readLocation();
    window.addEventListener('popstate', readLocation); window.addEventListener('hashchange', readLocation);
    return () => { window.removeEventListener('popstate', readLocation); window.removeEventListener('hashchange', readLocation); };
  }, []);
  useLayoutEffect(() => {
    if (selected < 0 && previous.current >= 0) {
      links.current[previous.current]?.focus({ preventScroll: true });
      const position = returnPosition.current;
      returnPosition.current = null;
      if (position !== null) {
        // History traversal may restore the section anchor after closing the dialog.
        const restore = () => window.scrollTo({ top: position, behavior: 'instant' });
        restore();
        requestAnimationFrame(restore);
      }
    }
    previous.current = selected;
  }, [selected]);

  function open(index, trigger) {
    setHighlighted(null);
    returnPosition.current = window.scrollY;
    origin.current = trigger?.getBoundingClientRect() || null;
    setProjectLocation(index); setSelected(index);
  }
  function close() {
    const returning = history.state?.portfolioSheet;
    leaveProject();
    if (!returning) setSelected(-1);
  }
  function keys(event, index) {
    const last = projects.length - 1;
    let next;
    switch (event.key) {
      case 'ArrowRight': case 'ArrowDown': next = (index + 1) % projects.length; break;
      case 'ArrowLeft': case 'ArrowUp': next = (index + last) % projects.length; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault(); links.current[next].focus({ preventScroll: true });
  }

  return localize(<section id="projetos" ref={section} className={s.section} aria-labelledby="projects-title"
    data-project-open={selected >= 0 || undefined}>
    <div className={s.heading}>
      <div><h2 id="projects-title"><span>Minha bagagem</span>{' '}<span>em projetos.</span></h2><p className={s.hint}>Escolha um projeto para ver os detalhes.</p></div>
      <nav className={s.index} aria-label="Índice de projetos"><ol>
        {projects.map((project, i) => <li key={project.id}>
          <a ref={node => { links.current[i] = node; }} href={'#projeto-' + project.id} id={'projeto-' + project.id}
            aria-label={t('Ver projeto') + ': ' + project.name} aria-haspopup="dialog" data-front={(highlighted ?? front) === i}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setHighlighted(i); }} onPointerLeave={() => setHighlighted(null)}
            onKeyDown={event => keys(event, i)}
            onFocus={event => { if (event.currentTarget.matches(':focus-visible')) steering.current?.(i); }}
            onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
              event.preventDefault(); open(i, event.currentTarget);
            }}>
            <span className={s.number} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className={s.name}>{project.name}</span>
          </a>
        </li>)}
      </ol></nav>
    </div>
    <ProjectRing reduced={reduced} highlighted={highlighted} steering={steering} onFront={setFront} onHighlight={setHighlighted} onOpen={open}/>
    {selected >= 0 && <ProjectDetail index={selected} reduced={reduced} source={origin.current} onClose={close}/>}
  </section>);
}

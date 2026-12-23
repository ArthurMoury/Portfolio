import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Mail, Menu, X } from 'lucide-react';
import { animate } from 'motion';
import { chapters, interests, profile, projects } from './data/portfolio';
import { certificates } from './data/certificates';
import { toolCategories, tools } from './data/tools';
import { chosen, setLanguage, t, useLanguage } from './i18n';
import { asset } from './world/math';
import Github from './GithubIcon';
import SubjectSelect from './SubjectSelect';

const external = { target: '_blank', rel: 'noreferrer noopener' };
const cvLink = import.meta.env.VITE_CV_URL || asset(profile.cv);
const go = (id, behavior = 'smooth') => document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });

function Linkedin({ size = 18 }) { return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.450 20.450h-3.550v-5.570c0-1.330-.030-3.040-1.850-3.040-1.850 0-2.140 1.450-2.140 2.940v5.670H9.350V9h3.410v1.560h.050c.480-.900 1.640-1.850 3.370-1.850 3.600 0 4.270 2.370 4.270 5.460v6.280ZM5.340 7.430a2.060 2.060 0 1 1 0-4.130 2.060 2.060 0 0 1 0 4.130ZM7.120 20.450H3.560V9h3.560v11.450Z"/></svg>; }

function Languages({ onPick }) {
  const current = useLanguage();
  return <div className="languages" role="group" aria-label={t('Idioma')} data-current={current}>{[['pt', 'PT', 'Português'], ['en', 'EN', 'English']].map(([code, short, name]) => <button key={code} type="button" lang={code} aria-label={name} aria-pressed={current === code} onClick={() => { setLanguage(code); onPick?.(); }}>{short}</button>)}</div>;
}

const LINKS = [['sobre', 'Quem sou'], ['projetos', 'Projetos'], ['trajetoria', 'Trajetória'], ['ferramentas', 'Ferramentas'], ['certificados', 'Certificados']];
function Navigation({ state }) {
  const [open, setOpen] = useState(false), button = useRef(null), hidden = state.nav === 'hidden';
  useEffect(() => { if (hidden) setOpen(false); }, [hidden]);
  useEffect(() => { document.documentElement.style.overflow = open ? 'hidden' : ''; return () => { document.documentElement.style.overflow = ''; }; }, [open]);
  const jump = id => e => { e.preventDefault(); setOpen(false); document.documentElement.style.overflow = ''; go(id); history.replaceState(null, '', `#${id}`); };
  const keys = e => {
    if (!open) return; if (e.key === 'Escape') { setOpen(false); button.current?.focus(); }
    if (e.key === 'Tab') { const all = [...e.currentTarget.querySelectorAll('a,button')].filter(x => x.offsetParent), first = all[0], last = all.at(-1); if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  };
  return <header className="nav" data-state={state.nav} data-open={open} inert={hidden} onKeyDown={keys}>
    <a className="nav-home" href="#inicio" onClick={jump('inicio')} aria-label={t('Voltar ao início')}><img src={asset('/images/arthur-avatar.webp')} alt="" width="34" height="34"/><span>Arthur Moury</span></a>
    <nav id="menu" aria-label={t('Navegação principal')}>{LINKS.map(([id, label]) => <a key={id} href={`#${id}`} onClick={jump(id)} aria-current={state.section === id ? 'location' : undefined}>{t(label)}</a>)}</nav>
    <div className="nav-side"><Languages/><a className="talk" href="#contato" onClick={jump('contato')}>{t('Vamos conversar')}</a>
      <button ref={button} type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={t(open ? 'Fechar menu' : 'Abrir menu')} onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button></div>
  </header>;
}

function Hero({ still, booting, onLanguage }) {
  return <section id="inicio" className="hero"><h1 className="sr">Arthur Moury</h1>
    {still && <picture><source media="(max-width: 819px)" srcSet={asset('/images/abertura-m.webp')}/><img className="hero-still" src={asset('/images/abertura.webp')} alt="" width="1600" height="900"/></picture>}
    {!still && booting !== 'done' && <div className="screen" data-screen><div className="choose" role="group" aria-label="Escolha seu idioma. Choose your language." data-ready={booting === 'ready'} inert={booting !== 'ready'}>
      <button type="button" lang="pt-BR" onClick={() => onLanguage('pt')}>Português</button><button type="button" lang="en" onClick={() => onLanguage('en')}>English</button></div></div>}
  </section>;
}

function About({ still }) {
  return <section id="sobre" className="about" aria-labelledby="sobre-titulo"><div className="pin">
    {still ? <img className="about-photo" src={asset('/images/arthur-profile.webp')} alt="Arthur Moury" width="960" height="960"/> : <div className="hit badge-hit" data-hit="badge" role="img" aria-label={t('Crachá de Arthur Moury. Arraste para balançar.')}/>}
    <div className="about-copy">
      <h2 id="sobre-titulo" data-about>{t('Quem sou')}</h2>
      <div data-about><p className="lead">{t('Cheguei à metade da graduação em Ciência da Computação construindo agentes de IA, automações e produtos digitais.')}</p>
        <p>{t('Estudo na CESAR School, em Recife, com conclusão prevista para dezembro de 2028.')}</p>
        <ul className="interests">{interests.map(i => <li key={i}>{t(i)}</li>)}</ul></div>
      <div className="social" data-about><a href={profile.linkedin} {...external}><Linkedin/>LinkedIn</a><a href={profile.github} {...external}><Github size={18}/>GitHub</a><a href={`mailto:${profile.email}`}><Mail size={18}/>{t('E-mail')}</a></div>
    </div></div></section>;
}

function Projects({ still, stage, onOpen }) {
  const list = useRef([]);
  const focus = i => { const g = stage.current?.gallery; if (g) { g.focus = i; if (i >= 0) g.turnTo(i); } };
  const keys = (e, i) => { const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; const to = step ? (i + step + projects.length) % projects.length : e.key === 'Home' ? 0 : e.key === 'End' ? projects.length - 1 : -1; if (to >= 0) { e.preventDefault(); list.current[to].focus({ preventScroll: true }); } };
  const open = i => e => { const hit = e.currentTarget.dataset.hit ? e.currentTarget : document.querySelectorAll('[data-hit=ring]')[i]; onOpen({ kind: 'project', index: i, from: still ? e.currentTarget.getBoundingClientRect() : hit?.style.visibility === 'visible' ? hit.getBoundingClientRect() : null, back: list.current[i] || e.currentTarget }); };
  return <section id="projetos" className="projects" aria-labelledby="projetos-titulo"><div className="pin" data-drag="ring">
    <h2 id="projetos-titulo"><span data-rise><span>{t('Minha bagagem')}</span></span> <span data-rise><span>{t('em projetos.')}</span></span></h2>
    {!still && projects.map((p, i) => <button key={p.id} type="button" className="hit" data-hit="ring" tabIndex={-1} aria-hidden="true" onPointerEnter={e => { if (e.pointerType === 'mouse' && stage.current) stage.current.gallery.hover = i; }} onPointerLeave={() => { if (stage.current) stage.current.gallery.hover = -1; }} onClick={open(i)}/>)}
    <ol className={still ? 'covers' : 'keyboard-list'}>{projects.map((p, i) => <li key={p.id}><button type="button" ref={e => { list.current[i] = e; }} aria-haspopup="dialog" data-light={i % 2 === 0} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) focus(i); }} onBlur={() => focus(-1)} onKeyDown={e => keys(e, i)} onClick={open(i)}>{still && <img src={asset(p.mark)} alt="" loading="lazy" width="240" height="180"/>}<span>{p.name}</span></button></li>)}</ol>
  </div></section>;
}

function Journey({ still, stage }) {
  return <section id="trajetoria" className="journey" aria-labelledby="trajetoria-titulo"><div className="pin">
    <h2 id="trajetoria-titulo" data-wall-title>{t('Minha trajetória')}</h2>
    {chapters.map((c, i) => <article key={c.id} className="chapter" data-chapter={i} data-side={i % 2 ? 'right' : 'left'} onFocus={() => { const s = stage.current; if (s && s.gallery.weights[i] < .5) scrollTo({ top: s.chapterScroll(i), behavior: 'instant' }); }}>
      {still && <img className="chapter-image" src={asset(c.featureImage || c.image)} alt={t(c.featureCaption || c.caption)} loading="lazy" width={c.featureSize[0]} height={c.featureSize[1]}/>}
      <div><p className="chapter-date">{t(c.marker)}</p><h3>{t(c.organization)}</h3><p className="chapter-role">{t(c.role)}</p><p>{t(c.story)}</p>
        {c.flow && <ol className="flow">{c.flow.map(f => <li key={f}>{t(f)}</li>)}</ol>}
        {c.client && c.id !== 'gaita-hero' && <p className="client"><span>{t('Cliente')}</span><img data-plate={c.client === 'Edenred'} src={asset(c.clientLogo)} alt={c.client} height="30" width="110" loading="lazy"/></p>}
        {c.site && <a className="text-link" href={c.site} {...external} tabIndex={0}>{t('Documentação no Google Sites')}<ArrowUpRight size={16}/></a>}</div>
    </article>)}
  </div></section>;
}

function Tools({ still, stage, onOpen }) {
  const [category, setCategory] = useState('all');
  const shown = tools.filter(x => category === 'all' || x.category === category), belt = () => stage.current?.belt;
  const pick = c => { setCategory(c); belt()?.filter(c); };
  const open = i => e => onOpen({ kind: 'tool', index: i, from: still || e.currentTarget.dataset.hit ? e.currentTarget.getBoundingClientRect() : null, back: e.currentTarget });
  const focus = i => { const b = belt(); if (!b) return; b.focus = i; if (i >= 0) { b.center(i); } };
  return <section id="ferramentas" className="tools" aria-labelledby="ferramentas-titulo"><div className="pin" data-drag="tools">
    <div className="tools-head"><h2 id="ferramentas-titulo"><span data-rise><span>{t('Minhas ferramentas')}</span></span></h2>
      <div className="filters" role="group" aria-label={t('Filtrar ferramentas')}>{['all', ...toolCategories].map(c => <button key={c} type="button" aria-pressed={category === c} onClick={e => { pick(c); const strip = e.currentTarget.parentElement; strip.scrollTo({ left: e.currentTarget.offsetLeft - (strip.clientWidth - e.currentTarget.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); }}>{t(c === 'all' ? 'Todas' : c)}</button>)}</div></div>
    {still ? <ul className="tool-grid">{shown.map(x => <li key={x.id}><button type="button" onClick={open(tools.indexOf(x))} style={{ '--c': x.color }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={x.path}/></svg>{x.name}</button></li>)}</ul> : <>
      {tools.map((x, i) => <button key={x.id} type="button" className="hit tool-hit" data-hit="tool" tabIndex={-1} aria-hidden="true" onPointerEnter={e => { if (e.pointerType === 'mouse' && belt()) belt().hover = i; }} onPointerLeave={() => { if (belt()) belt().hover = -1; }} onClick={open(i)}><span>{x.name}</span></button>)}
      <ul className="keyboard-list" aria-label={t('Lista de ferramentas')}>{shown.map(x => { const i = tools.indexOf(x); return <li key={x.id}><button type="button" aria-haspopup="dialog" onFocus={() => focus(i)} onBlur={() => focus(-1)} onClick={open(i)}>{x.name}</button></li>; })}</ul></>}
  </div></section>;
}

function Certificates({ still, stage, onOpen }) {
  const belt = () => stage.current?.belt;
  const open = i => e => onOpen({ kind: 'certificate', index: i, from: still || e.currentTarget.dataset.hit ? e.currentTarget.getBoundingClientRect() : null, back: e.currentTarget });
  const focus = i => { const b = belt(); if (!b) return; b.sheetFocus = i; if (i >= 0) { const s = b.sheets[i]; b.rows[s.row] = -s.slot * b.cg; } };
  return <section id="certificados" className="certificates" aria-labelledby="certificados-titulo"><div className="pin" data-drag="certs">
    <div className="certificates-head"><h2 id="certificados-titulo"><span data-rise><span>{t('Certificados')}</span></span></h2><a className="text-link" href={profile.drive} {...external}>{t('Ver pasta no Drive')}<ArrowUpRight size={17}/></a></div>
    {still ? <ul className="certificate-grid">{certificates.map((c, i) => <li key={c.id}><button type="button" onClick={open(i)}><img src={asset(c.thumbnail)} alt="" width={c.width} height={c.height} loading="lazy"/><span>{t(c.title)}</span></button></li>)}</ul> : <>
      {certificates.map((c, i) => <button key={c.id} type="button" className="hit certificate-hit" data-hit="cert" tabIndex={-1} aria-hidden="true" onPointerEnter={e => { if (e.pointerType === 'mouse' && belt()) belt().sheetHover = i; }} onPointerLeave={() => { if (belt()) belt().sheetHover = -1; }} onClick={open(i)}><span>{t(c.title)}</span></button>)}
      <ul className="keyboard-list" aria-label={t('Lista de certificados')}>{certificates.map((c, i) => <li key={c.id}><button type="button" aria-haspopup="dialog" onFocus={() => focus(i)} onBlur={() => focus(-1)} onClick={open(i)}>{t(c.title)}</button></li>)}</ul></>}
  </div></section>;
}

function Contact() {
  const [errors, setErrors] = useState({}), [draft, setDraft] = useState(null), [subject, setSubject] = useState(''), [status, setStatus] = useState('');
  const submit = e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.currentTarget)), next = {};
    if (v.name.trim().length < 2) next.name = 'Informe seu nome com pelo menos 2 caracteres.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) next.email = 'Informe um e-mail válido.';
    if (!v.subject) next.subject = 'Escolha o assunto da conversa.';
    if (v.message.trim().length < 10) next.message = 'Conte um pouco mais: use pelo menos 10 caracteres.';
    setErrors(next); setStatus('');
    if (Object.keys(next).length) { setDraft(null); document.getElementById(`contact-${Object.keys(next)[0]}`)?.focus(); return; }
    setDraft({ subject: t(v.subject), body: `${t('Olá, Arthur!')}\n\n${v.message.trim()}\n\n${v.name.trim()}\n${v.email.trim()}` });
  };
  const copy = async () => { try { await navigator.clipboard.writeText(`${t('Para')}: ${profile.email}\n${t('Assunto')}: ${draft.subject}\n\n${draft.body}`); setStatus('Mensagem copiada. Cole no seu e-mail para enviar.'); } catch { setStatus('Não foi possível copiar. Use o link para abrir seu e-mail.'); } };
  const field = id => ({ id: `contact-${id}`, name: id, required: true, 'aria-invalid': !!errors[id], 'aria-describedby': errors[id] ? `error-${id}` : undefined, onChange: () => { setDraft(null); if (errors[id]) setErrors(p => ({ ...p, [id]: undefined })); } });
  const error = id => errors[id] && <span className="error" id={`error-${id}`}>{t(errors[id])}</span>;
  return <div className="daylight">
    <section id="curriculo" className="resume" aria-labelledby="curriculo-titulo"><h2 id="curriculo-titulo">{t('Currículo')}</h2><div><p>{t('Formação, experiência e projetos em um documento.')}</p><a className="solid" href={cvLink} {...external}>{t('Currículo em PDF')}<ArrowUpRight size={18}/></a></div></section>
    <section id="contato" className="contact" aria-labelledby="contato-titulo"><div><h2 id="contato-titulo">{t('Vamos conversar')}</h2><a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a><div className="social"><a href={profile.linkedin} {...external}><Linkedin/>LinkedIn</a><a href={profile.github} {...external}><Github size={18}/>GitHub</a></div></div>
      <form noValidate onSubmit={submit}><p>{t('Prepare a mensagem e envie pelo seu aplicativo de e-mail.')}</p>
        <div className="row"><div><label htmlFor="contact-name">{t('Seu nome')}</label><input {...field('name')} autoComplete="name" maxLength={100}/>{error('name')}</div><div><label htmlFor="contact-email">{t('Seu e-mail')}</label><input {...field('email')} type="email" autoComplete="email" maxLength={150}/>{error('email')}</div></div>
        <div><label id="subject-label" htmlFor="contact-subject">{t('Sobre o que vamos conversar?')}</label><SubjectSelect value={subject} onChange={v => { setSubject(v); setDraft(null); setErrors(p => ({ ...p, subject: undefined })); }} invalid={!!errors.subject} describedBy={errors.subject ? 'error-subject' : undefined}/>{error('subject')}</div>
        <div><label htmlFor="contact-message">{t('Conte um pouco')}</label><textarea {...field('message')} rows={4} maxLength={1800}/>{error('message')}</div>
        <button className="solid" type="submit">{t('Preparar e-mail')}</button>
        <div className="status" aria-live="polite">{draft && <div><p><Check size={18}/>{t('Mensagem pronta para revisar.')}</p><a className="text-link" href={`mailto:${profile.email}?subject=${encodeURIComponent(`[${t('Portfólio')}] ${draft.subject}`)}&body=${encodeURIComponent(draft.body)}`}>{t('Abrir meu e-mail')}<ArrowUpRight size={16}/></a><button type="button" className="text-link" onClick={copy}><Copy size={15}/>{t('Copiar mensagem')}</button></div>}{status && <p>{t(status)}</p>}</div>
      </form></section></div>;
}

function End({ still, show, onMotion }) {
  return <footer id="fim" className="end"><div className="pin"><div className="signature" data-show={still || show}><p>Arthur Moury</p><div><a href="#inicio" onClick={e => { e.preventDefault(); go('inicio', still ? 'auto' : 'instant'); }}>{t('Voltar ao início')}</a><button type="button" onClick={onMotion}>{t(still ? 'Ativar animações' : 'Reduzir animações')}</button></div></div></div></footer>;
}

function Sheet({ value, onClose, onIndex, stage }) {
  const dialog = useRef(null), veil = useRef(null), media = useRef(null), copy = useRef(null), closing = useRef(false), exit = useRef(null);
  const { kind, index, from } = value, item = { project: projects, tool: tools, certificate: certificates }[kind][index];
  const quick = document.documentElement.dataset.mode === 'static';
  const flip = () => { const b = media.current.getBoundingClientRect(); return from && from.width ? { x: from.left + from.width / 2 - b.left - b.width / 2, y: from.top + from.height / 2 - b.top - b.height / 2, s: Math.max(from.width / b.width, .12) } : { x: 0, y: 70, s: .86 }; };
  useEffect(() => {
    const d = dialog.current, root = document.documentElement; d.showModal(); exit.current.focus({ preventScroll: true }); root.style.overflow = 'hidden'; let timer; const el = media.current.animate ? media.current : null;
    if (!quick) { const f = flip(), ease = [.2, .8, .2, 1]; animate(veil.current, { opacity: [0, 1] }, { duration: .45 }); if (el) animate(el, { transform: [`translate(${f.x}px,${f.y}px) scale(${f.s})`, 'translate(0px,0px) scale(1)'], opacity: [from ? .6 : 0, 1] }, { duration: .62, ease }); [...copy.current.children].forEach((c, i) => animate(c, { opacity: [0, 1], transform: ['translateY(22px)', 'translateY(0px)'] }, { duration: .5, delay: .16 + i * .05, ease })); timer = setTimeout(() => { if (stage.current) stage.current.paused = true; }, 500); }
    return () => { clearTimeout(timer); if (stage.current) stage.current.paused = false; root.style.overflow = ''; if (d.open) d.close(); };
  }, []);
  const close = async () => {
    if (closing.current) return; closing.current = true; if (stage.current) stage.current.paused = false;
    if (!quick) { const f = flip(), o = { duration: .38, ease: [.5, 0, .75, .2] }; [...copy.current.children].forEach(c => animate(c, { opacity: 0, transform: 'translateY(14px)' }, { duration: .2 })); animate(media.current, { transform: `translate(${f.x}px,${f.y}px) scale(${f.s})`, opacity: 0 }, o); await animate(veil.current, { opacity: 0 }, o).finished?.catch?.(() => {}); }
    onClose(); setTimeout(() => value.back?.focus?.({ preventScroll: true }), 60);
  };
  const step = n => { const to = (index + n + projects.length) % projects.length; onIndex(to); if (!quick) { animate(media.current, { opacity: [0, 1], transform: [`translate(${n * 46}px,0px) scale(1)`, 'translate(0px,0px) scale(1)'] }, { duration: .45, ease: [.2, .8, .2, 1] }); animate(copy.current, { opacity: [0, 1] }, { duration: .45 }); } };
  const keys = e => { if (kind === 'project' && !e.altKey) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); } };
  return <dialog ref={dialog} className="sheet" data-kind={kind} aria-labelledby="sheet-title" onKeyDown={keys} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget || e.target === veil.current) close(); }}>
    <div className="veil" ref={veil}/>
    <div className="sheet-body" data-lenis-prevent>
      <div className="sheet-media" ref={media} data-mark={item.id === 'cortech'} style={kind === 'tool' ? { '--c': item.color } : kind === 'certificate' ? { '--ratio': item.width / item.height } : undefined}>
        {kind === 'project' && <img key={item.id} src={asset(item.image)} alt={`${t(item.imageType)}, ${item.name}`}/>}
        {kind === 'tool' && <svg viewBox="0 0 24 24" aria-hidden="true">{[5, 4, 3, 2, 1, 0].map(n => <path key={n} d={item.path} transform={`translate(${n * .16} ${n * .16})`} data-depth={n}/>)}</svg>}
        {kind === 'certificate' && <img src={asset(item.image)} alt={t(item.title)} width={item.width} height={item.height}/>}
      </div>
      <div className="sheet-copy" ref={copy}>
        <h2 id="sheet-title">{kind === 'certificate' ? t(item.title) : item.name}</h2>
        {kind === 'project' && <><p className="sheet-lead">{t(item.detail)}</p><div className="stack"><h3>{t('Tecnologias')}</h3><ul>{item.tech.map(x => <li key={x}>{x}</li>)}</ul></div>
          <div className="sheet-actions">{item.live && <a className="solid" href={item.live} {...external}>{t('Acessar produto')}<ArrowUpRight size={18}/></a>}{item.repo && !item.private ? <a className="outline" href={`https://github.com/${item.repo}`} {...external}><Github size={18}/>GitHub</a> : <span>{t(item.private ? 'Código privado' : 'Código não publicado')}</span>}</div></>}
        {kind === 'tool' && <><p className="sheet-lead">{getText(item)}</p><p className="muted">{t(item.category)}</p></>}
        {kind === 'certificate' && <><p className="muted">{item.issuer}</p>{!item.redacted && <a className="text-link" href={item.url} {...external}>{t('Ver original no Drive')}<ArrowUpRight size={16}/></a>}</>}
      </div>
      <div className="sheet-tools">{kind === 'project' && <><button type="button" onClick={() => step(-1)} aria-label={t('Projeto anterior')}><ArrowLeft size={20}/></button><button type="button" onClick={() => step(1)} aria-label={t('Próximo projeto')}><ArrowRight size={20}/></button></>}<button ref={exit} type="button" onClick={close} aria-label={t('Fechar')}><X size={22}/></button></div>
    </div></dialog>;
}
const getText = item => (document.documentElement.lang === 'en' ? item.en : item.pt);

export default function App() {
  useLanguage();
  const [still, setStill] = useState(() => document.documentElement.dataset.mode === 'static'), stage = useRef(null), canvas = useRef(null);
  const [state, setState] = useState({ nav: still ? 'full' : 'hidden', section: 'inicio', power: true, idle: false, end: false }), [booting, setBooting] = useState('start'), [sheet, setSheet] = useState(null);
  useEffect(() => { document.documentElement.dataset.mode = still ? 'static' : 'stage'; }, [still]);
  useEffect(() => {
    if (still) return; let dead = false; const skip = location.hash.length > 1 || scrollY > 200;
    const root = document.documentElement; if (!skip) { root.style.overflow = 'hidden'; history.scrollRestoration = 'manual'; scrollTo(0, 0); } else setBooting('done');
    import('./world/stage').then(({ Stage }) => {
      if (dead) return; const s = stage.current = new Stage(canvas.current, { skip, onState: setState, onBoot: () => { if (chosen) pick(document.documentElement.lang === 'en' ? 'en' : 'pt'); else setBooting('ready'); } });
      label(s); if (import.meta.env.DEV) window.__stage = s;
      return s.ready.then(() => { root.dataset.ready = '1'; if (location.hash.length > 1) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' }); });
    }).catch(e => { console.error(e); if (!dead) { root.style.overflow = ''; stage.current?.dispose(); stage.current = null; setStill(true); setState(x => ({ ...x, nav: 'full' })); } });
    return () => { dead = true; stage.current?.dispose(); stage.current = null; };
  }, [still]);
  const language = useLanguage();
  const label = s => s?.ready.then(() => s.badge?.label(asset('/images/arthur-profile.webp'), [t('Ciência da Computação'), 'CESAR School']));
  useEffect(() => { label(stage.current); }, [language]);
  const pick = code => { setLanguage(code); setBooting('leaving'); stage.current?.enter(); setTimeout(() => { setBooting('done'); document.documentElement.style.overflow = ''; }, 1500); };
  const motion = () => { const next = still ? 'full' : 'reduce', u = new URL(location.href); u.hash = ''; u.searchParams.delete('motion'); try { localStorage.setItem('portfolio-motion', next); history.replaceState(null, '', u); location.reload(); } catch { u.searchParams.set('motion', next); location.href = u; } };
  return <>
    <a className="skip" href="#sobre">{t('Pular para o conteúdo')}</a>
    {!still && <canvas ref={canvas} className="world" aria-hidden="true"/>}
    <Navigation state={still ? { ...state, nav: 'full' } : state}/>
    {!still && <><button type="button" className="power" data-hit="power" aria-pressed={state.power} disabled={!state.idle} aria-label={t(state.power ? 'Desligar tela' : 'Ligar tela')} onClick={() => { stage.current?.room.toggle(); }}/><p className="power-note" role="status" data-show={!state.power && state.idle && !state.end}>{!state.power && state.idle ? t('Ligue a tela para continuar') : ''}</p></>}
    <main><Hero still={still} booting={booting} onLanguage={pick}/><About still={still}/><Projects still={still} stage={stage} onOpen={setSheet}/><Journey still={still} stage={stage}/><Tools still={still} stage={stage} onOpen={setSheet}/><Certificates still={still} stage={stage} onOpen={setSheet}/><Contact/></main>
    <End still={still} show={state.end} onMotion={motion}/>
    {sheet && <Sheet value={sheet} stage={stage} onIndex={index => setSheet(s => ({ ...s, index, from: null }))} onClose={() => setSheet(null)}/>}
  </>;
}

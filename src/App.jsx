import { localize, setLanguage, t, useLanguage } from './i18n';
import { lazy, Suspense, Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, X, Menu, Mail, Copy, MapPin, FileDown } from 'lucide-react';
import { profile } from './data/portfolio';
import { usePageMotion, useReducedMotion } from './motion';
import s from './App.module.css';
import LanguageSwitch from './LanguageSwitch';
import KineticHero from './KineticHero';
import Certificates from './Certificates';
import FooterSignature from './FooterSignature';
import SubjectSelect from './SubjectSelect';
import ProjectGallery from './ProjectGallery';
import Github from './GithubIcon';
import Career from './Career';

const Lanyard = lazy(() => import('./components/react-bits/Lanyard'));
const GlowCursor = lazy(() => import('./components/react-bits/GlowCursor'));

const external = { target: '_blank', rel: 'noreferrer noopener' };

function Linkedin({size=18}) { return localize(<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="2"/><path fill="var(--deepest)" d="M6 10h3v9H6zm1.5-5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2M11 10h3v1.3c.6-1 1.4-1.5 2.7-1.5 2.2 0 3.3 1.4 3.3 4V19h-3v-4.7c0-1.4-.5-2-1.5-2S14 13 14 14.3V19h-3z"/></svg>); }

function LinkButton({ href, children, secondary = false, ...props }) {
  return localize(<a href={href} className={`${s.button} ${secondary ? s.buttonSecondary : ''}`} {...props}>{children}<ArrowUpRight size={18} aria-hidden="true" /></a>);
}

function Navigation({ activeSection, visible }) {
  const [open,setOpen] = useState(false);
  const menu = useRef(null);
  const close=()=>setOpen(false);
  useEffect(()=>{
    if(!open)return;
    const main=document.querySelector('main'), oldOverflow=document.body.style.overflow;
    main.inert=true;document.body.style.overflow='hidden';
    const resize=()=>{if(innerWidth>=900)setOpen(false);};
    window.addEventListener('resize',resize);
    return()=>{main.inert=false;document.body.style.overflow=oldOverflow;window.removeEventListener('resize',resize);};
  },[open]);
  const keys=e=>{
    if(e.key==='Escape'){close();menu.current?.focus();}
    if(e.key==='Tab'&&open){
      const controls=[...e.currentTarget.querySelectorAll('a,button')].filter(el=>el.getClientRects().length);
      const first=controls[0],last=controls.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  };
  return localize(<header inert={!visible} className={`${s.navigation} ${visible?s.navigationVisible:''}`} onKeyDown={keys}>
    <div className={`${s.container} ${s.navInner}`}>
      <a className={s.navHome} href="#inicio" aria-label="Voltar ao início"><img draggable={false} src="/images/arthur-profile.webp" alt="" width="32" height="32"/><span>Arthur Moury</span></a>
      <nav id="site-menu" className={`${s.navLinks} ${open?s.navOpen:''}`} aria-label="Navegação principal">{[['sobre','Quem sou'],['projetos','Projetos'],['trajetoria','Trajetória'],['pratica-ia','IA na prática'],['certificados','Certificados']].map(([id,label])=>localize(<a key={id} href={`#${id}`} onClick={close} aria-current={activeSection===id?'location':undefined}>{label}</a>))}</nav>
      <div className={s.navActions}><LanguageSwitch/><a href="#contato" onClick={close} className={s.navContact} aria-label="Vamos conversar" aria-current={activeSection==='contato'?'location':undefined}><span>Vamos conversar</span><ArrowUpRight size={16} /></a><button ref={menu} className={s.menuButton} aria-label={open?'Fechar menu':'Abrir menu'} aria-expanded={open} aria-controls="site-menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
    </div>
  </header>);
}

function About({showLanyard}) {
  const portrait = useRef(null);
  return localize(<section id="sobre" className={s.about} aria-labelledby="about-title" data-context="pessoa"><div className={s.aboutStage}>
    {showLanyard&&<Suspense fallback={null}><Lanyard portraitRef={portrait} frontImage="/images/arthur-profile.webp" size={.7} cardColor="#232629" strapColor="#52565a" breeze={.24} finish="matte" /></Suspense>}
    <div className={`${s.container} ${s.aboutGrid}`}>
    <figure ref={portrait} className={s.aboutPortrait} data-about-photo aria-label="Arthur Moury"><div className={s.passStill}><img draggable={false} src="/images/arthur-profile.webp" width="960" height="960" alt="Arthur Moury"/><strong>Arthur Moury</strong></div>
    </figure>
    <div className={s.aboutCopy}>
      <h2 id="about-title">Quem sou</h2>
      <p className={s.aboutLead}>Gosto de trabalhar com curadoria de conteúdo com IA, construir agentes e testar as respostas que eles dão. No desenvolvimento full stack, meu foco é criar produtos que resolvam problemas de negócio.</p>
      <p className={s.aboutText}>Ciência da Computação na CESAR School, em Recife. Conclusão prevista para dezembro de 2028.</p>
      <div className={s.aboutLinks}><a href={profile.linkedin} {...external}><Linkedin size={17}/>LinkedIn</a><a href={profile.github} {...external}><Github size={17}/>GitHub</a><a href={`mailto:${profile.email}`}><Mail size={17}/>E-mail</a></div>
    </div>
  </div></div></section>);
}

function Curriculum() {
  return localize(<section id="curriculo" className={s.curriculum} data-context="pessoa"><div className={`${s.container} ${s.curriculumInner}`}><FileDown aria-hidden="true" size={46} strokeWidth={1.2}/><div><h2>Currículo</h2><p>Formação e experiência em PDF.</p></div><LinkButton href="/Arthur-Moury-CV.pdf" {...external}>Abrir currículo</LinkButton></div></section>);
}

function Contact({ reduced }) {
  const form = useRef(null);
  const [errors,setErrors] = useState({});
  const [draft,setDraft] = useState(null);
  const [subject,setSubject] = useState('');
  const [copyStatus,setCopyStatus] = useState('');
  const submit = e => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const next = {};
    if(values.name.trim().length < 2) next.name = 'Informe seu nome com pelo menos 2 caracteres.';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Informe um e-mail válido.';
    if(!values.subject) next.subject = 'Escolha o assunto da conversa.';
    if(values.message.trim().length < 10) next.message = 'Conte um pouco mais: use pelo menos 10 caracteres.';
    setErrors(next); setCopyStatus('');
    if(Object.keys(next).length) { setDraft(null); document.getElementById(`contact-${Object.keys(next)[0]}`)?.focus(); return; }
    setDraft({ ...values, subject:t(values.subject), body:`${t('Olá, Arthur!')}\n\n${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}` });
  };
  const copy = async () => { try { await navigator.clipboard.writeText(`${t('Para')}: ${profile.email}\n${t('Assunto')}: ${draft.subject}\n\n${draft.body}`); setCopyStatus('Mensagem copiada. Cole no seu e-mail para enviar.'); } catch { setCopyStatus('Não foi possível copiar. Use o link para abrir seu e-mail.'); } };
  const props = id => ({ id:`contact-${id}`,name:id,'aria-invalid':!!errors[id],'aria-describedby':errors[id] ? `error-${id}` : undefined,onChange:() => { setDraft(null); if(errors[id]) setErrors(prev=>({...prev,[id]:undefined})); } });
  return localize(<section id="contato" className={s.contact} data-section="contato" data-context="pessoa" aria-labelledby="contact-title"><div className={`${s.container} ${s.contactGrid}`}><div className={s.contactCopy}><h2 id="contact-title">Vamos conversar</h2><a className={s.contactEmail} href={`mailto:${profile.email}`}>{profile.email}<ArrowUpRight size={20} /></a><div className={s.contactLinks}><a href={profile.linkedin} {...external}>LinkedIn<ArrowUpRight size={15} /></a><a href={profile.github} {...external}>GitHub<ArrowUpRight size={15} /></a><a href="/Arthur-Moury-CV.pdf" target="_blank">Currículo<ArrowUpRight size={15} /></a></div><p className={s.address}><MapPin size={15} /> Recife, Pernambuco</p></div><form ref={form} className={s.contactForm} noValidate onSubmit={submit}>
      <p><span>Prepare a mensagem e envie pelo seu aplicativo de e-mail.</span></p>
      <div className={s.formField}><label htmlFor="contact-name">Seu nome <span>(obrigatório)</span></label><input {...props('name')} autoComplete="name" maxLength={100} required placeholder="Como posso te chamar?" />{errors.name && <span className={s.fieldError} id="error-name">{errors.name}</span>}</div>
      <div className={s.formField}><label htmlFor="contact-email">Seu e-mail <span>(obrigatório)</span></label><input {...props('email')} type="email" autoComplete="email" maxLength={150} required placeholder="voce@exemplo.com" />{errors.email && <span className={s.fieldError} id="error-email">{errors.email}</span>}</div>
      <div className={s.formField}><label id="subject-label" htmlFor="contact-subject">Sobre o que vamos conversar?</label><SubjectSelect value={subject} onChange={value=>{setSubject(value);setDraft(null);setErrors(previous=>({...previous,subject:undefined}));}} invalid={!!errors.subject} describedBy={errors.subject?'error-subject':undefined}/>{errors.subject && <span className={s.fieldError} id="error-subject">{errors.subject}</span>}</div>
      <div className={s.formField}><label htmlFor="contact-message">Conte um pouco <span>(obrigatório)</span></label><textarea {...props('message')} required rows={3} maxLength={1800} placeholder="O que você tem em mente?" />{errors.message && <span className={s.fieldError} id="error-message">{errors.message}</span>}</div>
      <button className={s.button} type="submit">Preparar e-mail<ArrowUpRight size={19} /></button>
      <div className={s.formStatus} aria-live="polite">{Object.values(errors).some(Boolean) && <p>Confira os campos indicados para continuar.</p>}{draft && <div className={s.draft}><strong><Check size={17} /> Mensagem pronta para revisar.</strong><p>Abra seu aplicativo e envie quando estiver tudo certo.</p><div><a href={`mailto:${profile.email}?subject=${encodeURIComponent(`[${t('Portfólio')}] ${draft.subject}`)}&body=${encodeURIComponent(draft.body)}`} className={s.textLink}>Abrir meu e-mail<ArrowUpRight size={16} /></a><button type="button" onClick={copy}><Copy size={15} /> Copiar mensagem</button></div></div>}{copyStatus && <p>{copyStatus}</p>}</div>
    </form></div>
    <footer className={`${s.container} ${s.footer}`}><div className={s.footerTop}><FooterSignature reduced={reduced}/><nav aria-label="Navegação do rodapé"><a href="#sobre">Quem sou</a><a href="#trajetoria">Trajetória</a><a href="#projetos">Projetos</a></nav></div><div className={s.footerBottom}><span>© 2026 Arthur Moury</span><a href="#inicio">Voltar ao início <ArrowUpRight size={14}/></a></div></footer>
  </section>);
}

function ImageDialog({ value, onClose, reduced }) {
  const dialog = useRef(null), zoom = useRef(null);
  function close() {
    const animation=zoom.current;
    if(!animation || reduced) { onClose(); return; }
    if(animation.playbackRate<0)return;
    animation.onfinish=onClose;
    animation.reverse();
  }
  const containFocus = e => {
    if(e.key !== 'Tab') return;
    const focusable = [...dialog.current.querySelectorAll('button, a[href], [tabindex="0"]')];
    const first = focusable[0], last = focusable.at(-1);
    if(!first) { e.preventDefault(); return; }
    if(e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  useLayoutEffect(() => {
    if(!value) return;
    const previous = value.trigger || document.activeElement;
    const d = dialog.current;
    const source = previous.querySelector('img')?.getBoundingClientRect();
    d.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if(!reduced && source?.width && d.animate) {
      const target=d.getBoundingClientRect();
      const x=source.left+source.width/2-target.left-target.width/2;
      const y=source.top+source.height/2-target.top-target.height/2;
      zoom.current=d.animate([
        {transform:`translate(${x}px, ${y}px) scale(${Math.min(.88,source.width/target.width)})`,opacity:.3},
        {transform:'none',opacity:1},
      ],{duration:340,easing:'cubic-bezier(.22,.68,.14,1)',fill:'both'});
    }
    return () => {
      if(zoom.current){zoom.current.onfinish=null;zoom.current.cancel();zoom.current=null;}
      d.close(); document.body.style.overflow=oldOverflow; previous?.focus({preventScroll:true});
    };
  }, [value, reduced]);
  return localize(<dialog ref={dialog} className={s.dialog} aria-labelledby="image-dialog-title" onKeyDown={containFocus} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if(e.target === e.currentTarget) close(); }}>{value && <div className={s.dialogContent}><div className={s.dialogHeader}><h2 id="image-dialog-title">{value.title}</h2><button autoFocus onClick={close} aria-label="Fechar ampliação"><X size={24} /></button></div><img draggable={false} src={value.image} width={value.width} height={value.height} alt={value.caption || value.title} /><p>{value.caption}</p>{value.url && <a className={s.textLink} href={value.url} {...external}>Ver original no Drive<ArrowUpRight size={16}/></a>}</div>}</dialog>);
}


export default function App() {
  const root=useRef(null);
  const reduced=useReducedMotion();
  const [activeSection,setActiveSection]=useState('inicio');
  const [image,setImage]=useState(null);
  const language=useLanguage();
  const [phase,setPhase]=useState('boot');
  const ready=phase==='browse';
  useEffect(()=>{
    if(phase!=='boot')return;
    if(reduced){setPhase('choose');return;}
    const timer=window.setTimeout(()=>setPhase('choose'),4600);
    return ()=>window.clearTimeout(timer);
  },[phase,reduced]);
  const choose=code=>{
    if(phase!=='choose')return;
    setLanguage(code,{restart:false});
    setPhase('turn');
  };
  const finish=useCallback(()=>setPhase('browse'),[]);
  useLayoutEffect(()=>{
    if(ready && !location.hash) document.getElementById('hero-title')?.focus({preventScroll:true});
  },[ready]);
  usePageMotion(root,reduced,setActiveSection,ready,language);
  return localize(<div ref={root} className={s.app} data-reduced-motion={reduced} data-intro-locked={!ready}>
    <a hidden={!ready} className={s.skipLink} href="#sobre">Pular para informações pessoais</a>
    {!reduced && <Suspense fallback={null}><GlowCursor aria-hidden="true"
      style={{ position:'fixed', inset:0, zIndex:30, pointerEvents:'none', mixBlendMode:'screen' }}
      color="#d4d8dc" secondaryColor="#88929b" intensity={.8} trailWidth={2.4}
      linger={.65} glow={.72} quality="low" maxDevicePixelRatio={1} clickBurst={false}/></Suspense>}
    <Navigation activeSection={activeSection} visible={ready}/>
    <main>
      <div className={s.opening} data-opening>
        <KineticHero reduced={reduced} phase={phase} onChoose={choose} onFinish={finish}/>
        <About showLanyard={ready&&!reduced}/>
      </div>
      {ready&&<Fragment key={language}>
        <div className={s.sectionTransition} data-section-transition aria-hidden="true">
          <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
            <defs><linearGradient id="about-gallery-surface" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34363d"/><stop offset="48%" stopColor="#202328"/><stop offset="100%" stopColor="#0b0d10"/>
            </linearGradient></defs>
            <path fill="url(#about-gallery-surface)" data-transition-surface d="M0 160Q720 -100 1440 160V200H0Z"/>
          </svg>
        </div>
        <ProjectGallery reduced={reduced}/>
        <Career reduced={reduced}/>
        <section id="pratica-ia" className={s.aiPractice} aria-labelledby="ai-practice-title">
          <div className={s.container}>
            <h2 id="ai-practice-title">Como trabalho com IA</h2>
            <ol>
              <li><h3>Escolher as fontes</h3><p>Parto das perguntas que o agente precisa responder para decidir quais documentos ele pode consultar.</p></li>
              <li><h3>Construir o agente</h3><p>Defino as instruções e quando o agente deve buscar informação ou pedir mais contexto.</p></li>
              <li><h3>Testar as respostas</h3><p>Comparo a resposta com a fonte e testo também perguntas que os documentos deixam em aberto.</p></li>
            </ol>
          </div>
        </section>
        <Certificates reduced={reduced} onOpen={setImage} modalOpen={!!image}/>
        <Curriculum/>
        <Contact reduced={reduced}/>
      </Fragment>}
    </main>
    <ImageDialog value={image} reduced={reduced} onClose={()=>setImage(null)}/>
  </div>);
}

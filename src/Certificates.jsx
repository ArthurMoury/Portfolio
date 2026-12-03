import { localize, t } from './i18n';
import { useEffect, useRef, useState } from 'react';
import { LazyMotion, domAnimation, m, useAnimationFrame, useMotionValue, useScroll, useTransform } from 'motion/react';
import { ScanLine } from 'lucide-react';
import { certificates } from './data/certificates';
import s from './Certificates.module.css';

import ShapeGrid from './components/react-bits/ShapeGrid';

function CertificateTransition() {
  const band = useRef(null);
  const { scrollYProgress } = useScroll({ target: band, offset: ['start end', 'end start'] });
  const scaleY = useTransform(scrollYProgress, [0, .4, 1], [.25, 1, .12]);
  const opacity = useTransform(scrollYProgress, [0, .3, .65, 1], [0, .9, .8, 0]);
  return <div ref={band} className={s.transition} aria-hidden="true">
    <m.div className={s.gridPlane} style={{ scaleY, opacity }}>
      <ShapeGrid shape="square" cellSize={40} direction="down" speed={.3} tiltX={24} fade={.4}
        lineColor="#737980" hoverColor="#d4d8dc" twinkle={.2} clickCascade={false} dpr={1.25}/>
    </m.div>
  </div>;
}

function CertificateRow({ items, reverse=false, label, reduced, onOpen, modalOpen }) {
  const root = useRef(null), viewport = useRef(null), group = useRef(null);
  const length = useRef(0), visible = useRef(false), activeTab = useRef(!document.hidden);
  const drag = useRef(null), dragged = useRef(false);
  const x = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: root, offset: ['start end', 'end start'] });
  const depth = useTransform(scrollYProgress, [0, 1], [reverse ? -40 : -20, reverse ? 60 : 30]);
  const [focused, setFocused] = useState(false);
  const wrap = value => length.current ? -(((-value % length.current) + length.current) % length.current) : value;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; }, { threshold: .08 });
    observer.observe(root.current);
    const resize = new ResizeObserver(() => { length.current = group.current.offsetWidth + 24; x.set(reduced ? 0 : wrap(x.get())); });
    resize.observe(group.current);
    const visibility = () => { activeTab.current = !document.hidden; };
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); resize.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, [reduced, x]);
  useAnimationFrame((_, delta) => {
    if (!reduced && visible.current && activeTab.current && !focused && !modalOpen && !drag.current) x.set(wrap(x.get() - Math.min(delta, 48) * (reverse ? -.03 : .033)));
  });
  const focus = (event, index) => {
    if (!event.target.matches(':focus-visible')) return;
    setFocused(true);
    if (!reduced) {
      const card = group.current.children[index];
      const offset = card.offsetLeft;
      x.set(-Math.max(0, offset - (viewport.current.clientWidth - card.offsetWidth) / 2));
    }
  };
  const open = (certificate, trigger) => onOpen({ image: certificate.image, title: certificate.title, caption: certificate.issuer,
    width: certificate.width, height: certificate.height, trigger, url: certificate.redacted ? undefined : certificate.url });
  const pointerDown = event => {
    if (reduced) return;
    dragged.current = false;
    drag.current = { pointer: event.pointerId, start: event.clientX, initial: x.get() };
  };
  const pointerMove = event => {
    if (!drag.current || event.pointerId !== drag.current.pointer) return;
    const delta = event.clientX - drag.current.start;
    if (Math.abs(delta) > 7) { dragged.current = true; x.set(wrap(drag.current.initial + delta)); }
  };
  const endDrag = () => { drag.current = null; };
  const card = (certificate, index, duplicate = false) => localize(<m.button key={certificate.id} type="button" className={s.card} tabIndex={duplicate ? -1 : 0}
    aria-label={`Ampliar certificado: ${certificate.title}`} onFocus={e => focus(e, index)} onClick={e => open(certificate, e.currentTarget)}
    whileTap={reduced ? undefined : { scale:1.04 }} whileHover={reduced ? undefined : { scale: 1.09, y: -12, rotate: index % 2 ? 1 : -1 }} whileFocus={reduced ? undefined : { scale: 1.07, y: -10 }}
    transition={{ duration: .38, ease: [.22, 1, .36, 1] }}>
    <span className={s.document}><img src={certificate.thumbnail} alt={`Certificado de Arthur Moury: ${certificate.title}`} width={certificate.width} height={certificate.height} loading="lazy" draggable="false"/><span className={s.expand}><ScanLine size={17}/></span></span>
    <span className={s.caption}><strong>{certificate.title}</strong><span>{certificate.issuer}</span></span>
  </m.button>);
  return localize(<div ref={root} data-certificate-row className={s.row}>
    <m.div ref={viewport} style={reduced ? undefined : { y: depth }} data-certificate-depth className={`${s.viewport} ${reduced ? s.static : ''}`} aria-roledescription="carrossel" aria-label={`Certificados: ${label}`} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onPointerLeave={endDrag}
      onClickCapture={e => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); dragged.current = false; } }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <m.div className={s.track} style={reduced ? undefined : { x }} data-certificate-track>
        <div ref={group} className={s.group}>{items.map((certificate, index) => card(certificate, index))}</div>
        {!reduced && <div className={s.group} aria-hidden="true">{items.map((certificate, index) => card(certificate, index, true))}</div>}
      </m.div>
    </m.div>
  </div>);
}

const experienceTitles=/Claude|Agent Skills|AWS|incubação|expositor|oficina|REC’n’Play|Mostra/;
const experiences=certificates.filter(c=>experienceTitles.test(c.title));
const development=certificates.filter(c=>!experienceTitles.test(c.title));
export default function Certificates({ reduced, onOpen, modalOpen }) {
  return localize(<LazyMotion features={domAnimation}><section id="certificados" className={s.section} aria-labelledby="certificates-title" data-context="faculdade">
    {!reduced && <CertificateTransition/>}
    <div className={s.heading}><h2 id="certificates-title">{t('Certificados')}</h2><div className={s.carouselTools}><a className={s.driveLink} href="https://drive.google.com/drive/folders/1XRFKKlfDYoGV3jMZjAE0DvzvVM1JhHvk" target="_blank" rel="noreferrer noopener">Ver pasta no Drive</a></div></div>
    <CertificateRow items={experiences} label="IA, nuvem e experiências" reduced={reduced} onOpen={onOpen} modalOpen={modalOpen}/>
    <CertificateRow items={development} reverse label="Programação e dados" reduced={reduced} onOpen={onOpen} modalOpen={modalOpen}/>
  </section></LazyMotion>);
}

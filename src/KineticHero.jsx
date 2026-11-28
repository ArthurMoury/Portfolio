import { localize } from './i18n';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import s from './KineticHero.module.css';
import LanguageSwitch from './LanguageSwitch';

// Plug travel (SVG units) that seats the collar flush at the socket face (352 + 118 = 470).
const PLUG_TRAVEL = 118;
const cablePath = dx =>
  `M${168 + dx} 200 C${118 + dx * 0.55} 200 ${62 + dx * 0.2} 270 ${10 + dx * 0.08} 336 S-58 400 -120 416`;

function PlugDrawing() {
  return (
    <svg className={s.plugArt} viewBox="0 0 720 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Plugue e tomada desenhados">
      <defs>
        <linearGradient id="hero-cable-grad" gradientUnits="userSpaceOnUse" x1="-110" y1="0" x2="72" y2="0">
          <stop offset="0%" stopColor="black" />
          <stop offset="35%" stopColor="#444" />
          <stop offset="100%" stopColor="white" />
        </linearGradient>
        <mask id="hero-cable-fade" maskUnits="userSpaceOnUse" x="-160" y="0" width="900" height="460">
          <rect x="-160" y="0" width="900" height="460" fill="url(#hero-cable-grad)" />
          <rect x="72" y="0" width="668" height="460" fill="white" />
        </mask>
        <linearGradient id="hero-feed-grad" gradientUnits="userSpaceOnUse" x1="650" y1="0" x2="755" y2="0">
          <stop offset="0%" stopColor="white" />
          <stop offset="68%" stopColor="#555" />
          <stop offset="100%" stopColor="black" />
        </linearGradient>
        <mask id="hero-feed-fade" maskUnits="userSpaceOnUse" x="580" y="80" width="220" height="260">
          <rect x="580" y="80" width="70" height="260" fill="white" />
          <rect x="650" y="80" width="150" height="260" fill="url(#hero-feed-grad)" />
        </mask>
      </defs>

      {/* Mains feed leaving the socket */}
      <g className={s.feed} mask="url(#hero-feed-fade)">
        <path data-draw d="M600 176 C650 176 668 140 760 132" />
        <path data-draw d="M600 224 C652 224 674 262 760 272" />
      </g>

      {/* Socket housing in side cutaway */}
      <g data-socket>
        <rect data-draw data-fill className={s.housing} x="470" y="108" width="130" height="184" rx="20" />
        <rect data-draw data-fill className={s.mouth} x="470" y="146" width="44" height="108" rx="8" />
        {[168, 200, 232].map(y => (
          <g key={y}>
            <rect data-draw data-fill className={s.channel} x="482" y={y - 7} width="84" height="14" rx="7" />
            <path data-draw className={s.spring} d={`M548 ${y - 7} q8 7 0 14`} />
          </g>
        ))}
        <circle data-draw className={s.screw} cx="584" cy="124" r="5" />
        <circle data-draw className={s.screw} cx="584" cy="276" r="5" />
        <circle data-led className={s.led} cx="535" cy="126" r="4.5" />
        <circle data-mouth-point cx="470" cy="200" r="1" fill="transparent" />
        <g data-sparks className={s.sparks}>
          <path d="M462 160 l-14 -12" />
          <path d="M458 200 l-20 0" />
          <path d="M462 240 l-14 12" />
          <path d="M478 140 l-6 -16" />
          <path d="M478 260 l-6 16" />
        </g>
      </g>

      {/* Cable, drawn twice for an outlined tube */}
      <g mask="url(#hero-cable-fade)">
        <path data-draw data-cable className={s.cableOutline} d={cablePath(0)} />
        <path data-draw data-cable className={s.cableCore} d={cablePath(0)} />
      </g>

      {/* Plug body, slides along X */}
      <g data-plug>
        <path data-draw data-fill className={s.relief} d="M168 182 L202 172 L202 228 L168 218 Z" />
        <rect data-draw data-fill className={s.body} x="200" y="138" width="132" height="124" rx="28" />
        {[226, 242, 258, 274].map(x => (
          <line key={x} data-draw className={s.rib} x1={x} y1="152" x2={x} y2="248" />
        ))}
        <rect data-draw data-fill className={s.collar} x="330" y="158" width="22" height="84" rx="6" />
        <rect data-draw data-fill className={s.prong} x="352" y="163" width="80" height="10" rx="5" />
        <rect data-draw data-fill className={s.prong} x="352" y="195" width="88" height="10" rx="5" />
        <rect data-draw data-fill className={s.prong} x="352" y="227" width="80" height="10" rx="5" />
      </g>
    </svg>
  );
}

export default function KineticHero({ reduced }) {
  const root = useRef(null);
  const blackout = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    const hero = root.current;
    const blackoutEl = blackout.current;
    const ringEl = ring.current;
    const svg = hero?.querySelector('svg');
    if (!hero || !svg) return;
    const drawn = [...svg.querySelectorAll('[data-draw]')];
    drawn.forEach(el => el.setAttribute('pathLength', '1'));
    if (reduced) return;

    let alive = true;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(hero);
      const plug = q('[data-plug]')[0];
      const cables = q('[data-cable]');
      const led = q('[data-led]')[0];
      const sparks = q('[data-sparks] path');
      const filled = q('[data-fill]');

      gsap.set(drawn, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(filled, { fillOpacity: 0 });
      gsap.set(sparks, { opacity: 0 });

      gsap.timeline({ defaults: { ease: 'power4.out' } })
        .fromTo(q('[data-entry-slice]'), { xPercent: 0 }, { xPercent: i => (i % 2 ? 105 : -105), duration: 1.08, stagger: 0.065, ease: 'power3.inOut' }, 0.08)
        .fromTo(q('[data-hero-greeting]'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.65, clearProps: 'clipPath' }, 0.36)
        .fromTo(q('[data-hero-glyph]'), { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: 0.85, stagger: 0.045, clearProps: 'transform' }, 0.48)
        .fromTo(q('[data-description-line]'), { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.13, clearProps: 'transform' }, 1.04)
        .to(drawn, { strokeDashoffset: 0, duration: 1.5, stagger: 0.035, ease: 'power2.inOut' }, 0.5)
        .to(filled, { fillOpacity: 1, duration: 0.7, stagger: 0.03, ease: 'power1.out' }, 1.35)
        .fromTo(q('[data-scroll-hint]'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 1.9)
        .set(q('[data-entry-slice]'), { visibility: 'hidden' }, 1.65);

      // Darkness grows from the socket mouth.
      const dark = { r: 0 };
      let cx = 0, cy = 0, maxR = 1;
      const measure = () => {
        if (!alive || !hero.isConnected) return;
        const mouth = q('[data-mouth-point]')[0];
        if (!mouth) return;
        const box = hero.getBoundingClientRect();
        const m = mouth.getBoundingClientRect();
        cx = m.left + m.width / 2 - box.left;
        cy = m.top + m.height / 2 - box.top;
        maxR = Math.hypot(Math.max(cx, box.width - cx), Math.max(cy, box.height - cy)) + 24;
      };
      const paintDark = () => {
        if (!alive || !blackoutEl || !ringEl) return;
        const r = dark.r * maxR;
        blackoutEl.style.clipPath = `circle(${r.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        blackoutEl.style.visibility = r > 0.5 ? 'visible' : 'hidden';
        const size = r * 2;
        Object.assign(ringEl.style, {
          width: size + 'px', height: size + 'px',
          left: cx + 'px', top: cy + 'px',
          opacity: r > 0.5 ? String(0.55 * (1 - dark.r) ** 0.6) : '0',
        });
      };
      const plugState = { dx: 0 };
      const paintPlug = () => {
        if (!alive || !plug) return;
        plug.setAttribute('transform', `translate(${plugState.dx.toFixed(2)} 0)`);
        const d = cablePath(plugState.dx);
        cables.forEach(c => c.setAttribute('d', d));
      };

      const opening = hero.closest('[data-opening]');
      const about = opening.querySelector('#sobre');
      const photo = about.querySelector('[data-about-photo]');
      gsap.set(about, { autoAlpha: 0 });

      gsap.timeline({
        scrollTrigger: {
          id: 'opening-flight',
          trigger: opening,
          start: 'top top',
          end: '+=210%',
          pin: true,
          scrub: 0.55,
          invalidateOnRefresh: true,
          onRefresh: () => { measure(); paintDark(); },
        },
      })
        .to(q('[data-scroll-hint]'), { opacity: 0, y: 8, duration: 0.08, ease: 'none' }, 0)
        .to(plugState, { dx: PLUG_TRAVEL - 6, duration: 0.3, ease: 'power1.inOut', onUpdate: paintPlug }, 0.02)
        .to(plugState, { dx: PLUG_TRAVEL, duration: 0.04, ease: 'power3.in', onUpdate: paintPlug }, 0.32)
        .to(led, { attr: { fill: '#f1f1ef' }, duration: 0.03, ease: 'none' }, 0.36)
        .fromTo(sparks, { opacity: 0, scale: 0.6, svgOrigin: '470 200' }, { opacity: 1, scale: 1, duration: 0.03, ease: 'power2.out' }, 0.36)
        .to(sparks, { opacity: 0, duration: 0.06, ease: 'power1.in' }, 0.39)
        .to(dark, {
          r: 1, duration: 0.3, ease: 'power2.in',
          onStart: measure,
          onUpdate: paintDark,
          onReverseComplete: paintDark,
        }, 0.4)
        .set(hero, { autoAlpha: 0 }, 0.72)
        .set(about, { autoAlpha: 1 }, 0.74)
        .fromTo(about.querySelector('h2'), { autoAlpha: 0, y: 24, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.26, ease: 'power3.out' }, 0.76)
        .fromTo(photo, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.3, ease: 'power3.out' }, 0.92)
        .fromTo(photo.querySelector('img'), { scale: 1.12, x: 16 }, { scale: 1, x: 0, duration: 0.34, ease: 'power3.out' }, 0.92)
        .fromTo(about.querySelectorAll('p[data-about-piece]'), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.15, ease: 'power3.out' }, 1.1)
        .fromTo(about.querySelectorAll('a[data-about-piece]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.18, stagger: 0.075, ease: 'power3.out' }, 1.4)
        .fromTo(about.querySelectorAll('dl [data-about-piece]'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.22, stagger: 0.09, ease: 'power3.out' }, 1.52);

      measure();
      paintDark();
      const onResize = () => { measure(); paintDark(); };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }, root);
    return () => { alive = false; ctx.revert(); };
  }, [reduced]);

  return localize(
    <section ref={root} id="inicio" className={s.hero} aria-labelledby="hero-title" data-context="pessoa">
      <LanguageSwitch />
      {!reduced && <div className={s.entry} aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <div key={i} data-entry-slice />)}</div>}
      <div className={s.layout}>
        <div className={s.copy}>
          <p className={s.hello} data-hero-greeting>Olá, sou</p>
          <h1 id="hero-title" aria-label="Arthur Moury">
            <span className={s.nameMask}><span data-name-line aria-hidden="true">{[...'Arthur'].map((letter, i) => <span className={s.nameGlyph} data-hero-glyph key={i}>{letter}</span>)}</span></span>
            <span className={s.nameMask}><span data-name-line aria-hidden="true">{[...'Moury.'].map((letter, i) => <span className={`${s.nameGlyph} ${letter === '.' ? s.period : ''}`} data-hero-glyph key={i}>{letter}</span>)}</span></span>
          </h1>
          <p className={s.description}>
            <span className={s.descriptionMask}><span data-description-line>Entendo problemas.</span></span>
            <span className={s.descriptionMask}><span data-description-line>Construo possibilidades.</span></span>
          </p>
        </div>
        <div className={s.stage} data-hero-stage><PlugDrawing /></div>
      </div>
      {!reduced && <p className={s.scrollPrompt} data-scroll-hint><span>Role a página</span><i aria-hidden="true" /></p>}
      <div ref={blackout} className={s.blackout} aria-hidden="true" />
      <div ref={ring} className={s.blackoutRing} aria-hidden="true" />
    </section>
  );
}

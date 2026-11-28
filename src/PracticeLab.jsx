import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion as Motion, useScroll, useTransform } from 'motion/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from './i18n';
import { studies } from './studies';
import { useStudyInstruments } from './useStudyInstruments';
import { createTitleMorph } from './studyTitleMorph';
import s from './PracticeLab.module.css';

gsap.registerPlugin(ScrollTrigger);

const introduction = {
  pt: ['Automação', 'de processos'],
  en: ['Process', 'automation'],
};

function StudyTitle({ as: Heading, id, lines }) {
  function words(line) {
    return line.split(' ').map((word, index) => (
      <span key={index}>{index > 0 && ' '}<span className={s.word} data-study-word>{word}</span></span>
    ));
  }
  return <Heading id={id} className={s.title} aria-label={lines.join(' ')}>
    <span aria-hidden="true">{words(lines[0])}</span>{' '}
    <em aria-hidden="true">{words(lines[1])}</em>
  </Heading>;
}

export default function PracticeLab({ reduced }) {
  const language = useLanguage();
  const intro = introduction[language];
  const root = useRef(null), viewport = useRef(null), track = useRef(null);
  const { scrollYProgress: entry } = useScroll({ target: root, offset: ['start end', 'start start'] });
  const backgroundY = useTransform(entry, [0, 1], [-180, 100]);
  const atmosphere = useTransform(entry, [0, 0.45, 1], [0, 0.85, 0]);
  const motion = useRef({ axis: null, slide: 0, presence: 0, language, invalidate: null });
  motion.current.language = language;
  useStudyInstruments(viewport, motion, reduced);

  useLayoutEffect(() => {
    if (reduced) {
      motion.current.axis = 'vertical';
      motion.current.slide = 0;
      motion.current.presence = 1;
      motion.current.invalidate?.();
      return;
    }
    const media = gsap.matchMedia();
    media.add({ mobile: '(max-width: 899px)', desktop: '(min-width: 900px)' }, context => {
      const compact = context.conditions.mobile;
      const section = root.current;
      const panels = [...track.current.children];
      const readingInterval = 0.14;
      const endHold = 0.28;
      const playhead = { time: -readingInterval };
      const lastIndex = panels.length - 1;
      const smooth = value => {
        const x = gsap.utils.clamp(0, 1, value);
        return x * x * (3 - 2 * x);
      };

      // Titles hold crisp in place; between them, particles carry one title into the next.
      const headings = panels.map(panel => panel.querySelector('h2, h3'));
      const morph = createTitleMorph(viewport.current, headings, compact);

      let height = 1;
      let distance = 1;
      let inset = 0;
      let alive = true;
      motion.current.axis = compact ? 'vertical' : 'stage';

      function measure() {
        inset = document.querySelector('header nav')?.closest('header')?.offsetHeight ?? 0;
        section.style.setProperty('--nav-inset', inset + 'px');
        height = Math.max(1, window.innerHeight - inset);
        distance = (lastIndex + readingInterval + endHold) * (compact ? height * 0.9 : height * 1.0);
        section.style.setProperty('--view-height', height + 'px');
        section.style.setProperty('--travel-height', distance + 'px');
      }

      function computePresence() {
        const rect = section.getBoundingClientRect();
        const approach = gsap.utils.clamp(0, 1, (inset + 140 - rect.top) / 140);
        return smooth(approach);
      }

      function render() {
        if (!alive || !section.isConnected) return;
        const slide = gsap.utils.clamp(0, lastIndex, playhead.time);
        const presence = Math.max(computePresence(), smooth((playhead.time + readingInterval) / (readingInterval + 0.08)));
        section.style.setProperty('--shape-entrance', String(presence));

        const from = Math.min(lastIndex - 1, Math.floor(slide));
        const u = slide - from;
        const p = gsap.utils.clamp(0, 1, (u - 0.2) / 0.6);
        panels.forEach((panel, index) => {
          let alpha = 0;
          if (index === from) alpha = 1 - smooth(p / 0.06);
          else if (index === from + 1) alpha = smooth((p - 0.94) / 0.06);
          panel.style.opacity = String(alpha);
          panel.style.visibility = alpha > 0.004 ? 'visible' : 'hidden';
        });
        morph.draw(from, from + 1, p);

        motion.current.slide = slide;
        motion.current.presence = presence;
        motion.current.invalidate?.();
      }

      section.dataset.flow = 'pinned';
      measure();
      const remeasure = () => { if (alive) { morph.measure(); render(); } };
      requestAnimationFrame(remeasure);
      document.fonts.ready.then(remeasure);

      const arrivalTrigger = ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: () => 'top ' + inset + 'px',
        onUpdate: render,
      });

      gsap.to(playhead, {
        time: lastIndex + endHold,
        ease: 'none',
        onUpdate: render,
        scrollTrigger: {
          trigger: section,
          start: () => 'top ' + inset + 'px',
          end: () => '+=' + distance,
          scrub: compact ? 0.16 : 0.24,
          refreshPriority: -1,
          onRefreshInit: measure,
          onRefresh: () => { morph.measure(); render(); },
        },
      });
      render();
      const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(refresh);
        alive = false;
        arrivalTrigger.kill();
        morph.dispose();
        delete section.dataset.flow;
        section.style.removeProperty('--shape-entrance');
        motion.current.axis = null;
        motion.current.presence = 0;
        panels.forEach(panel => {
          panel.style.removeProperty('opacity');
          panel.style.removeProperty('visibility');
        });
        motion.current.invalidate?.();
      };
    }, root);
    return () => media.revert();
  }, [reduced, language]);

  return (
    <section id="processo" className={s.section} ref={root} data-context="estudos" aria-labelledby="studies-title">
      <div className={s.viewport} ref={viewport}>
        {!reduced && (
          <div className={s.entryBackground} aria-hidden="true">
            <Motion.div className={s.entryAtmosphere} data-learning-parallax style={{ y: backgroundY, opacity: atmosphere }} />
          </div>
        )}
        <div className={s.track} ref={track}>
          <div className={s.panel} data-study="signature">
            <div className={s.composition}>
              <div className={s.copy} data-learning-foreground>
                <StudyTitle as="h2" id="studies-title" lines={intro} />
              </div>
              <div className={s.instrument} data-instrument="signature" aria-hidden="true" />
            </div>
          </div>
          {studies.map(study => {
            const words = study[language];
            return (
              <article key={study.id} className={s.panel} data-study={study.id} aria-labelledby={'study-' + study.id}>
                <div className={s.composition}>
                  <div className={s.copy}>
                    <StudyTitle as="h3" id={'study-' + study.id} lines={words.title} />
                  </div>
                  <div className={s.instrument} data-instrument={study.id} aria-hidden="true" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

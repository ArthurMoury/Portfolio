import { useEffect } from 'react';
import { blueprintRenderer } from './studyBlueprints';

export function useStudyInstruments(viewport, motion, reduced) {
  useEffect(() => {
    const view = viewport.current;
    if (!view) return;
    const blueprint = document.createElement('canvas');
    const surface = document.createElement('canvas');
    surface.hidden = true;
    for (const canvas of [blueprint, surface]) canvas.setAttribute('aria-hidden', 'true');
    const flat = blueprintRenderer(blueprint);
    view.appendChild(blueprint);

    let frame = 0;
    let disposed = false;
    let healthy = true;
    let loading = false;
    let gl = null;
    let lastDraw = 0;
    let elapsed = 0;
    let inView = false;

    function schedule() {
      if (!disposed && !frame && !document.hidden && inView) {
        frame = requestAnimationFrame(draw);
      }
    }

    function loadRenderer() {
      if (loading || reduced) return;
      loading = true;
      import('./studySculpture').then(({ createStudyRenderer }) => {
        if (disposed) return;
        gl = createStudyRenderer(surface);
        view.appendChild(surface);
        const width = view.clientWidth;
        const height = Math.min(view.clientHeight, innerHeight);
        if (width && height) {
          gl.paint({
            width,
            height,
            slide: motion.current.slide || 0,
            vertical: motion.current.axis === 'vertical',
            time: elapsed,
            presence: motion.current.presence ?? 1,
            language: motion.current.language || 'pt',
          });
        }
        schedule();
      }).catch(schedule);
    }

    function draw(now) {
      frame = 0;
      if (disposed || document.hidden || !inView) {
        lastDraw = 0;
        return;
      }
      const bounds = view.getBoundingClientRect();
      if (bounds.bottom < -120 || bounds.top > innerHeight + 120) {
        inView = false;
        lastDraw = 0;
        return;
      }

      const presence = motion.current.presence ?? 1;
      if (!motion.current.axis || presence <= 0.005) {
        surface.hidden = true;
        blueprint.hidden = true;
        lastDraw = 0;
        return;
      }

      const vertical = motion.current.axis === 'vertical';
      const minStep = vertical ? 32 : 16;
      if (lastDraw && now - lastDraw < minStep && !reduced) {
        schedule();
        return;
      }
      if (lastDraw && !reduced) {
        elapsed += Math.min(now - lastDraw, 80) / 1000;
      }
      lastDraw = now;

      loadRenderer();
      const height = Math.min(view.clientHeight, innerHeight);
      const width = view.clientWidth;
      if (!width || !height) return;

      const frameData = {
        width,
        height,
        slide: motion.current.slide || 0,
        vertical,
        time: reduced ? 0 : elapsed,
        presence,
        language: motion.current.language || 'pt',
      };

      const useGL = healthy && gl;
      const canvas = useGL ? surface : blueprint;
      canvas.style.height = height + 'px';
      canvas.style.width = width + 'px';

      (useGL ? gl : flat).paint(frameData);
      surface.hidden = !useGL;
      blueprint.hidden = !!useGL;

      if (!reduced) schedule();
    }

    function contextLost(event) {
      event.preventDefault();
      healthy = false;
      schedule();
    }
    function contextRestored() {
      healthy = true;
      schedule();
    }

    function updateVisibility() {
      const bounds = view.getBoundingClientRect();
      const visible = bounds.bottom > -120 && bounds.top < innerHeight + 120;
      if (visible && !inView) lastDraw = 0;
      inView = visible;
      if (visible) {
        loadRenderer();
        schedule();
      }
    }

    surface.addEventListener('webglcontextlost', contextLost);
    surface.addEventListener('webglcontextrestored', contextRestored);
    motion.current.invalidate = () => {
      updateVisibility();
      schedule();
    };

    const preload = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) loadRenderer();
      updateVisibility();
    }, { rootMargin: '600px' });
    preload.observe(view);

    const resize = new ResizeObserver(() => {
      lastDraw = 0;
      schedule();
    });
    resize.observe(view);

    const onVisibilityChange = () => {
      lastDraw = 0;
      updateVisibility();
    };

    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('pageshow', updateVisibility);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.fonts.ready.then(updateVisibility);
    updateVisibility();

    return () => {
      disposed = true;
      motion.current.invalidate = null;
      cancelAnimationFrame(frame);
      preload.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('pageshow', updateVisibility);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      surface.removeEventListener('webglcontextlost', contextLost);
      surface.removeEventListener('webglcontextrestored', contextRestored);
      gl?.dispose();
      surface.remove();
      blueprint.remove();
    };
  }, [viewport, motion, reduced]);
}

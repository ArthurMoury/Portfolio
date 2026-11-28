// Clean architectural 2D blueprint fallback matching the 4 bespoke tech scenes
// (Conveyor & Gears, Code/Git/DB, Multi-Chart Analytics, Prompt -> Lens -> Output)
export function blueprintRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  return {
    paint(frame) {
      if (!ctx) return;
      const { width, height, slide = 0 } = frame;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const stage = Math.round(Math.max(0, Math.min(3, slide)));
      const cx = width * 0.5;
      const cy = height * 0.58;
      const u = Math.min(width, height) * 0.22;

      ctx.strokeStyle = 'rgba(201, 204, 207, 0.55)';
      ctx.fillStyle = 'rgba(32, 35, 41, 0.72)';
      ctx.lineWidth = 1.4;

      if (stage === 0) {
        // Conveyor & gears blueprint
        ctx.strokeRect(cx - u * 1.4, cy - u * 0.12, u * 2.8, u * 0.24);
        ctx.strokeRect(cx - u * 0.35, cy - u * 0.9, u * 0.7, u * 0.78);
        for (const gx of [-0.65, 0, 0.65]) {
          ctx.beginPath();
          ctx.arc(cx + gx * u, cy + u * 0.52, u * 0.24, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (stage === 1) {
        // Code panel & DB cylinder blueprint
        ctx.strokeRect(cx - u * 1.1, cy - u * 0.75, u * 2.2, u * 1.4);
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(cx - u * 0.6 + (i % 3) * u * 0.15, cy - u * 0.45 + i * u * 0.18);
          ctx.lineTo(cx + u * 0.75, cy - u * 0.45 + i * u * 0.18);
          ctx.stroke();
        }
      } else if (stage === 2) {
        // Multi-chart bars & donut blueprint
        for (let i = 0; i < 6; i++) {
          const bh = u * (0.35 + ((i * 37) % 10) * 0.08);
          ctx.strokeRect(cx - u * 1.3 + i * u * 0.24, cy + u * 0.4 - bh, u * 0.16, bh);
        }
        ctx.beginPath();
        ctx.arc(cx + u * 0.75, cy + u * 0.05, u * 0.44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + u * 0.75, cy + u * 0.05, u * 0.22, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Prompt -> Optical Lens -> Output blueprint
        ctx.strokeRect(cx - u * 1.55, cy - u * 0.65, u * 0.85, u * 1.3);
        ctx.strokeRect(cx + u * 0.70, cy - u * 0.65, u * 0.85, u * 1.3);
        ctx.beginPath();
        ctx.arc(cx, cy, u * 0.36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - u * 0.7, cy);
        ctx.lineTo(cx + u * 0.7, cy);
        ctx.stroke();
      }
    },
  };
}

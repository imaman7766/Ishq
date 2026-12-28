'use client';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
  decay: number;
}

const DEFAULT_COLORS = ['#f3b5c4', '#e8c49a', '#fb7185', '#fde68a', '#ffffff', '#c084fc'];
let particles: Particle[] = [];
let frameId: number | null = null;

export function fireConfetti(
  canvas: HTMLCanvasElement | null,
  originX = 0.5,
  originY = 0.45,
  count = 64
): void {
  if (typeof window === 'undefined' || !canvas) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const ox = originX * canvas.width;
  const oy = originY * canvas.height;

  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + ((Math.random() - 0.5) * 90 * Math.PI) / 180;
    const speed = 4 + Math.random() * 8;
    particles.push({
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 5 + Math.random() * 5,
      color: DEFAULT_COLORS[i % DEFAULT_COLORS.length],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      alpha: 1,
      decay: 0.009 + Math.random() * 0.007,
    });
  }

  if (frameId !== null) return;

  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.alpha > 0.02);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      p.alpha -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }

    if (particles.length > 0) {
      frameId = window.requestAnimationFrame(tick);
    } else {
      frameId = null;
    }
  };

  frameId = window.requestAnimationFrame(tick);
}
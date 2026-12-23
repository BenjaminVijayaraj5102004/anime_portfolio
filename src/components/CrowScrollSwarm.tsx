import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useVelocity } from 'motion/react';

const CROW_SPRITE_SRCS = [
  '/media/crow-1.webp',
  '/media/crow-2.webp',
  '/media/crow-3.webp',
  '/media/crow-4.webp',
];

interface CrowBoid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // +1 right, -1 left
  tilt: number;
  spriteIdx: number;
  depth: number; // 0 = far, 1 = mid, 2 = near
  baseScale: number;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  flapPhase: number;
  flapRate: number;
  maxSpeed: number;
}

interface InkFeather {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  length: number;
  alpha: number;
  crimson: boolean;
}

declare global {
  interface Window {
    __crowSwarmState?: {
      pointerX: number;
      pointerY: number;
      pointerActive: boolean;
      crowCount: number;
      centroidX: number;
      centroidY: number;
      scrollBursts: number;
    };
  }
}

export function CrowScrollSwarm({
  active = true,
  minimalMode = false,
}: {
  active?: boolean;
  minimalMode?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.25,
  });

  const scrollVelRef = useRef(0);
  useEffect(() => {
    return scrollVelocity.on('change', (v) => {
      scrollVelRef.current = v;
    });
  }, [scrollVelocity]);

  useEffect(() => {
    if (!active || minimalMode || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let isMobile = vw < 768;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      isMobile = vw < 768;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    };
    resize();

    // Preload extracted crimson-haloed black sumi-e crow sprites
    const sprites: HTMLImageElement[] = CROW_SPRITE_SRCS.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    const crowCount = isMobile ? 9 : 18;
    const crows: CrowBoid[] = Array.from({ length: crowCount }, (_, i) => {
      const depth = i % 3; // balanced far (0.45x), mid (0.85x), foreground (1.25x)
      const angle = (i / crowCount) * Math.PI * 2;
      const baseScale = depth === 0 ? 0.36 : depth === 1 ? 0.56 : 0.74;
      const startX = vw * 0.72 + Math.cos(angle) * (90 + (i % 5) * 32);
      const startY = vh * 0.34 + Math.sin(angle) * (70 + (i % 4) * 28);
      return {
        x: startX,
        y: startY,
        vx: -18 + Math.cos(angle + 1.2) * 35,
        vy: Math.sin(angle + 1.2) * 28,
        facing: i % 2 === 0 ? -1 : 1,
        tilt: 0,
        spriteIdx: i % sprites.length,
        depth,
        baseScale,
        orbitAngle: angle,
        orbitRadius: 72 + depth * 44 + (i % 4) * 26,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 5) * 0.14),
        flapPhase: i * 1.37,
        flapRate: 4.5 + (i % 4) * 1.1,
        maxSpeed: 940 + depth * 220 + (i % 3) * 55,
      };
    });

    const feathers: InkFeather[] = [];
    let pointerX = vw * 0.72;
    let pointerY = vh * 0.34;
    let pointerActive = false;
    let prevScrollY = window.scrollY;
    let scrollBursts = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        pointerX = e.touches[0].clientX;
        pointerY = e.touches[0].clientY;
        pointerActive = true;
      }
    };

    const spawnScrollFlurry = (impulse: number) => {
      scrollBursts += 1;
      const sign = impulse >= 0 ? 1 : -1;
      const burstCount = Math.min(5, Math.max(1, Math.floor(Math.abs(impulse) / 40)));

      for (let i = 0; i < burstCount; i++) {
        const leader = crows[(scrollBursts + i * 3) % crows.length];
        if (!leader) continue;
        // Inject dynamic scroll sweep impulse aligned with scroll direction
        leader.vy -= sign * (210 + leader.depth * 110 + Math.random() * 90);
        leader.vx += (Math.random() - 0.5) * 190;

        if (feathers.length < 36) {
          feathers.push({
            x: leader.x + (Math.random() - 0.5) * 24,
            y: leader.y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 95,
            vy: -sign * (80 + Math.random() * 110),
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 4.5,
            length: 7 + Math.random() * 9,
            alpha: 0.78,
            crimson: Math.random() < 0.35,
          });
        }
      }
    };

    const onScroll = () => {
      const curr = window.scrollY;
      const delta = curr - prevScrollY;
      prevScrollY = curr;
      if (Math.abs(delta) > 6) {
        spawnScrollFlurry(delta);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let lastTs = performance.now();

    const tick = (now: number) => {
      const frameElapsed = Math.min(0.45, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      const steps = frameElapsed > 0.03 ? Math.ceil(frameElapsed / 0.03) : 1;
      const dt = frameElapsed / steps;

      const sVel = scrollVelRef.current;
      const parallaxFactor = sVel * dt * 0.14;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      let sumX = 0;
      let sumY = 0;

      // Update & draw feather particles spun off by scrolling
      for (let i = feathers.length - 1; i >= 0; i--) {
        const f = feathers[i];
        f.x += f.vx * frameElapsed;
        f.y += (f.vy - sVel * 0.11) * frameElapsed;
        f.vx *= Math.pow(0.55, frameElapsed);
        f.vy += 18 * frameElapsed;
        f.rot += f.vRot * frameElapsed;
        f.alpha -= 0.42 * frameElapsed;

        if (f.alpha <= 0.02 || f.y < -40 || f.y > vh + 40) {
          feathers.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.crimson ? '#DC143C' : '#09090D';
        ctx.strokeStyle = f.crimson ? 'rgba(255,255,255,0.22)' : 'rgba(220,20,60,0.48)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-f.length, 0);
        ctx.quadraticCurveTo(0, -f.length * 0.28, f.length, 0);
        ctx.quadraticCurveTo(0, f.length * 0.24, -f.length, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Sub-stepped Arrival + Orbit flocking toward pointer + depth-layered scroll parallax
      for (let s = 0; s < steps; s++) {
        for (let i = 0; i < crows.length; i++) {
          const c = crows[i];
          c.orbitAngle += c.orbitSpeed * dt;
          c.flapPhase += c.flapRate * dt;

          const layerSpeed = c.depth === 0 ? 0.42 : c.depth === 1 ? 0.85 : 1.28;
          c.y -= parallaxFactor * layerSpeed;

          const goalX = pointerX + Math.cos(c.orbitAngle) * c.orbitRadius;
          const goalY = pointerY + Math.sin(c.orbitAngle) * (c.orbitRadius * 0.72);

          const toGoalX = goalX - c.x;
          const toGoalY = goalY - c.y;
          const distGoal = Math.hypot(toGoalX, toGoalY) || 1;

          const desiredSpeed = Math.min(c.maxSpeed, distGoal * 4.2 + 55);
          const desiredVx = (toGoalX / distGoal) * desiredSpeed;
          const desiredVy = (toGoalY / distGoal) * desiredSpeed;
          const steer = Math.min(1, dt * (6.2 + c.depth * 1.6));

          c.vx += (desiredVx - c.vx) * steer;
          c.vy += (desiredVy - c.vy) * steer;

          const dxCursor = c.x - pointerX;
          const dyCursor = c.y - pointerY;
          const dCursor = Math.hypot(dxCursor, dyCursor) || 1;
          if (pointerActive && dCursor < 48) {
            const push = ((48 - dCursor) / 48) * 520 * dt;
            c.vx += (dxCursor / dCursor) * push;
            c.vy += (dyCursor / dCursor) * push;
          }

          for (let j = i + 1; j < crows.length; j++) {
            const other = crows[j];
            const sx = c.x - other.x;
            const sy = c.y - other.y;
            const sd = Math.hypot(sx, sy);
            const minSep = 54 + c.depth * 12;
            if (sd > 0.5 && sd < minSep) {
              const repulse = ((minSep - sd) / minSep) * 260 * dt;
              const nx = sx / sd;
              const ny = sy / sd;
              c.vx += nx * repulse;
              c.vy += ny * repulse;
              other.vx -= nx * repulse;
              other.vy -= ny * repulse;
            }
          }

          const spd = Math.hypot(c.vx, c.vy);
          if (spd > c.maxSpeed) {
            c.vx = (c.vx / spd) * c.maxSpeed;
            c.vy = (c.vy / spd) * c.maxSpeed;
          }

          c.x += c.vx * dt;
          c.y += c.vy * dt;

          if (c.y < -120) c.y = vh + 90;
          if (c.y > vh + 120) c.y = -90;
          if (c.x < -140) c.x = vw + 100;
          if (c.x > vw + 140) c.x = -100;

          if (c.vx > 16) c.facing = 1;
          else if (c.vx < -16) c.facing = -1;

          const targetTilt = Math.max(-0.55, Math.min(0.55, Math.atan2(c.vy, Math.abs(c.vx) + 60)));
          c.tilt += (targetTilt - c.tilt) * Math.min(1, dt * 10);
        }
      }

      for (let i = 0; i < crows.length; i++) {
        const c = crows[i];
        sumX += c.x;
        sumY += c.y;

        const img = sprites[c.spriteIdx];
        if (!img || !img.complete || img.naturalWidth === 0) continue;

        const wingStretchY = 0.84 + Math.sin(c.flapPhase) * 0.16;
        const drawScale = c.baseScale * (isMobile ? 0.65 : 0.78);
        const w = img.naturalWidth * drawScale;
        const h = img.naturalHeight * drawScale * wingStretchY;
        const depthAlpha = c.depth === 0 ? 0.5 : c.depth === 1 ? 0.74 : 0.9;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.facing, 1);
        ctx.rotate(c.tilt);
        ctx.globalAlpha = depthAlpha;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();
      }

      window.__crowSwarmState = {
        pointerX: Math.round(pointerX),
        pointerY: Math.round(pointerY),
        pointerActive,
        crowCount: crows.length,
        centroidX: Math.round(sumX / Math.max(1, crows.length)),
        centroidY: Math.round(sumY / Math.max(1, crows.length)),
        scrollBursts,
      };

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [active, minimalMode, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <>
      {/* Scroll-Experience Crimson Narrative Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] origin-left bg-[#DC143C]"
      />
      {/* Pointer-Following & Scroll-Parallax Storm Crow Swarm Strictly Behind Main Content/Text (z-[5] < z-10) */}
      {!minimalMode && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-crow-swarm="true"
          className="pointer-events-none fixed inset-0 z-[5]"
        />
      )}
    </>
  );
}

import { useEffect, useRef } from 'react';
import { Gift as GiftIcon } from 'lucide-react';

export interface FlyingRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FlyingCartTask {
  id: number;
  imageSrc?: string;
  label: string;
  quantity?: number;
  from: FlyingRect;
  to: FlyingRect;
  getLiveTarget?: () => FlyingRect | null;
  onArrive: () => void;
}

const FLIGHT_DURATION_MS = 740;
const REDUCED_DURATION_MS = 460;
const LIFT_PORTION = 0.16;
const TRAIL_LAGS = [0.045, 0.095, 0.145, 0.2, 0.255, 0.31];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Smooth ease-in-out curve with a gentle magnetic acceleration pull into the cart at the end. */
function easeFlightPull(t: number): number {
  const easeInOut = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const pullIn = Math.pow(t, 2.15);
  return easeInOut * 0.78 + pullIn * 0.22;
}

function quadBezier(p0: number, p1: number, p2: number, t: number): number {
  const inv = 1 - t;
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function FlyingCartToken({
  task,
  onDone,
}: {
  task: FlyingCartTask;
  onDone: (id: number) => void;
}) {
  const mainRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const arrivedRef = useRef(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const duration = prefersReduced ? REDUCED_DURATION_MS : FLIGHT_DURATION_MS;

    // Crisp, proportional flying miniature matching the card's 16:10 photography ratio
    const baseW = clamp(task.from.width * 0.62, 76, 138);
    const baseH = Math.round(baseW * 0.66);

    const startX = clamp(task.from.left + task.from.width / 2, baseW / 2 + 8, vw - baseW / 2 - 8);
    const startY = clamp(task.from.top + task.from.height / 2, baseH / 2 + 8, vh - baseH / 2 - 8);

    const startTime = performance.now();
    let rafId = 0;

    const resolveEnd = () => {
      const live = task.getLiveTarget?.() ?? task.to;
      return {
        endX: clamp(live.left + live.width / 2, 24, vw - 24),
        endY: clamp(live.top + live.height / 2, 24, vh - 24),
      };
    };

    const computePoint = (progress: number, endX: number, endY: number) => {
      if (prefersReduced) {
        // Calm, non-vestibular direct fade-glide (no 3D spin or high arc)
        const ft = easeOutCubic(progress);
        return {
          x: startX + (endX - startX) * ft,
          y: startY + (endY - startY) * ft,
          scale: 0.96 - ft * 0.74,
          rotX: 0,
          rotY: 0,
          rotZ: 0,
          opacity: ft > 0.72 ? 1 - (ft - 0.72) / 0.28 : 0.94,
        };
      }

      const midX = (startX + endX) / 2;
      const dist = Math.hypot(endX - startX, endY - startY);
      const arcLift = clamp(dist * 0.28, 56, 175);
      const horizontalBias = endX >= startX ? -Math.min(54, vw * 0.09) : Math.min(54, vw * 0.09);
      const ctrlX = clamp(midX + horizontalBias, 28, vw - 28);
      const ctrlY = clamp(Math.min(startY, endY) - arcLift, 20, vh - 40);
      const tiltDir = endX >= startX ? 1 : -1;

      if (progress <= LIFT_PORTION) {
        const lt = easeOutCubic(progress / LIFT_PORTION);
        return {
          x: startX,
          y: startY - lt * 18,
          scale: 0.96 + lt * 0.14,
          rotX: lt * 6,
          rotY: lt * tiltDir * -8,
          rotZ: lt * tiltDir * 3.5,
          opacity: Math.min(1, 0.35 + lt * 0.65),
        };
      }

      const ft = easeFlightPull((progress - LIFT_PORTION) / (1 - LIFT_PORTION));
      const x = quadBezier(startX, ctrlX, endX, ft);
      const y = quadBezier(startY - 18, ctrlY, endY, ft);
      const scale = 1.1 - ft * 0.92; // smoothly shrinks from 1.10 -> 0.18 into the cart icon
      const rotX = 6 + Math.sin(ft * Math.PI) * 14;
      const rotY = tiltDir * (-8 + Math.sin(ft * Math.PI) * 24);
      const rotZ = tiltDir * (3.5 + ft * 12.5);
      const opacity = ft > 0.85 ? 1 - (ft - 0.85) / 0.15 : 1;
      return { x, y, scale, rotX, rotY, rotZ, opacity };
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const { endX, endY } = resolveEnd();
      const cur = computePoint(progress, endX, endY);

      const el = mainRef.current;
      if (el) {
        el.style.width = `${baseW}px`;
        el.style.height = `${baseH}px`;
        el.style.transform = prefersReduced
          ? `translate3d(${cur.x - baseW / 2}px, ${cur.y - baseH / 2}px, 0) scale(${cur.scale})`
          : `translate3d(${cur.x - baseW / 2}px, ${cur.y - baseH / 2}px, 0) perspective(720px) rotateX(${cur.rotX}deg) rotateY(${cur.rotY}deg) rotateZ(${cur.rotZ}deg) scale(${cur.scale})`;
        el.style.opacity = String(Math.max(0, cur.opacity));
      }

      // Luminous champagne-gold stardust particles trailing the Bézier curve (omitted under reduced motion)
      if (!prefersReduced) {
        TRAIL_LAGS.forEach((lag, idx) => {
          const dot = trailRefs.current[idx];
          if (!dot) return;
          const tp = progress - lag;
          if (tp <= LIFT_PORTION * 0.45 || progress >= 0.99) {
            dot.style.opacity = '0';
            return;
          }
          const pt = computePoint(Math.max(0, tp), endX, endY);
          const dotSize = Math.max(4, 11 - idx * 1.25);
          const tailFade = 1 - idx / TRAIL_LAGS.length;
          const endFade = progress > 0.78 ? (1 - progress) / 0.22 : 1;
          const offsetX = Math.sin(idx * 2.1 + progress * 10) * (1.8 + idx * 0.55);
          const offsetY = Math.cos(idx * 1.7 + progress * 10) * (1.5 + idx * 0.45);

          dot.style.width = `${dotSize}px`;
          dot.style.height = `${dotSize}px`;
          dot.style.transform = `translate3d(${pt.x + offsetX - dotSize / 2}px, ${pt.y + offsetY - dotSize / 2}px, 0)`;
          dot.style.opacity = String(Math.max(0, tailFade * endFade * 0.92));
        });
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        if (!arrivedRef.current) {
          arrivedRef.current = true;
          task.onArrive();
        }
        onDone(task.id);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [onDone, task]);

  return (
    <>
      {TRAIL_LAGS.map((_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[108] rounded-full opacity-0 will-change-transform"
          style={{
            background: 'radial-gradient(circle, #faf8f5 0%, #e5d5c1 48%, #b18a68 78%, transparent 100%)',
            boxShadow: '0 0 12px rgba(177, 138, 104, 0.72)',
          }}
        />
      ))}

      <div
        ref={mainRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[110] overflow-hidden rounded-[14px] border-[1.5px] border-beige-champagne bg-pure-white will-change-transform"
        style={{
          opacity: 0,
          boxShadow:
            '0 0 22px rgba(177, 138, 104, 0.45), 0 16px 30px -8px rgba(61, 43, 32, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.85)',
        }}
      >
        {task.imageSrc ? (
          <img
            src={task.imageSrc}
            alt=""
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-beige-soft px-2 text-center text-ink-black">
            <GiftIcon className="h-5 w-5 text-coffee" strokeWidth={1.8} />
            <span className="line-clamp-1 font-display text-[10px] font-bold leading-tight">
              {task.label}
            </span>
          </div>
        )}

        {task.quantity && task.quantity > 1 && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-brown-coffee px-1.5 py-0.5 text-[10px] font-bold leading-none text-pure-white shadow">
            +{task.quantity}
          </span>
        )}
      </div>
    </>
  );
}

export function FlyingCartOverlay({
  tasks,
  onComplete,
}: {
  tasks: FlyingCartTask[];
  onComplete: (id: number) => void;
}) {
  if (tasks.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[105] overflow-hidden" aria-hidden="true">
      {tasks.map((task) => (
        <FlyingCartToken key={task.id} task={task} onDone={onComplete} />
      ))}
    </div>
  );
}

import { memo, useEffect, useMemo, useState } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { ISourceOptions } from '@tsparticles/engine';
import { useReducedMotion } from 'motion/react';

let enginePromise: Promise<void> | null = null;

/**
 * Hạt nền theo hệ (SPECS 9.5): Lửa = tàn lửa bay lên, Băng = tuyết, Sấm = tia nhỏ,
 * Nước = bọt, Rồng = đốm tím. Tắt khi prefers-reduced-motion.
 */
function presetFor(element: string, color: string, light: string): ISourceOptions {
  const base: ISourceOptions = {
    fullScreen: { enable: false },
    detectRetina: true,
    fpsLimit: 45,
    background: { color: { value: 'transparent' } },
    particles: {
      number: { value: 36, density: { enable: true } },
      color: { value: [color, light] },
      opacity: { value: { min: 0.15, max: 0.7 } },
      size: { value: { min: 1, max: 3 } },
      move: { enable: true, speed: 0.8, direction: 'top', outModes: { default: 'out' }, straight: false },
      shape: { type: 'circle' },
    },
  };
  switch (element) {
    case 'ice':
      return { ...base, particles: { ...base.particles, color: { value: ['#ffffff', light] }, move: { enable: true, speed: 0.6, direction: 'bottom', outModes: { default: 'out' } } } };
    case 'water':
      return { ...base, particles: { ...base.particles, opacity: { value: { min: 0.1, max: 0.35 } }, size: { value: { min: 2, max: 6 } }, move: { enable: true, speed: 0.5, direction: 'top', outModes: { default: 'out' } } } };
    case 'thunder':
      return { ...base, particles: { ...base.particles, number: { value: 22 }, opacity: { value: { min: 0, max: 0.9 }, animation: { enable: true, speed: 3, sync: false } }, move: { enable: true, speed: 2.2, direction: 'none', random: true, outModes: { default: 'out' } } } };
    case 'dragon':
      return { ...base, particles: { ...base.particles, color: { value: ['#7a3fc0', '#c9a2ff', '#3d1a66'] }, move: { enable: true, speed: 0.4, direction: 'none', random: true, outModes: { default: 'out' } } } };
    default:
      return base;
  }
}

export const EmberField = memo(function EmberField({ element, color, light, className }: {
  element: string;
  color: string;
  light: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const engine = (enginePromise ??= initParticlesEngine(async (e) => {
      await loadSlim(e);
    }));
    void engine.then(() => setReady(true));
  }, [reduce]);

  const options = useMemo(() => presetFor(element, color, light), [element, color, light]);

  if (reduce || !ready) return null;
  return <Particles id={`embers-${element}`} options={options} className={className} />;
});

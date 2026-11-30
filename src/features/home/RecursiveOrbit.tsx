'use client';

import { useEffect, useRef } from 'react';
import { drawOrbitalSystem } from './drawOrbitalSystem';

export function RecursiveOrbit({ depth, playing }: { depth: number; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const texture = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;

    let width = element.clientWidth;
    let height = element.clientHeight;
    let frame = 0;
    let previous: number | undefined;
    let active = true;

    function paint() {
      if (context) drawOrbitalSystem(context, width, height, depth, elapsed.current, texture.current);
    }

    function advance(now: number) {
      if (previous === undefined) previous = now;
      const delta = now - previous;
      if (delta >= 1000 / 30) {
        elapsed.current += Math.min(delta, 100) / 1000;
        previous = now;
        paint();
      }
      frame = requestAnimationFrame(advance);
    }

    const sizeObserver = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = element.clientWidth;
      height = element.clientHeight;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint();
    });
    sizeObserver.observe(element);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      previous = undefined;
      if (entry.isIntersecting && playing) frame = requestAnimationFrame(advance);
    });
    visibilityObserver.observe(element);

    if (!texture.current) {
      const image = new Image();
      image.onload = () => {
        if (!active) return;
        // Cut the lunar disc from the shared artwork once, then reuse it for every satellite.
        const disc = document.createElement('canvas');
        disc.width = disc.height = 240;
        const surface = disc.getContext('2d');
        if (!surface) return;
        surface.beginPath();
        surface.arc(120, 120, 120, 0, 2 * Math.PI);
        surface.clip();
        surface.drawImage(image, image.width * .172, image.height * .151,
          image.width * .651, image.height * .651, 0, 0, 240, 240);
        texture.current = disc;
        paint();
      };
      image.src = '/art/lunar-hero.webp';
    }

    return () => {
      active = false;
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [depth, playing]);

  return <canvas ref={canvas} className="orbit-canvas" role="img"
    aria-label={`A lunar orbit repeating at ${depth} levels. Each moon has two smaller satellites until the last level.`} />;
}

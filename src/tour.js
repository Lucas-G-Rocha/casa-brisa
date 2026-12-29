import { useEffect } from 'react';

import { scenes } from './navigation';

const last = scenes.at(-1)[0];
export const frameUrl = number =>
  `${import.meta.env.BASE_URL}frames/frame_${String(number).padStart(3, '0')}.jpg?v=8`;

export function useTour(canvas, setFrame, destination) {
  useEffect(() => {
    const context = canvas.current.getContext('2d');
    const cache = new Map();
    const pending = new Set();
    const origin = Number(canvas.current.dataset.frame || 1);
    let target = origin;
    let direction = 1;
    let displayed = origin;
    let animation;
    let disposed = false;

    function draw(number, image) {
      context.drawImage(image, 0, 0);
      displayed = number;
      canvas.current.dataset.frame = number;
      setFrame(number);
    }

    // Keep only a short decoded window, prioritizing the direction of travel.
    function preload() {
      if (disposed) return;
      const offsets = target === destination ? [0] : [(destination - target) * direction, 0, 1, 2, 3, 4, 5];
      for (const offset of offsets) {
        if (pending.size >= 4) break;
        const number = target + offset * direction;
        if (number < 1 || number > last || cache.has(number) || pending.has(number)) continue;
        pending.add(number);
        const image = new Image();
        image.src = frameUrl(number);
        image.decode().then(() => {
          if (disposed || (number !== destination && Math.abs(target - number) > 8)) return;
          cache.set(number, image);
          if (number === target || (number - displayed) * direction > 0 && (target - number) * direction > 0) {
            draw(number, image);
          }
        }).catch(() => {
          cache.set(number, null);
        }).finally(() => {
          pending.delete(number);
          preload();
        });
      }
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const duration = Math.min(2200, Math.abs(destination - origin) * 17);

    function update(now) {
      const progress = reduced || !duration ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
      const eased = progress * progress * (3 - 2 * progress);
      target = Math.round(origin + (destination - origin) * eased);
      direction = Math.sign(destination - origin) || 1;
      for (const number of cache.keys()) {
        if (number !== destination && Math.abs(number - target) > 8) cache.delete(number);
      }
      if (cache.get(target) && (displayed !== target || !canvas.current.dataset.frame)) draw(target, cache.get(target));
      preload();
      if (progress < 1) animation = requestAnimationFrame(update);
    }

    update(start);
    return () => {
      disposed = true;
      cancelAnimationFrame(animation);
    };
  }, [canvas, setFrame, destination]);
}

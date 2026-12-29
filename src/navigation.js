import { useEffect, useState } from 'react';

export const scenes = [
  // Quadro de parada, título e posição horizontal do recorte em telas estreitas.
  [1, 'A casa', 46],
  [90, 'Piscina', 31],
  [180, 'Churrasqueira', 60],
  [265, 'Jardim', 32],
  [361, 'Varanda', 40],
  [480, 'Piscina à noite', 56],
];

export function useNavigation() {
  const [scene, select] = useState(0);
  useEffect(() => {
    let delta = 0;
    let lastWheel = 0;
    let lockedUntil = 0;
    let touch;

    function move(step) {
      select(current => Math.max(0, Math.min(scenes.length - 1, current + step)));
    }

    function wheel(event) {
      if (event.ctrlKey || document.querySelector('dialog[open]')) return;
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      if (now < lockedUntil || (gap < 140 && lockedUntil && Math.abs(event.deltaY) < 24)) return;
      lockedUntil = 0;
      if (gap > 140 || delta * event.deltaY < 0) delta = 0;
      delta += event.deltaY * (event.deltaMode ? 32 : 1);
      if (Math.abs(delta) < 24) return;
      move(Math.sign(delta));
      delta = 0;
      lockedUntil = now + 500;
    }

    function key(event) {
      if (event.ctrlKey || event.altKey || event.metaKey || document.querySelector('dialog[open]')) return;
      if (event.key === ' ' && event.target !== document.body) return;
      const steps = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': event.shiftKey ? -1 : 1 };
      if (event.key === 'Home') select(0);
      else if (event.key === 'End') select(scenes.length - 1);
      else if (steps[event.key]) move(steps[event.key]);
      else return;
      event.preventDefault();
    }

    function start(event) {
      touch = event.touches.length === 1 && !event.target.closest('dialog') ? event.touches[0] : null;
    }

    function end(event) {
      if (!touch) return;
      const point = event.changedTouches[0];
      const distance = touch.clientY - point.clientY;
      if (Math.abs(distance) > Math.max(32, Math.abs(touch.clientX - point.clientX))) move(Math.sign(distance));
      touch = null;
    }

    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('keydown', key);
    window.addEventListener('touchstart', start);
    window.addEventListener('touchend', end);
    return () => {
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchend', end);
    };
  }, []);
  return [scene, select];
}

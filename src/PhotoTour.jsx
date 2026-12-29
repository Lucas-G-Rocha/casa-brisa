import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { scenes } from './navigation';
import { frameUrl } from './tour';

export default function PhotoTour({ scene, setFrame }) {
  const container = useRef(null);
  const timeline = useRef(null);

  useLayoutEffect(() => {
    const slides = Array.from(container.current.children);
    const progress = { frame: scenes[0][0] };
    const context = gsap.context(() => {
      const tour = gsap.timeline({
        paused: true,
        defaults: { duration: 1, ease: 'power2.inOut' },
        onUpdate: () => setFrame(Math.round(progress.frame)),
      });
      slides.slice(1).forEach((slide, index) => {
        tour.to(slides[index].firstChild, { scale: 1.07 }, index)
          .fromTo(slide, { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)' }, index)
          .fromTo(slide.firstChild, { scale: 1.13 }, { scale: 1 }, index)
          .to(progress, { frame: scenes[index + 1][0], ease: 'none' }, index);
      });
      timeline.current = tour;
    }, container);
    return () => context.revert();
  }, [setFrame]);

  useLayoutEffect(() => {
    const tour = timeline.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tour.time(scene, false);
      return;
    }
    if (tour.time() === scene) return;
    const motion = tour.tweenTo(scene, {
      duration: Math.min(1.8, Math.abs(scene - tour.time()) * 1.25),
      ease: 'none',
    });
    return () => motion.kill();
  }, [scene]);

  return (
    <div className="photo-tour" ref={container} role="img" aria-label={scenes[scene][1]}>
      {scenes.map(([number, , position]) => (
        <div key={number}>
          <img style={{ objectPosition: position + '% center' }} src={frameUrl(number)} alt="" fetchPriority={number === 1 ? 'high' : 'auto'} />
        </div>
      ))}
    </div>
  );
}

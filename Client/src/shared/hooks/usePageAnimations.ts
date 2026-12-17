import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function usePageAnimations(rootRef: RefObject<HTMLElement | null>, reducedMotion: boolean) {
  useEffect(() => {
    const root = rootRef.current;
    if (reducedMotion || !root) return undefined;

    const context = gsap.context(() => {
      gsap.from('.hero-animate', { y: 32, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.12 });
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((element) => {
        gsap.from(element, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>('.stat-value').forEach((element) => {
        const target = Number(element.dataset.target);
        const suffix = element.dataset.suffix ?? '';
        const counter = { value: 0 };
        gsap.to(counter, {
          value: target,
          duration: 1.4,
          ease: 'power1.out',
          scrollTrigger: { trigger: element, start: 'top 92%', once: true },
          onUpdate: () => {
            element.textContent = `${Math.round(counter.value).toString().padStart(target < 10 ? 2 : 1, '0')}${suffix}`;
          },
        });
      });
    }, root);

    return () => context.revert();
  }, [reducedMotion, rootRef]);
}

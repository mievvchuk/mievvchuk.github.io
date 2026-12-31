import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { introState } from '@/scenes/CameraTransition/introState';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';
import { prefersReducedMotion } from '@/utils/quality';
import { stepAt, tourSteps } from './tour';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/** Прогрес, після якого робочий стіл приймає взаємодію. */
const DESKTOP_AT = 0.985;

export interface StoryElements {
  intro: HTMLElement;
  tour: HTMLElement;
  stage: HTMLElement;
  boot: HTMLElement;
  desktop: HTMLElement;
  bar: HTMLElement;
}

let lenis: Lenis | null = null;
let elements: StoryElements | null = null;

const smoothstep = (t: number) => t * t * (3 - 2 * t);

function scrollTo(top: number, duration = 0) {
  if (lenis && duration > 0) lenis.scrollTo(top, { duration, easing: smoothstep, force: true });
  else if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo(0, top);
  if (duration === 0) ScrollTrigger.update();
}

const desktopTop = () => elements?.tour.offsetTop ?? 0;

export const story = {
  /** Програє вступ із тією самою анімацією, що й ручний скрол. */
  play: () => scrollTo(desktopTop() + 2, 7),
  /** Одразу показує робочий стіл. */
  skip: () => scrollTo(desktopTop() + 2),
  toStep(index: number) {
    if (!elements) return;
    const length = elements.tour.offsetHeight - innerHeight;
    scrollTo(desktopTop() + ((index + 0.5) / tourSteps.length) * length, 0.9);
  },
  /** Повертає камеру до столу: починає біля самого скла і від'їжджає назад. */
  rewind() {
    if (!elements) return;
    scrollTo(elements.intro.offsetHeight * 0.68);
    scrollTo(0, 4);
  },
  toTop: () => scrollTo(0),
  lock: (locked: boolean) => (locked ? lenis?.stop() : lenis?.start()),
};

/** Зв'язує скрол зі сценою, завантаженням і туром. Повертає функцію очищення. */
export function createStory(refs: StoryElements): () => void {
  elements = refs;
  const reduced = prefersReducedMotion();
  const tick = (time: number) => lenis?.raf(time * 1000);

  if (!reduced) {
    lenis = new Lenis({ autoRaf: false, allowNestedScroll: true, lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  const context = gsap.context(() => {
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: refs.intro,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: ({ progress }) => {
          const { phase, setPhase } = useSystem.getState();
          if (phase === 'shutdown') return;
          const next = progress >= DESKTOP_AT ? 'desktop' : 'intro';
          if (next === phase) return;
          setPhase(next);
          // Хто повернувся до кімнати, наступного разу починає тур спочатку.
          if (next === 'intro') useDesktop.getState().reset();
          else useDesktop.getState().applyTour(useDesktop.getState().tourIndex);
        },
      },
    });

    timeline
      .to(introState, { progress: 1, duration: 1 }, 0)
      .fromTo(refs.boot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, reduced ? 0.2 : 0.7)
      .fromTo(refs.stage, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.01 }, 0.79)
      .fromTo(refs.desktop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.88)
      .fromTo(refs.bar, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.03 }, 0.88)
      .to(refs.boot, { autoAlpha: 0, duration: 0.08 }, 0.9);
    if (!reduced) timeline.fromTo(refs.desktop, { scale: 1.05 }, { scale: 1, duration: 0.1, ease: 'power2.out' }, 0.89);

    ScrollTrigger.create({
      trigger: refs.tour,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        const index = stepAt(progress);
        const desktop = useDesktop.getState();
        if (index !== desktop.tourIndex) desktop.applyTour(index);
      },
    });
  });

  return () => {
    context.revert();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
    elements = null;
    introState.progress = 0;
  };
}

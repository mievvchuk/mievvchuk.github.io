import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { introState } from '@/scenes/CameraTransition/introState';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';
import { prefersReducedMotion } from '@/utils/quality';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/** Прогрес, після якого робочий стіл приймає взаємодію. */
const DESKTOP_AT = 0.985;
/** Звідси камера вже за склом. Якщо відвідувач зупинився, історія сама доходить до найближчого краю. */
const INSIDE_AT = 0.67;

export interface StoryElements {
  intro: HTMLElement;
  stage: HTMLElement;
  boot: HTMLElement;
  welcome: HTMLElement;
  desktop: HTMLElement;
  site: HTMLElement;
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

const introEnd = () => elements?.intro.offsetHeight ?? 0;

/** Сторінка стоїть на місці, поки відкрито робочий стіл: колесо гортає лише вміст вікон. */
function lock(locked: boolean) {
  document.documentElement.toggleAttribute('data-locked', locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}

const isLocked = () => document.documentElement.hasAttribute('data-locked');
const settleOnDesktop = () => {
  if (!isLocked()) return;
  // Lenis оновлює межі сторінки із затримкою, а нова висота потрібна вже зараз.
  lenis?.resize();
  scrollTo(introEnd());
};
const onRefresh = () => setTimeout(settleOnDesktop);

/** Гасить інерцію колеса, з якою відвідувач влетів на робочий стіл, щоб вікно не прокрутилося саме. */
function swallowMomentum() {
  let timer = 0;
  const stop = () => {
    removeEventListener('wheel', swallow, true);
  };
  const rest = () => {
    clearTimeout(timer);
    timer = window.setTimeout(stop, 160);
  };
  const swallow = (event: WheelEvent) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    rest();
  };
  addEventListener('wheel', swallow, { capture: true, passive: false });
  rest();
}

export const story = {
  /** Програє вступ із тією самою анімацією, що й ручний скрол. */
  play: (duration = 7) => scrollTo(introEnd(), duration),
  /** Одразу показує робочий стіл. */
  skip: () => scrollTo(introEnd()),
  /** Виходить із робочого столу назад до монітора. */
  leave() {
    lock(false);
    if (!lenis) return scrollTo(0);
    scrollTo(introEnd() * INSIDE_AT);
    scrollTo(0, 4);
  },
};

/** Зв'язує скрол зі сценою та завантаженням. Повертає функцію очищення. */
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
          // Зі столу виводить лише story.leave: зміна розміру вікна не має викидати до монітора.
          if (next === phase || (next === 'intro' && isLocked())) return;
          setPhase(next);
          if (next === 'intro') return;
          useDesktop.getState().greet();
          swallowMomentum();
          // Решту шляху шари вже не змінюються, тому стаємо точно в кінець і фіксуємо сторінку.
          lock(true);
          setTimeout(settleOnDesktop);
        },
      },
    });

    timeline
      .to(introState, { progress: 1, duration: 1 }, 0)
      .fromTo(refs.site, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.06 }, reduced ? 0.1 : 0.31)
      .fromTo(refs.boot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, reduced ? 0.2 : 0.7)
      .fromTo(refs.stage, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.01 }, 0.78)
      .fromTo(refs.welcome, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.86)
      .set(refs.boot, { autoAlpha: 0 }, 0.9)
      .fromTo(refs.desktop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.92)
      .to(refs.welcome, { autoAlpha: 0, duration: 0.04 }, 0.94);
  });

  let settle = 0;
  let last = scrollY;
  let forward = true;
  const onScroll = () => {
    if (scrollY !== last) forward = scrollY > last;
    last = scrollY;
    clearTimeout(settle);
    if (introState.progress <= INSIDE_AT || useSystem.getState().phase !== 'intro') return;
    settle = window.setTimeout(() => {
      if (useSystem.getState().phase !== 'intro') return;
      if (forward) scrollTo(introEnd(), 2.4);
      else scrollTo(introEnd() * (INSIDE_AT - 0.12), 1.2);
    }, 260);
  };
  addEventListener('scroll', onScroll, { passive: true });
  ScrollTrigger.addEventListener('refresh', onRefresh);

  return () => {
    clearTimeout(settle);
    removeEventListener('scroll', onScroll);
    ScrollTrigger.removeEventListener('refresh', onRefresh);
    lock(false);
    context.revert();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
    elements = null;
    introState.progress = 0;
  };
}

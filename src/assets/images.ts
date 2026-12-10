// Editorial photography generated with Higgsfield (GPT Image 2.6), Dec 2026. Bundled locally; nothing is fetched at runtime.
import hero from './img/hero.webp';
import heroSm from './img/hero-sm.webp';
import morning from './img/morning.webp';
import midday from './img/midday.webp';
import evening from './img/evening.webp';
import posts from './img/posts.webp';
import trail from './img/trail.webp';
import stones from './img/stones.webp';
import reading from './img/reading.webp';

export const IMG = { hero, heroSm, morning, midday, evening, posts, trail, stones, reading };

/** The Today banner follows the time of day. */
export function dayImage(d = new Date()): { src: string; alt: string } {
  const h = d.getHours();
  if (h < 12) return { src: morning, alt: 'Morning sun across an open planner and a cup of coffee' };
  if (h < 17) return { src: midday, alt: 'Four groups of coloured sticky notes sorted on a desk' };
  return { src: evening, alt: 'A lamp-lit journal and a cup of tea in the evening' };
}

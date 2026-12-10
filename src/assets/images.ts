// Black-and-white editorial photography generated with Higgsfield (GPT Image 2.6), Dec 2026 (Swiss redesign).
// Only the hero (red pencil) and midday (one red note) keep colour. Bundled locally; nothing is fetched at runtime.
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

export const ALT = {
  hero: 'A person writing with a red pencil at a white desk in hard sunlight',
  posts: 'Hands photographing an open notebook with a phone',
  trail: 'A figure climbing a white spiral staircase',
  stones: 'A round mirror on a white wall crossed by a diagonal shadow',
  reading: 'A black lounge chair with an open book in a sunlit room',
  midday: 'A grid of grey sticky notes with one red note',
  evening: 'A desk lamp lighting an open journal at night',
  morning: 'An open notebook and a cup of coffee striped by window-blind shadows',
};

/** The Today banner follows the time of day. */
export function dayImage(d = new Date()): { src: string; alt: string } {
  const h = d.getHours();
  if (h < 12) return { src: morning, alt: ALT.morning };
  if (h < 17) return { src: midday, alt: ALT.midday };
  return { src: evening, alt: ALT.evening };
}

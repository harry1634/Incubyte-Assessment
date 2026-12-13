/** Small helpers shared by the admin and user dashboard headers. */
import { eventImage } from './eventImages';
import type { EventItem } from './types';

export const greeting = (hour = new Date().getHours()) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
export const count = (n: number) => n.toLocaleString('en-IN');
export const plural = (n: number, word: string) => `${count(n)} ${word}${n === 1 ? '' : 's'}`;

export const primaryAction =
  'inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:-translate-y-0.5 hover:bg-violet-700';
export const secondaryAction =
  'inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-base font-semibold text-zinc-800 ring-1 ring-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-50 hover:ring-violet-300';

const FALLBACK_ACCENTS = ['/images/stadium.jpg', '/images/conference.jpg', '/images/concert.jpg', '/images/theatre.jpg'];

/**
 * Two photos for the floating accents beside the hero photo: other categories
 * than the featured event first, so the hero shows variety and never repeats
 * its main photo.
 */
export function accentImages(events: EventItem[], featured: EventItem | undefined, count = 2): string[] {
  const main = featured ? eventImage(featured) : undefined;
  const picks: string[] = [];
  const add = (src: string) => {
    if (src !== main && !picks.includes(src) && picks.length < count) picks.push(src);
  };
  events.filter((e) => e.category !== featured?.category).forEach((e) => add(eventImage(e)));
  FALLBACK_ACCENTS.forEach(add);
  return picks;
}

import type { Category, EventItem } from './types';

/** Events carry no image of their own, so each gets a category photo, picked stably by event code. */
const PHOTOS: Record<Category, string[]> = {
  concert: ['/images/concert.jpg', '/images/festival.jpg'],
  conference: ['/images/conference.jpg', '/images/conference-2.jpg'],
  sports: ['/images/stadium.jpg'],
  theatre: ['/images/theatre.jpg'],
};

export function eventImage(event: Pick<EventItem, 'code' | 'category'>): string {
  const options = PHOTOS[event.category] ?? PHOTOS.concert;
  const hash = [...event.code].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return options[hash % options.length];
}

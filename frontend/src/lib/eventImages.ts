import type { EventItem } from './types';

/** Events carry no image of their own, so each gets a category photo, picked stably by event code. */
const PHOTOS: Record<string, string[]> = {
  concert: ['/images/concert.jpg', '/images/festival.jpg'],
  conference: ['/images/conference.jpg', '/images/conference-2.jpg'],
  sports: ['/images/stadium.jpg'],
  theatre: ['/images/theatre.jpg'],
};

/** Generic live-event crowd photos for custom categories. */
const CUSTOM_PHOTOS = ['/images/hero-2.jpg', '/images/concert.jpg'];

export function eventImage(event: Pick<EventItem, 'code' | 'category'>): string {
  const options = PHOTOS[event.category] ?? CUSTOM_PHOTOS;
  const hash = [...event.code].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return options[hash % options.length];
}

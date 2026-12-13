import { describe, expect, it } from 'vitest';
import { makeEvent } from '../test/factories';
import { accentImages } from './dashboard';
import { eventImage } from './eventImages';

describe('accentImages', () => {
  it('picks photos from other categories than the featured event', () => {
    const featured = makeEvent({ id: '1', code: 'HAM', category: 'theatre' });
    const sports = makeEvent({ id: '2', code: 'DERBY', category: 'sports' });
    const talk = makeEvent({ id: '3', code: 'TALK', category: 'conference' });

    expect(accentImages([featured, sports, talk], featured)).toEqual([eventImage(sports), eventImage(talk)]);
  });

  it('never repeats the main photo or itself, and fills up with defaults', () => {
    const featured = makeEvent({ code: 'DERBY', category: 'sports' });
    const images = accentImages([featured, makeEvent({ id: '2', code: 'DERBY-2', category: 'sports' })], featured);

    expect(images).toHaveLength(2);
    expect(images).not.toContain(eventImage(featured));
    expect(new Set(images).size).toBe(2);
  });

  it('works with nothing on sale', () => {
    expect(accentImages([], undefined)).toHaveLength(2);
  });
});

import { eventImage } from '../lib/eventImages';
import { categoriesIn, type Category, type EventItem } from '../lib/types';
import { categoryStyle } from './ui';

const TILE_PHOTOS: Record<string, string> = {
  concert: '/images/festival.jpg',
  conference: '/images/conference.jpg',
  sports: '/images/stadium.jpg',
  theatre: '/images/theatre.jpg',
};

/** Photo tiles for each category with a live event count; selecting one filters the list. */
export function CategoryTiles({
  events,
  active,
  onSelect,
}: {
  events: EventItem[] | null;
  active: Category;
  onSelect: (category: Category) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
      {categoriesIn(events).map((c) => {
        const { icon: Icon, label } = categoryStyle(c);
        const count = events?.filter((e) => e.category === c).length;
        const selected = active === c;
        return (
          <button
            key={c}
            type="button"
            onClick={() => onSelect(selected ? '' : c)}
            aria-pressed={selected}
            className={`group relative h-32 overflow-hidden rounded-3xl text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-900/15 sm:h-40 ${
              selected ? 'ring-4 ring-violet-500 ring-offset-2 ring-offset-zinc-50' : ''
            }`}
          >
            <img src={TILE_PHOTOS[c] ?? eventImage({ code: c, category: c })} alt="" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/5" />
            <span className="absolute left-4 top-4 grid size-9 place-items-center rounded-xl bg-white/20 text-white ring-1 ring-white/30 backdrop-blur-md">
              <Icon className="size-5" />
            </span>
            <span className="absolute bottom-4 left-4 right-4">
              <span className="block text-lg font-extrabold leading-tight text-white">{label}</span>
              <span className="block text-sm text-white/80">
                {count === undefined ? '…' : `${count} event${count === 1 ? '' : 's'}`}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

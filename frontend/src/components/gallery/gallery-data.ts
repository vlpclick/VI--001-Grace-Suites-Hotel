/* Gallery content. Everything marked TODO is placeholder: replace with your real photos and captions.
   Use your own files from /public (e.g. src: '/gallery/room-01.jpg') and set `ratio` to width / height. */

export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export type Category = 'Stay' | 'Dine' | 'Unwind';
export type Photo = {
  id: string;
  category: Category;
  title: string;
  alt: string;
  ratio: number; // width / height
  src: string; // thumbnail
  full: string; // large version for the viewer
};

const IDS: Record<Category, string> = {
  Stay: 'photo-1611892440504-42a792e24d32',
  Dine: 'photo-1414235077428-338989a2e8c0',
  Unwind: 'photo-1571896349842-33c89424de2d',
};

const img = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

// [category, title, ratio width, ratio height] // TODO: real titles
const SPECS: [Category, string, number, number][] = [
  ['Stay', 'The room at dusk', 4, 5],
  ['Dine', 'Dinner service', 3, 2],
  ['Unwind', 'The pool', 4, 5],
  ['Stay', 'Garden-facing window', 1, 1],
  ['Dine', 'The restaurant', 4, 5],
  ['Unwind', 'The spa', 3, 2],
  ['Stay', 'Evening light', 3, 2],
  ['Unwind', 'A quiet corner', 1, 1],
  ['Dine', 'Breakfast', 4, 5],
];

export const PHOTOS: Photo[] = SPECS.map(([category, title, rw, rh], i) => ({
  id: `${category.toLowerCase()}-${i + 1}`,
  category,
  title,
  alt: `${title} at Grace Suites`, // TODO: describe what is actually in each photo
  ratio: rw / rh,
  src: img(IDS[category], 900, Math.round((900 * rh) / rw)),
  full: img(IDS[category], 1800, Math.round((1800 * rh) / rw)),
}));

export const CATEGORIES: ('All' | Category)[] = ['All', 'Stay', 'Dine', 'Unwind'];

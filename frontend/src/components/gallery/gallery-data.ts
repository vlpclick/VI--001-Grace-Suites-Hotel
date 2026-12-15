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

const PHOTOS_DATA: Omit<Photo, 'src' | 'full'>[] = [
  { id: 'IMG_2739', category: 'Stay', title: 'Suite lounge', alt: 'A sofa and armchair around a coffee table in the suite.', ratio: 4 / 3 },
  { id: 'IMG_2740', category: 'Stay', title: 'Lounge and television', alt: 'The suite lounge with a television, sofa and coffee table.', ratio: 4 / 3 },
  { id: 'IMG_2741', category: 'Stay', title: 'The sitting area', alt: 'A view of the sofa, armchair and coffee table.', ratio: 4 / 3 },
  { id: 'IMG_2742', category: 'Stay', title: 'A quiet corner', alt: 'An armchair beside the sofa in the suite lounge.', ratio: 4 / 3 },
  { id: 'IMG_2743', category: 'Stay', title: 'The living area', alt: 'The suite living area with a television and coffee table.', ratio: 4 / 3 },
  { id: 'IMG_2744', category: 'Stay', title: 'Relax in the lounge', alt: 'A closer view of the sofa and television in the lounge.', ratio: 4 / 3 },
  { id: 'IMG_2745', category: 'Stay', title: 'Lounge details', alt: 'The suite sofa and armchair beside the curtained window.', ratio: 4 / 3 },
  { id: 'IMG_2746', category: 'Stay', title: 'The lounge', alt: 'A wide view of the suite lounge and its seating.', ratio: 4 / 3 },
  { id: 'IMG_2747', category: 'Stay', title: 'A view across the suite', alt: 'A vertical view across the suite living area.', ratio: 3 / 4 },
  { id: 'IMG_2748', category: 'Stay', title: 'Suite interior', alt: 'A vertical view of the suite interior and lounge.', ratio: 3 / 4 },
  { id: 'IMG_2749', category: 'Stay', title: 'A restful bed', alt: 'A neatly made bed in the suite.', ratio: 3 / 4 },
  { id: 'IMG_2750', category: 'Stay', title: 'The bedroom', alt: 'A view of the suite bedroom and bed.', ratio: 3 / 4 },
  { id: 'IMG_2751', category: 'Stay', title: 'Fresh linens', alt: 'The suite bed with fresh white linens.', ratio: 3 / 4 },
  { id: 'IMG_2752', category: 'Stay', title: 'Bedside details', alt: 'The bed and bedside table in the suite.', ratio: 4 / 3 },
  { id: 'IMG_2753', category: 'Stay', title: 'Bedroom and lounge', alt: 'A view from the bedroom toward the suite lounge.', ratio: 4 / 3 },
  { id: 'IMG_2754', category: 'Stay', title: 'Inside the suite', alt: 'A view across the suite bedroom and adjoining space.', ratio: 3 / 4 },
  { id: 'IMG_2755', category: 'Stay', title: 'A comfortable stay', alt: 'The suite bed with the sitting area in the background.', ratio: 4 / 3 },
  { id: 'IMG_2756', category: 'Stay', title: 'Bedroom details', alt: 'A vertical view of the bedroom and suite interior.', ratio: 3 / 4 },
  { id: 'IMG_2758', category: 'Stay', title: 'The suite bed', alt: 'A neatly made bed in the bright suite bedroom.', ratio: 4 / 3 },
  { id: 'IMG_2759', category: 'Stay', title: 'Marble bathroom', alt: 'The suite bathroom with dark marble tile and a walk-in shower.', ratio: 4 / 3 },
  { id: 'IMG_2760', category: 'Stay', title: 'Bathroom details', alt: 'A view of the bathroom vanity and marble finishes.', ratio: 4 / 3 },
  { id: 'IMG_2761', category: 'Stay', title: 'Bathroom and shower', alt: 'The bathroom vanity, toilet and shower area.', ratio: 4 / 3 },
  { id: 'IMG_2762', category: 'Stay', title: 'The bathroom', alt: 'A wide view of the marble-tiled suite bathroom.', ratio: 4 / 3 },
  { id: 'IMG_2763', category: 'Stay', title: 'A bathroom detail', alt: 'A close-up detail in the suite bathroom.', ratio: 4 / 3 },
  { id: 'IMG_2764', category: 'Stay', title: 'A place to work', alt: 'A desk and chairs in a quiet work area.', ratio: 4 / 3 },
  { id: 'IMG_2765', category: 'Stay', title: 'The work area', alt: 'A desk and office chair beside the suite entrance.', ratio: 4 / 3 },
  { id: 'IMG_2766', category: 'Stay', title: 'Workspace details', alt: 'A vertical view of the desk and chair in the work area.', ratio: 3 / 4 },
  { id: 'IMG_2767', category: 'Stay', title: 'Desk and seating', alt: 'A desk with chairs in the suite work area.', ratio: 4 / 3 },
  { id: 'IMG_2768', category: 'Stay', title: 'A shared workspace', alt: 'A table and chairs in a bright workspace.', ratio: 4 / 3 },
];

export const PHOTOS: Photo[] = PHOTOS_DATA.map((photo) => ({
  ...photo,
  src: `/images/gallery/${photo.id}.jpg`,
  full: `/images/gallery/${photo.id}.jpg`,
}));

export const CATEGORIES: ('All' | Category)[] = ['All', 'Stay'];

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
  { id: '684714058', category: 'Stay', title: 'A room to settle into', alt: 'A king bed with green accents in a bright guest room.', ratio: 1024 / 683 },
  { id: '684714064', category: 'Stay', title: 'Room with a work desk', alt: 'A guest room with a bed, television and desk.', ratio: 1024 / 683 },
  { id: '684714709', category: 'Stay', title: 'A quiet sitting corner', alt: 'A rounded lounge chair and small table beside a bright window.', ratio: 512 / 768 },
  { id: '684714922', category: 'Stay', title: 'A balcony moment', alt: 'A small furnished balcony overlooking the neighborhood.', ratio: 1024 / 683 },
  { id: '684714970', category: 'Stay', title: 'Marble-finish bathroom', alt: 'A modern bathroom with a vanity, mirror and marble-patterned walls.', ratio: 1024 / 683 },
  { id: '684716063', category: 'Stay', title: 'A room for two', alt: 'Two neatly made beds in a green-accented guest room.', ratio: 1024 / 683 },
  { id: '684716065', category: 'Stay', title: 'Room to unwind', alt: 'A guest room with a bed, television and lounge seating.', ratio: 1024 / 683 },
  { id: '684716070', category: 'Stay', title: 'A place to pause', alt: 'A lounge chair and sofa in a softly lit guest room.', ratio: 1024 / 683 },
  { id: '694822528', category: 'Stay', title: 'A bright guest room', alt: 'A bed and television in a guest room with green accents.', ratio: 1024 / 683 },
  { id: '695461243', category: 'Stay', title: 'Grace Suites by day', alt: 'A daytime view of the Grace Suites hotel exterior.', ratio: 512 / 768 },
  { id: '695461274', category: 'Stay', title: 'An evening welcome', alt: 'Grace Suites illuminated at dusk.', ratio: 1024 / 753 },
  { id: '695461277', category: 'Stay', title: 'The hotel entrance', alt: 'The Grace Suites building and entrance from the street.', ratio: 1024 / 683 },
  { id: '695463263', category: 'Stay', title: 'A brighter way upstairs', alt: 'The hotel staircase beside a large window and indoor plants.', ratio: 1024 / 683 },
  { id: '695463276', category: 'Stay', title: 'The lift lobby', alt: 'The elevator and staircase in the hotel lobby.', ratio: 1024 / 683 },
  { id: '695463319', category: 'Stay', title: 'A considered arrival', alt: 'The elevator opening onto a bright hotel landing.', ratio: 1024 / 683 },
  { id: '695463339', category: 'Stay', title: 'A calm corridor', alt: 'A bright hotel corridor beside the elevator.', ratio: 1024 / 683 },
  { id: '695463370', category: 'Stay', title: 'A warm welcome', alt: 'The Grace Suites reception desk with its illuminated sign.', ratio: 1024 / 683 },
  { id: '695463373', category: 'Stay', title: 'The lobby lounge', alt: 'The hotel lobby lounge with comfortable seating.', ratio: 1024 / 683 },
  { id: '695463380', category: 'Stay', title: 'The staircase', alt: 'A vertical view of the hotel staircase and bright atrium.', ratio: 512 / 768 },
];

export const PHOTOS: Photo[] = PHOTOS_DATA.map((photo) => ({
  ...photo,
  src: `/images/gallery/${photo.id}.jpg`,
  full: `/images/gallery/${photo.id}.jpg`,
}));

export const CATEGORIES: ('All' | Category)[] = ['All', 'Stay'];

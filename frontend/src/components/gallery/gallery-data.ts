export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export type Category = 'Suites' | 'Spaces' | 'Details';
export type Photo = {
  id: string;
  category: Category;
  title: string;
  alt: string;
  ratio: number; // width / height
  featured?: boolean;
  src: string; // thumbnail
  full: string; // large version for the viewer
};

const PHOTOS_DATA: Omit<Photo, 'src' | 'full'>[] = [
  { id: '695461274', category: 'Spaces', title: 'An evening welcome', alt: 'Grace Suites illuminated at dusk.', ratio: 1024 / 753, featured: true },
  { id: '684714058', category: 'Suites', title: 'A room to settle into', alt: 'A king bed with green accents in a bright guest room.', ratio: 1024 / 683, featured: true },
  { id: '684714922', category: 'Suites', title: 'A balcony moment', alt: 'A small furnished balcony overlooking the neighborhood.', ratio: 1024 / 683, featured: true },
  { id: 'room1', category: 'Suites', title: 'Executive King room', alt: 'A bright king room with green runners, wardrobe and wall-mounted TV.', ratio: 1024 / 683 },
  { id: 'room2', category: 'Suites', title: 'Room with a work desk', alt: 'A guest room with a bed, television and desk.', ratio: 1024 / 683 },
  { id: 'room3', category: 'Suites', title: 'Daylight writing desk', alt: 'A spacious green-accented bedroom with writing desk and mirror.', ratio: 1024 / 683 },
  { id: 'room4', category: 'Suites', title: 'A room for two', alt: 'Two neatly made beds in a green-accented guest room.', ratio: 1024 / 683 },
  { id: 'room8', category: 'Spaces', title: 'A warm welcome', alt: 'The Grace Suites reception desk with its illuminated sign.', ratio: 1024 / 683, featured: true },
  { id: 'room9', category: 'Spaces', title: 'The lobby lounge', alt: 'The hotel lobby lounge with comfortable seating.', ratio: 1024 / 683 },
  { id: 'room6', category: 'Spaces', title: 'A brighter way upstairs', alt: 'The hotel staircase beside a large window and indoor plants.', ratio: 1024 / 683 },
  { id: '684714709', category: 'Details', title: 'A quiet sitting corner', alt: 'A rounded lounge chair and small table beside a bright window.', ratio: 512 / 768 },
  { id: 'room5', category: 'Details', title: 'Attached bath suite', alt: 'A marble-finish bathroom with vanity mirror and rain shower.', ratio: 1024 / 683 },
  { id: 'room10', category: 'Details', title: 'Modern marble bath', alt: 'A marble-tiled bathroom with glass mirror and modern fixtures.', ratio: 1024 / 683 },
  { id: '684714970', category: 'Details', title: 'Marble-finish bathroom', alt: 'A modern bathroom with a vanity, mirror and marble-patterned walls.', ratio: 1024 / 683 },
  { id: '684716065', category: 'Suites', title: 'Room to unwind', alt: 'A guest room with a bed, television and lounge seating.', ratio: 1024 / 683 },
  { id: '684716070', category: 'Suites', title: 'A place to pause', alt: 'A lounge chair and sofa in a softly lit guest room.', ratio: 1024 / 683 },
  { id: '694822528', category: 'Suites', title: 'A bright guest room', alt: 'A bed and television in a guest room with green accents.', ratio: 1024 / 683 },
  { id: '695461243', category: 'Spaces', title: 'Grace Suites by day', alt: 'A daytime view of the Grace Suites hotel exterior.', ratio: 512 / 768 },
  { id: '695461277', category: 'Spaces', title: 'The hotel entrance', alt: 'The Grace Suites building and entrance from the street.', ratio: 1024 / 683 },
  { id: 'room7', category: 'Spaces', title: 'The lift lobby', alt: 'The staircase and bright corridor landing.', ratio: 1024 / 683 },
  { id: '695463319', category: 'Spaces', title: 'A considered arrival', alt: 'The elevator opening onto a bright hotel landing.', ratio: 1024 / 683 },
  { id: '695463339', category: 'Details', title: 'A calm corridor', alt: 'A bright hotel corridor beside the elevator.', ratio: 1024 / 683 },
  { id: '695463380', category: 'Spaces', title: 'The staircase', alt: 'A vertical view of the hotel staircase and bright atrium.', ratio: 512 / 768 },
];

export const PHOTOS: Photo[] = PHOTOS_DATA.map((photo) => ({
  ...photo,
  src: `/images/gallery/${photo.id}.jpg`,
  full: `/images/gallery/${photo.id}.jpg`,
}));

export const CATEGORIES: ('All' | Category)[] = ['All', 'Suites', 'Spaces', 'Details'];

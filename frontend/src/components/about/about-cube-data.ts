export interface CubeFaceSpec {
  id: string;
  index: string;
  title: string;
  tag: string;
  description: string;
  image: string;
  /** Target Euler angles (radians) that bring this GLB cube face toward the camera. */
  rotX: number;
  rotY: number;
}

export const CUBE_MODEL_PATH = '/models/grace-suites-cube.glb';

export const CUBE_FACES: readonly CubeFaceSpec[] = [
  {
    id: 'quiet-king',
    index: '01',
    title: 'Quiet King Suite',
    tag: 'Front · Acoustic Calm',
    description:
      'Backlit sage headboards, crisp white linens, and heavy blackout drapery designed for deep, unhurried sleep.',
    image: '/images/gallery/684714372.jpg',
    rotX: 0,
    rotY: 0,
  },
  {
    id: 'marble-bath',
    index: '02',
    title: 'Marble Bath',
    tag: 'Right · Natural Finish',
    description:
      'Stone-patterned walls, wide vanity mirrors, and warm lighting that keep mornings unhurried and grounded.',
    image: '/images/gallery/684714970.jpg',
    rotX: 0,
    rotY: -Math.PI / 2,
  },
  {
    id: 'twin-executive',
    index: '03',
    title: 'Twin Executive',
    tag: 'Back · Work & Stay',
    description:
      'Clean-lined twin beds paired with a daylight desk, armchair seating, and calm green architectural accents.',
    image: '/images/gallery/684716067.jpg',
    rotX: 0,
    rotY: -Math.PI,
  },
  {
    id: 'dusk-arrival',
    index: '04',
    title: 'Dusk Arrival',
    tag: 'Left · Kanpur Welcome',
    description:
      'Managed by MVR Grand Hotel, illuminated warmly at twilight to greet travellers arriving late into the city.',
    image: '/images/gallery/695461274.jpg',
    rotX: 0,
    rotY: -Math.PI * 1.5,
  },
  {
    id: 'botanical-atrium',
    index: '05',
    title: 'Botanical Atrium',
    tag: 'Top · Vertical Light',
    description:
      'Sunlit glass balustrades, indoor foliage, and smooth lift access linking every floor with open daylight.',
    image: '/images/gallery/695463279.jpg',
    rotX: Math.PI / 2,
    rotY: -Math.PI * 2,
  },
  {
    id: 'private-balcony',
    index: '06',
    title: 'Private Balcony',
    tag: 'Base · Open Air',
    description:
      'An airy balcony corner for morning tea or quiet evening air above the surrounding Kanpur neighbourhood.',
    image: '/images/gallery/684714922.jpg',
    rotX: -Math.PI / 2,
    rotY: -Math.PI * 2,
  },
];

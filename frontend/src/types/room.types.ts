export type RoomType =
  | 'executive_premium'
  | 'president_premium'
  | 'deluxe';

export interface Room {
  id: string;
  slug: string;
  name: string;
  type: RoomType;
  description: string;
  pricePerNight: number;
  singleRate?: number;
  doubleRate?: number;
  maxGuests: number;
  sizeSqFt: number;
  amenities: string[];
  images: string[];
  isAvailable: boolean;
}

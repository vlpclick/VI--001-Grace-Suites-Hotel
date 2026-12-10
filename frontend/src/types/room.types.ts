export type RoomType =
  | 'deluxe'
  | 'executive_suite'
  | 'presidential_suite'
  | 'penthouse';

export interface Room {
  id: string;
  slug: string;
  name: string;
  type: RoomType;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  sizeSqFt: number;
  amenities: string[];
  images: string[];
  isAvailable: boolean;
}

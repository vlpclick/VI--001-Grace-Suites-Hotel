import { RoomType } from '../constants/roomTypes';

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

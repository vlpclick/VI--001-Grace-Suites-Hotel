export interface Amenity {
  id: string;
  name: string;
  category: 'wellness' | 'dining' | 'business' | 'concierge';
  description: string;
  hours?: string;
  imageUrl?: string;
}

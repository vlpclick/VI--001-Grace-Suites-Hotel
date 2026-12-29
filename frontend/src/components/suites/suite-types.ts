export type RoomDetail = {
  slug: string;
  name: string;
  description: string;
  priceSingle: number;
  priceDouble: number;
  extraPerson: number;
  size: string;
  bed: string;
  occupancy: string;
  view: string;
  checkIn: string;
  checkOut: string;
  amenities: string[];
  images: { src: string; alt: string }[];
  panorama?: string;
};

export type OtherRoom = {
  slug: string;
  name: string;
  priceSingle: number;
  image: string;
};

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

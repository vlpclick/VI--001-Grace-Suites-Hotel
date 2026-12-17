import 'server-only';

import { backendFetch } from '@/lib/backend-api';
import { createSuiteList, type Suite } from '@/components/suites/suites-data';

interface BackendRoom {
  id: string;
  slug: string;
  name: string;
  type: string;
  description: string;
  pricePerNight: number;
  singleRate: number;
  doubleRate: number;
  maxGuests: number;
  inventoryCount: number;
  sizeSqFt: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
  isAvailable: boolean;
}

export async function getSuiteCatalog(): Promise<Suite[]> {
  try {
    const rooms = await backendFetch<BackendRoom[]>('/rooms');
    const allCatalog = createSuiteList();
    const byName = new Map(rooms.map((room) => [room.name, room]));

    return allCatalog.map((suite) => {
      const remote = byName.get(suite.name);
      if (!remote) {
        return { ...suite, active: false };
      }
      const singleRate = remote.singleRate;
      const doubleRate = remote.doubleRate;
      const rateDescription = `Single ₹${singleRate.toLocaleString('en-IN')} · Double ₹${doubleRate.toLocaleString('en-IN')} per night.`;
      return {
        ...suite,
        singleRate,
        doubleRate,
        active: remote.isActive,
        blurb: rateDescription,
        tagline: rateDescription,
        description: remote.description || suite.description,
        size: remote.sizeSqFt ? `${remote.sizeSqFt} sq ft` : suite.size,
        sleeps: `Up to ${remote.maxGuests} guests`,
        features: remote.amenities.length ? remote.amenities : suite.features,
        image: remote.images[0] ?? suite.image,
      };
    });
  } catch (error) {
    console.warn('[getSuiteCatalog] Falling back to static catalog:', error);
    return createSuiteList();
  }
}

export async function getSuiteBySlug(slug: string): Promise<Suite | null> {
  const suites = await getSuiteCatalog();
  return suites.find((suite) => suite.slug === slug && suite.active) ?? null;
}

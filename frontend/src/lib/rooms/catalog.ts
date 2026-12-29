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
    const rooms = await backendFetch<BackendRoom[]>('/rooms', {
      timeoutMs: 1200,
      skipForwardedHeaders: true,
      next: { revalidate: 30, tags: ['suite-catalog'] },
    });
    const catalog = createSuiteList();
    const bySlug = new Map(rooms.map((room) => [room.slug, room]));
    const byName = new Map(rooms.map((room) => [room.name, room]));

    const hasSyncedCatalog = catalog.some(
      (suite) => bySlug.has(suite.slug) || byName.has(suite.name),
    );
    if (!hasSyncedCatalog) {
      return catalog;
    }

    return createSuiteList(rooms);
  } catch (error) {
    console.warn('[getSuiteCatalog] Falling back to static catalog:', error);
    return createSuiteList();
  }
}

export async function getSuiteBySlug(slug: string): Promise<Suite | null> {
  const suites = await getSuiteCatalog();
  return suites.find((suite) => suite.slug === slug && suite.active) ?? null;
}

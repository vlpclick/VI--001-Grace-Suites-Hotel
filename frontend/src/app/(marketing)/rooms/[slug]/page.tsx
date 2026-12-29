import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSuiteBySlug, getSuiteCatalog } from '@/lib/rooms/catalog';
import { SuiteDetail } from '@/components/suites/SuiteDetail';
import type { OtherRoom, RoomDetail } from '@/components/suites/suite-types';
import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  createSuiteList,
} from '@/components/suites/suites-data';

export const revalidate = 30;

export function generateStaticParams() {
  return createSuiteList().map((suite) => ({ slug: suite.slug }));
}

interface RoomDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: RoomDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const suite = await getSuiteBySlug(slug);
  if (!suite) return { title: 'Suite not found | Grace Suites' };
  return {
    title: `${suite.name} | Grace Suites`,
    description: suite.description,
  };
}

const PANORAMA_BY_SLUG: Record<string, string> = {
  'executive-premium-suite': '/images/panoramas/executive-premium-suite-360.jpg',
};

export default async function RoomDetailPage({ params }: RoomDetailPageProps) {
  const { slug } = await params;
  const catalog = await getSuiteCatalog();
  const suite = catalog.find((item) => item.slug === slug && item.active);
  if (!suite) notFound();

  const room: RoomDetail = {
    slug: suite.slug,
    name: suite.name,
    description: suite.description,
    priceSingle: suite.singleRate,
    priceDouble: suite.doubleRate,
    extraPerson: EXTRA_PERSON_CHARGE,
    size: suite.size,
    bed: suite.bed,
    occupancy: suite.sleeps,
    view: suite.view,
    checkIn: CHECK_IN_DISPLAY,
    checkOut: CHECK_OUT_DISPLAY,
    amenities: suite.features,
    images: suite.images.map((src, index) => ({
      src,
      alt: `${suite.name} photo ${index + 1}`,
    })),
    panorama: PANORAMA_BY_SLUG[suite.slug],
  };

  const others: OtherRoom[] = catalog
    .filter((item) => item.active && item.slug !== suite.slug)
    .map((item) => ({
      slug: item.slug,
      name: item.name,
      priceSingle: item.singleRate,
      image: item.image,
    }));

  return <SuiteDetail room={room} others={others} backHref="/suites" />;
}

import { BookingCloseSection } from '@/components/home/BookingCloseSection';
import { ComfortSection } from '@/components/home/ComfortSection';
import { ExperienceMorphSection } from '@/components/home/ExperienceMorphSection';
import { GraceGallerySection } from '@/components/home/GraceGallerySection';
import { HeroSection } from '@/components/home/HeroSection';
import { HomeGoldThread, SectionBridge } from '@/components/home/HomeFlowPrimitives';
import { HomeFaq } from '@/components/home/HomeFaq';
import { LocationSection } from '@/components/home/LocationSection';
import { PhilosophyMorphSection } from '@/components/home/PhilosophyMorphSection';
import { SuitesCollectionSection } from '@/components/home/SuitesCollectionSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';

export default function HomePage() {
  return (
    <>
      <HomeGoldThread />
      <HeroSection />
      <div className="relative z-10 bg-[#080808] text-[#F4F0E8]">
        <SectionBridge from="obsidian" to="charcoal" heightClass="h-16 sm:h-24" />
        <PhilosophyMorphSection />
        <SectionBridge from="charcoal" to="obsidian" heightClass="h-16 sm:h-24" />
        <SuitesCollectionSection />
        <SectionBridge from="obsidian" to="cream" />
        <ComfortSection />
        <SectionBridge from="cream" to="obsidian" />
        <ExperienceMorphSection />
        <SectionBridge from="obsidian" to="paper" />
        <GraceGallerySection />
        <SectionBridge from="paper" to="obsidian" />
        <LocationSection />
        <SectionBridge from="obsidian" to="cream" />
        <BookingCloseSection />
        <SectionBridge from="cream" to="obsidian" />
        <HomeFaq />
        <SectionBridge from="obsidian" to="lanterns" />
        <TestimonialsSection />
      </div>
    </>
  );
}

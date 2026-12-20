import { HomeSections } from '@/components/home/HomeSections';
import { HeroSection } from '@/components/home/HeroSection';
import { HomeFaq } from '@/components/home/HomeFaq';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HomeSections />
      <HomeFaq />
      <TestimonialsSection />
    </>
  );
}

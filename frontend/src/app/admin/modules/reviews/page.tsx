import { ModulePage } from '@/components/admin/ModulePage';
import { ReviewsManager } from '@/components/admin/ReviewsManager';
import { moreStore } from '@/lib/admin/more-store';

export const metadata = { title: 'Reviews & feedback | Grace Suites console' };

export default async function ReviewsPage() {
  const reviews = await moreStore.reviews();

  return (
    <ModulePage title="Reviews & feedback" subtitle="Review guest comments, feature highlights and respond on behalf of the hotel.">
      <ReviewsManager initial={reviews} />
    </ModulePage>
  );
}

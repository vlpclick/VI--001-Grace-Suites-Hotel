interface RoomDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function RoomDetailPage({ params }: RoomDetailPageProps) {
  const { slug } = await params;

  return (
    <section>
      <h1>Suite Details: {slug}</h1>
      <p>Detailed room amenities, floor plan, and availability calendar.</p>
    </section>
  );
}

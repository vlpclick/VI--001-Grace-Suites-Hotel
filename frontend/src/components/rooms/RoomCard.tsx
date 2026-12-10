import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { Room } from '@/types/room.types';

interface RoomCardProps {
  room: Room;
}

export function RoomCard({ room }: RoomCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{room.name}</CardTitle>
          <Badge variant={room.isAvailable ? 'default' : 'secondary'}>
            {room.isAvailable ? 'Available' : 'Booked'}
          </Badge>
        </div>
        <CardDescription>{room.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-base font-semibold">
          {formatCurrency(room.pricePerNight)} <span className="text-sm font-normal text-muted-foreground">/ night</span>
        </p>
      </CardContent>
      <CardFooter>
        <Link href={`/rooms/${room.slug}`} className={buttonVariants({ variant: 'default' })}>
          View Suite
        </Link>
      </CardFooter>
    </Card>
  );
}

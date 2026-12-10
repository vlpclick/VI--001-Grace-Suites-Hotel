'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export function BookingForm() {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Reserve Your Stay</CardTitle>
        <CardDescription>Complete your guest details to request a reservation.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="guestName">Full Name</Label>
            <Input id="guestName" name="guestName" placeholder="Clara Vance" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="guestEmail">Email Address</Label>
            <Input id="guestEmail" name="guestEmail" type="email" placeholder="clara@example.com" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="specialRequests">Special Requests</Label>
            <Textarea id="specialRequests" name="specialRequests" placeholder="Late check-in, high floor, airport transfer..." />
          </div>
          <Button type="submit">Confirm Reservation</Button>
        </form>
      </CardContent>
    </Card>
  );
}

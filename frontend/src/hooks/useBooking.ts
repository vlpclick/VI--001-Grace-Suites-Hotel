'use client';

import { useState } from 'react';

export function useBooking() {
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [guestsCount, setGuestsCount] = useState<number>(2);

  return {
    selectedRoomId,
    setSelectedRoomId,
    guestsCount,
    setGuestsCount,
  };
}

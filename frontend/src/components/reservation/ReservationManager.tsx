'use client';

import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import type { PublicReservation } from './types';
import { LookupStage } from './LookupStage';
import { ReservationView } from './ReservationView';

export function ReservationManager({ initialReference = '' }: { initialReference?: string }) {
  const [reservation, setReservation] = useState<PublicReservation | null>(null);
  const [creds, setCreds] = useState({ reference: '', email: '' });
  const [justCancelled, setJustCancelled] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {reservation ? (
          <motion.div
            key="view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <ReservationView
              r={reservation}
              creds={creds}
              justCancelled={justCancelled}
              onCancelled={(r) => {
                setReservation(r);
                setJustCancelled(true);
              }}
              onReset={() => {
                setReservation(null);
                setJustCancelled(false);
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="lookup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <LookupStage
              initialReference={initialReference}
              onFound={(r, c) => {
                setCreds(c);
                setReservation(r);
                window.scrollTo({ top: 0 });
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

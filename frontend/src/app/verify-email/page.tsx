'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const requested = useRef(false);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email...');

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;

    if (!token) {
      setStatus('error');
      setMessage('This verification link is invalid.');
      return;
    }

    void fetch('/api/v1/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => {
        const body = await response.json() as { message?: string };
        if (!response.ok) throw new Error(body.message || 'Verification failed.');
        setStatus('success');
        setMessage(body.message || 'Email verified successfully.');
      })
      .catch((error: unknown) => {
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Verification failed.');
      });
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-md rounded-xl border p-8 text-center">
        <h1 className="text-2xl font-semibold">Email verification</h1>
        <p className={status === 'error' ? 'mt-4 text-red-600' : 'mt-4'}>{message}</p>
        {status === 'success' && (
          <a className="mt-6 inline-block underline" href="/admin/login">Continue to login</a>
        )}
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center">Loading...</main>}>
      <VerifyEmailContent />
    </Suspense>
  );
}

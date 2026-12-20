'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!token) {
      setError('This password reset link is invalid.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const body = await response.json() as { message?: string };
      if (!response.ok) throw new Error(body.message || 'Password reset failed.');
      setMessage(body.message || 'Password updated successfully.');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Password reset failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-md rounded-xl border p-8">
        <h1 className="text-2xl font-semibold">Reset password</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="text-sm">New password</span>
            <input
              className="mt-1 w-full rounded border px-3 py-2"
              type="password"
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="text-sm">Confirm password</span>
            <input
              className="mt-1 w-full rounded border px-3 py-2"
              type="password"
              minLength={8}
              maxLength={128}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </label>
          <button className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update password'}
          </button>
        </form>
        {error && <p className="mt-4 text-red-600">{error}</p>}
        {message && <p className="mt-4">{message}</p>}
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center">Loading...</main>}>
      <ResetPasswordContent />
    </Suspense>
  );
}

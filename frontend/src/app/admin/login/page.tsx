import { LoginForm } from '@/components/admin/LoginForm';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const initialError =
    sp.error === 'unauthorized'
      ? 'This account does not have admin console access.'
      : undefined;

  return <LoginForm initialError={initialError} />;
}

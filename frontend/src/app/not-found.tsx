import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <section>
      <h1>Page Not Found</h1>
      <p>The page you requested at Grace Suites Hotel could not be found.</p>
      <Link href="/">Return Home</Link>
    </section>
  );
}

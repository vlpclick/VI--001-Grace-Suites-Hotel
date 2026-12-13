import type { ReactNode } from 'react';

export const metadata = { title: 'Console | Grace Suites', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div data-admin-console data-lenis-prevent className="fixed inset-0 z-[100] overflow-y-auto bg-[#080808] font-sans text-[#f4f0e8] [color-scheme:dark]">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_15%_12%,rgb(198_161_91/12%),transparent_38%),radial-gradient(ellipse_at_88%_76%,rgb(228_204_150/7%),transparent_36%),linear-gradient(135deg,#080808,#11100e_56%,#080808)]"
      >
        <span className="admin-ambient-orb absolute -top-40 left-[8%] size-[30rem] rounded-full bg-[#c6a15b]/10 blur-[120px]" />
        <span className="admin-ambient-orb admin-ambient-orb--slow absolute right-[4%] bottom-[-12rem] size-[34rem] rounded-full bg-[#8d6a32]/10 blur-[140px]" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

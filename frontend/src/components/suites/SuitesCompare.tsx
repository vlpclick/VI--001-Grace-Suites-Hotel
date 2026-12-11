import { SUITE_LIST, serif } from './suites-data';
import { cn } from '@/lib/utils';

const rows: { label: string; key: 'size' | 'bed' | 'sleeps' | 'view' }[] = [
  { label: 'Size', key: 'size' },
  { label: 'Bed', key: 'bed' },
  { label: 'Sleeps', key: 'sleeps' },
  { label: 'View', key: 'view' },
];

export function SuitesCompare() {
  return (
    <section className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-5xl">
        <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>At a glance</h2>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <caption className="sr-only">Comparison of Grace Suites rooms</caption>
            <thead>
              <tr className="border-b border-primary/45">
                <td className="py-4 pr-6" />
                {SUITE_LIST.map((s) => (
                  <th key={s.slug} scope="col" className={cn(serif, 'py-4 pr-6 text-xl font-normal')}>
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-b border-border">
                  <th scope="row" className="py-4 pr-6 font-normal text-muted-foreground">
                    {r.label}
                  </th>
                  {SUITE_LIST.map((s) => (
                    <td key={s.slug} className="py-4 pr-6 text-foreground">
                      {s[r.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

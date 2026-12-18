import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  serif,
  type Suite,
} from './suites-data';
import { cn } from '@/lib/utils';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function SuitesCompare({ suites }: { suites: Suite[] }) {
  const rows: { label: string; value: (suite: Suite) => string }[] = [
    { label: 'Single occupancy', value: (s) => `${inr(s.singleRate)} / night` },
    { label: 'Double occupancy', value: (s) => `${inr(s.doubleRate)} / night` },
    { label: 'Extra person', value: () => `${inr(EXTRA_PERSON_CHARGE)} / night` },
    { label: 'Size', value: (s) => s.size },
    { label: 'Bed', value: (s) => s.bed },
    { label: 'View', value: (s) => s.view },
    { label: 'Check-in / Check-out', value: () => `${CHECK_IN_DISPLAY} / ${CHECK_OUT_DISPLAY}` },
  ];

  return (
    <section className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-5xl">
        <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>
          Tariff &amp; comparison
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Taxes are charged extra. Select facilities are available on request and may incur
          additional charges.
        </p>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <caption className="sr-only">Comparison of Grace Suites rooms and tariff</caption>
            <thead>
              <tr className="border-b border-primary/45">
                <td className="py-4 pr-6" />
                {suites.map((s) => (
                  <th
                    key={s.slug}
                    scope="col"
                    className={cn(serif, 'py-4 pr-6 text-xl font-normal text-[#fffdf8]')}
                  >
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-border">
                  <th scope="row" className="py-4 pr-6 font-normal text-muted-foreground">
                    {r.label}
                  </th>
                  {suites.map((s) => (
                    <td key={s.slug} className="py-4 pr-6 text-foreground">
                      {r.value(s)}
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

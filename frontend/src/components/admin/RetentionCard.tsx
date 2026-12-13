import { COHORTS } from './dashboard-data';
import { glass, label } from './glass';
import { cn } from '@/lib/utils';

const cols = 6;

function cell(v: number) {
  if (v === 100) return { background: '#c6a15b', color: '#080808' };
  const l = Math.min(34, 16 + v * 0.45);
  return { background: `hsl(40 32% ${l}%)`, color: '#f4f0e8' };
}

export function RetentionCard() {
  return (
    <section aria-labelledby="ret-title" className={cn(glass, 'rounded-[32px] p-7 sm:p-9')}>
      <h2 id="ret-title" className="text-2xl tracking-tight">Returning guests</h2>
      <p className={cn(label, 'mt-1')}>Share of each month&rsquo;s guests who stayed again</p>

      <div className="mt-7 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-sm">
          <thead>
            <tr>
              <td />
              {Array.from({ length: cols }, (_, i) => (
                <th key={i} scope="col" className={cn(label, 'pb-1 text-center font-normal')}>M{i}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COHORTS.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="pr-3 text-left text-[13px] font-normal whitespace-nowrap text-[#aaa398]">{row.label}</th>
                {Array.from({ length: cols }, (_, i) => {
                  const v = row.values[i];
                  return v === undefined ? (
                    <td key={i} className="h-10 rounded-xl border border-dashed border-[#c6a15b]/20" />
                  ) : (
                    <td key={i} style={cell(v)} className="h-10 rounded-xl text-center text-xs tabular-nums">{v}%</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

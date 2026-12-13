import { ArrowUpRight } from 'lucide-react';
import { FUNNEL, STEPS } from './dashboard-data';
import { label } from './glass';

export function LeakCard() {
  const d = FUNNEL['All guests'];
  const drops = d.slice(1).map((n, i) => Math.round((1 - n / d[i]) * 100));
  const worst = drops.indexOf(Math.max(...drops));

  return (
    <section className="relative overflow-hidden rounded-[32px] border border-[#c6a15b]/20 bg-[linear-gradient(145deg,#171511,#100f0d_60%,#21190e)] p-7 text-[#f4f0e8] shadow-[0_24px_70px_rgb(0_0_0/40%)]">
      <div aria-hidden className="absolute -top-16 -right-10 size-52 rounded-full bg-[#c6a15b]/15 blur-3xl" />
      <div className="relative">
        <p className={`${label} !text-[#e4cc96]/75`}>
          <span aria-hidden className="mr-2 inline-block size-1.5 rounded-full bg-[#c6a15b]" />
          Biggest leak
        </p>
        <p className="mt-4 text-lg text-[#f4f0e8]/90">{STEPS[worst]} → {STEPS[worst + 1]}</p>
        <p className="mt-1 font-heading text-6xl tracking-tight tabular-nums text-[#e4cc96]">−{drops[worst]}%<span className="ml-2 font-sans text-sm text-[#aaa398]">drop-off</span></p>
        <p className="mt-5 max-w-[34ch] text-sm leading-6 text-[#aaa398]">
          Guests look at suites but do not start a request. A shorter first step could win some back. {/* TODO: real insight */}
        </p>
        <span className="absolute top-0 right-0 grid size-9 place-items-center rounded-full border border-[#c6a15b]/25 bg-[#c6a15b]/10 text-[#e4cc96]">
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </div>
    </section>
  );
}

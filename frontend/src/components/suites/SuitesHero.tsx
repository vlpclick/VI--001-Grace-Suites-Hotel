import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  serif,
  type Suite,
} from './suites-data';
import { cn } from '@/lib/utils';

export function SuitesHero({ suites }: { suites: Suite[] }) {
  return (
    <section className="mx-auto max-w-6xl px-[6vw] pt-[clamp(56px,8vw,112px)] pb-[clamp(48px,6vw,88px)]">
      <p className="text-[10px] uppercase tracking-[0.26em] text-[#e4cc96]">
        Grace Suites · Room Tariff
      </p>
      <h1
        className={cn(
          serif,
          'mt-4 max-w-[14ch] text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
        )}
      >
        Choose your suite
      </h1>
      <p className="mt-6 max-w-[52ch] text-[15px] leading-7 text-muted-foreground">
        Three room tiers designed around calm mornings, thoughtful work corners, and unhurried rest
        in Kanpur.
      </p>

      <div className="mt-7 flex flex-wrap gap-x-8 gap-y-2 border-y border-border/80 py-3.5 text-xs tracking-[0.06em] text-[#d8d2c6]">
        <span>
          Check-in <strong className="font-medium text-[#fffdf8]">{CHECK_IN_DISPLAY}</strong>
        </span>
        <span>
          Check-out <strong className="font-medium text-[#fffdf8]">{CHECK_OUT_DISPLAY}</strong>
        </span>
        <span>
          Extra person{' '}
          <strong className="font-medium text-[#e4cc96]">
            ₹{EXTRA_PERSON_CHARGE.toLocaleString('en-IN')} / night
          </strong>
        </span>
        <span className="text-muted-foreground">Taxes extra · Select facilities on request</span>
      </div>

      <nav aria-label="Jump to a suite" className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
        {suites.map((s) => (
          <a
            key={s.slug}
            href={`#${s.slug}`}
            className="text-sm text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
          >
            {s.name}
          </a>
        ))}
      </nav>
    </section>
  );
}

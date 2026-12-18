export const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
export const card =
  'rounded-[28px] border border-white/10 bg-[#14110e]/85 shadow-[0_20px_60px_rgb(0_0_0/35%)] backdrop-blur-md';
export const eyebrow = 'font-mono text-[10px] tracking-[0.14em] uppercase text-[#c6a15b]';
export const muted = 'text-[#aaa398]';
export const goldBtn =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#c6a15b] px-5 text-sm font-medium text-[#080808] transition hover:bg-[#e4cc96] focus-visible:ring-4 focus-visible:ring-[#c6a15b]/40 focus-visible:outline-none disabled:opacity-60';
export const ghostBtn =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm text-[#f4f0e8] transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none';
export const field =
  'h-11 w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 text-sm text-[#f4f0e8] placeholder:text-[#8a8378] outline-none transition focus:border-[#c6a15b] focus:ring-4 focus:ring-[#c6a15b]/20';
export const focusRing = 'focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none';
export const moduleCard = card;
export const moduleMuted = muted;
export const moduleField = field;
export const moduleButton = goldBtn;
export const moduleGhostButton = ghostBtn;

export const LEAD_CHIP: Record<string, string> = {
  new: 'border-[#c6a15b] bg-[#c6a15b] text-[#080808]',
  contacted: 'border-[#c6a15b]/60 text-[#e4cc96]',
  quoted: 'border-sky-300/40 text-sky-200',
  won: 'border-emerald-300/40 text-emerald-200',
  lost: 'border-white/15 text-[#8a8378]',
};
export const RES_CHIP: Record<string, string> = {
  requested: 'border-[#c6a15b]/60 text-[#e4cc96]',
  confirmed: 'border-[#c6a15b] bg-[#c6a15b] text-[#080808]',
  cancelled: 'border-white/15 text-[#8a8378]',
};

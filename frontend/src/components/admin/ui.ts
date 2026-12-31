export const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
export const card =
  'rounded-[22px] border border-white/[0.09] bg-[linear-gradient(155deg,rgb(30_26_21/90%),rgb(17_15_12/94%))] shadow-[0_16px_44px_rgb(0_0_0/36%),inset_0_1px_0_rgb(255_245_220/6%)] backdrop-blur-xl';
export const eyebrow = 'font-mono text-[10px] tracking-[0.18em] uppercase text-[#d8c088]';
export const muted = 'text-[#a39a8c]';
export const goldBtn =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ebd096] via-[#dec07e] to-[#cfa961] px-5 text-sm font-medium text-[#14100b] shadow-[0_8px_22px_rgb(198_161_91/24%)] transition duration-200 hover:brightness-105 hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-[#c6a15b]/40 focus-visible:outline-none disabled:opacity-60';
export const ghostBtn =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-5 text-sm text-[#f4f0e8] transition duration-200 hover:border-[#c6a15b]/45 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none';
export const field =
  'h-11 w-full rounded-xl border border-white/12 bg-black/25 px-4 text-sm text-[#f4f0e8] placeholder:text-[#8a8378] outline-none transition focus:border-[#c6a15b] focus:bg-black/35 focus:ring-4 focus:ring-[#c6a15b]/15';
export const focusRing = 'focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none';
export const moduleCard = card;
export const moduleMuted = muted;
export const moduleField = field;
export const moduleButton = goldBtn;
export const moduleGhostButton = ghostBtn;

export const LEAD_CHIP: Record<string, string> = {
  new: 'border-[#3fa876]/40 bg-[#153626] text-[#6ce0a6]',
  contacted: 'border-[#c6a15b]/45 bg-[#2d2415] text-[#e8ce95]',
  quoted: 'border-sky-400/35 bg-sky-950/60 text-sky-200',
  won: 'border-emerald-400/35 bg-emerald-950/60 text-emerald-200',
  lost: 'border-white/15 bg-white/5 text-[#9c9487]',
};
export const RES_CHIP: Record<string, string> = {
  requested: 'border-[#c6a15b]/45 bg-[#2d2415] text-[#e8ce95]',
  confirmed: 'border-[#3fa876]/40 bg-[#153626] text-[#6ce0a6]',
  cancelled: 'border-white/15 bg-white/5 text-[#9c9487]',
};

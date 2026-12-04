import { SITE } from '../data/site.js';

function HouseSofaMark({ tone }) {
  const isDark = tone === 'dark';
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        isDark
          ? 'border border-white/15 bg-white/10 text-alabaster-white'
          : 'bg-forest-green text-alabaster-white'
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 16L18 6L31 16" />
        <rect
          x="10"
          y="18"
          width="16"
          height="8"
          rx="2"
          className="fill-brushed-gold"
          fillOpacity={isDark ? '0.85' : '1'}
        />
        <path d="M8 21V27M28 21V27M10 26H26" />
      </svg>
    </span>
  );
}

export default function Brandmark({ tone = 'light' }) {
  const isDark = tone === 'dark';
  return (
    <span className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      <HouseSofaMark tone={tone} />
      <span className="flex min-w-0 flex-col">
        <span
          className={`truncate font-headline text-title-lg uppercase leading-none tracking-wider ${
            isDark ? 'text-dark-on-surface' : 'text-brand-deep'
          }`}
        >
          {SITE.wordmark}
        </span>
        <span
          className={`mt-1 truncate font-label text-[9px] font-semibold uppercase tracking-[0.12em] sm:text-[10px] sm:tracking-[0.18em] ${
            isDark ? 'text-brushed-gold' : 'text-light-secondary'
          }`}
        >
          {SITE.tagline}
        </span>
      </span>
    </span>
  );
}

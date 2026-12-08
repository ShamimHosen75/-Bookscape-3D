export const LogoMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#202020" />
    <rect x="17" y="14" width="7" height="36" rx="1.5" fill="#F0EEE8" />
    <rect x="27" y="18" width="7" height="32" rx="1.5" fill="#B68A58" />
    <rect x="37" y="15" width="7" height="35" rx="1.5" fill="#D8D0C4" transform="rotate(8 40 32)" />
    <rect x="14" y="50" width="36" height="3" rx="1.5" fill="#F0EEE8" />
  </svg>
);

export const Logo = ({ compact = false }: { compact?: boolean }) => (
  <div className="flex items-center gap-3">
    <LogoMark className="h-9 w-9 shrink-0 drop-shadow-sm" />
    <div className="leading-none">
      <div className={`flex whitespace-nowrap text-charcoal ${compact ? "flex-col gap-1" : "items-baseline gap-2"}`}>
        <span className={`font-display italic leading-none ${compact ? "text-[13px]" : "text-[16px]"}`}>Shamim&rsquo;s</span>
        <span className={`font-semibold ${compact ? "text-[11px] tracking-[0.24em]" : "text-[14px] tracking-[0.3em]"}`}>BOOKSCAPE</span>
      </div>
      {!compact ? (
        <div className="mt-1.5 font-display text-[11px] italic tracking-wide text-charcoal/55">
          Experience the World of Books.
        </div>
      ) : null}
    </div>
  </div>
);

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode; active?: boolean };

export const IconButton = ({ label, children, active = false, className = "", ...rest }: Props) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={`grid h-9 w-9 place-items-center rounded-full border transition-all duration-300 ease-[var(--ease-premium)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze ${
      active
        ? "border-charcoal bg-charcoal text-white"
        : "border-charcoal/10 bg-white/70 text-charcoal/80 hover:border-charcoal/30 hover:bg-white hover:text-charcoal"
    } ${className}`}
    {...rest}
  >
    {children}
  </button>
);

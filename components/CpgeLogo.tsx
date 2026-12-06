import type { SVGProps } from "react";

export function CpgeLogoIcon({
  className = "w-9 h-9",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Outer subtle shield/rounded frame */}
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        className="fill-brand/10 stroke-brand/30 dark:fill-brand/20 dark:stroke-brand/50"
        strokeWidth="1.5"
      />

      {/* Left Book Page */}
      <path
        d="M24 35C19.5 33 13 33 9 34.5V14.5C13 13 19.5 13 24 15V35Z"
        className="fill-surface stroke-brand dark:fill-surface-alt dark:stroke-brand-strong"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {/* Right Book Page */}
      <path
        d="M24 35C28.5 33 35 33 39 34.5V14.5C35 13 28.5 13 24 15V35Z"
        className="fill-surface stroke-brand dark:fill-surface-alt dark:stroke-brand-strong"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {/* Central Spine line */}
      <path
        d="M24 15V35"
        className="stroke-brand dark:stroke-brand-strong"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Greek Sigma (Σ) symbol subtly centered on the right page / spine */}
      <path
        d="M27.5 19H33.5L29.5 24.5L33.5 30H27.5"
        className="stroke-accent"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle lines on left page representing knowledge / text */}
      <path
        d="M13.5 19H20M13.5 23.5H19M13.5 28H18"
        className="stroke-muted/40 dark:stroke-muted/50"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CpgeLogo({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <CpgeLogoIcon className="h-9 w-9 shrink-0 text-brand transition-transform hover:scale-105 sm:h-10 sm:w-10" />
      <div className="flex flex-col">
        <span className="text-lg font-bold tracking-tight text-heading leading-tight sm:text-xl">
          CPGE MP <span className="text-accent font-semibold">Library</span>
        </span>
        {!compact && (
          <span className="hidden text-[11px] font-medium tracking-wide uppercase text-muted sm:block">
            CPGE MP Library · Maroc
          </span>
        )}
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";

/** Small gothic cathedral lancet-arch & rose-window crest emblem */
export function CathedralCrest({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 60"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 text-gold", className)}
    >
      {/* Outer pointed gothic arch */}
      <path
        d="M6 56V26C6 15 15 6 24 2C33 6 42 15 42 26V56H6Z"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {/* Inner pointed arch */}
      <path
        d="M11 56V27.5C11 19.2 17.5 12 24 8.5C30.5 12 37 19.2 37 27.5V56"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.82"
      />
      {/* Rose window quatrefoil */}
      <circle cx="24" cy="23" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M24 16.5V29.5M17.5 23H30.5M19.5 18.5L28.5 27.5M28.5 18.5L19.5 27.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.7"
      />
      <circle cx="24" cy="23" r="2" fill="currentColor" />
      {/* Twin lower lancets */}
      <path
        d="M14 56V39C14 35.5 16.8 33 19 31.8C21.2 33 24 35.5 24 39V56"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.75"
      />
      <path
        d="M24 56V39C24 35.5 26.8 33 29 31.8C31.2 33 34 35.5 34 39V56"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.75"
      />
    </svg>
  );
}

/** Ornate gothic cathedral pointed-arch & rose-window frieze crowning the wooden bookcase */
export function GothicBookcaseCrown() {
  return (
    <div className="bookcase-crown relative flex h-12 w-full items-center justify-center overflow-hidden border-b border-gold/40 px-4 sm:h-14">
      <svg
        viewBox="0 0 1200 56"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none h-full w-full text-gold/75"
      >
        <defs>
          <linearGradient id="gothicGoldCrown" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="25%" stopColor="currentColor" stopOpacity="0.78" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="75%" stopColor="currentColor" stopOpacity="0.78" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        {/* Top & bottom gilded cornice lines */}
        <line x1="0" y1="6" x2="1200" y2="6" stroke="url(#gothicGoldCrown)" strokeWidth="1.2" />
        <line x1="0" y1="50" x2="1200" y2="50" stroke="url(#gothicGoldCrown)" strokeWidth="1.4" />

        {/* Repeating pointed gothic blind-tracery arcade left of center */}
        {[40, 120, 200, 280, 360, 440].map((x) => (
          <g key={`l-${x}`} stroke="url(#gothicGoldCrown)" strokeWidth="1.3">
            <path d={`M${x} 50V26C${x} 17 ${x + 22} 11 ${x + 40} 8C${x + 58} 11 ${x + 80} 17 ${x + 80} 26V50`} />
            <path
              d={`M${x + 12} 50V29C${x + 12} 22 ${x + 28} 17 ${x + 40} 15C${x + 52} 17 ${x + 68} 22 ${x + 68} 29V50`}
              strokeOpacity="0.55"
            />
            <circle cx={x + 40} cy="25" r="4" strokeOpacity="0.75" />
          </g>
        ))}

        {/* Repeating pointed gothic blind-tracery arcade right of center */}
        {[680, 760, 840, 920, 1000, 1080].map((x) => (
          <g key={`r-${x}`} stroke="url(#gothicGoldCrown)" strokeWidth="1.3">
            <path d={`M${x} 50V26C${x} 17 ${x + 22} 11 ${x + 40} 8C${x + 58} 11 ${x + 80} 17 ${x + 80} 26V50`} />
            <path
              d={`M${x + 12} 50V29C${x + 12} 22 ${x + 28} 17 ${x + 40} 15C${x + 52} 17 ${x + 68} 22 ${x + 68} 29V50`}
              strokeOpacity="0.55"
            />
            <circle cx={x + 40} cy="25" r="4" strokeOpacity="0.75" />
          </g>
        ))}

        {/* Centerpiece cathedral rose-window medallion */}
        <g stroke="url(#gothicGoldCrown)">
          <path
            d="M532 50C544 26 568 10 600 6C632 10 656 26 668 50"
            strokeWidth="1.8"
            fill="currentColor"
            fillOpacity="0.08"
          />
          <circle cx="600" cy="29" r="16" strokeWidth="1.7" />
          <circle cx="600" cy="29" r="10.5" strokeWidth="1.1" strokeOpacity="0.75" />
          <path
            d="M600 13V45M584 29H616M588.7 17.7L611.3 40.3M611.3 17.7L588.7 40.3"
            strokeWidth="1.2"
          />
          <circle cx="600" cy="29" r="3" fill="currentColor" />
          {/* Flanking trefoil finials */}
          <path d="M558 34L566 28L574 34L566 40Z" strokeWidth="1.2" />
          <path d="M626 34L634 28L642 34L634 40Z" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
}

/** Subtle gothic pointed-arch spandrels along the top corners of each recessed shelf bay */
export function GothicBaySpandrels() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-between overflow-hidden"
    >
      <svg viewBox="0 0 90 42" fill="none" className="h-9 w-20 text-gold/38 sm:h-10 sm:w-24">
        <path
          d="M0 0H90C58 2 24 14 0 42V0Z"
          fill="oklch(0.16 0.04 40 / 68%)"
        />
        <path
          d="M0 40C22 14 54 3 88 1"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle cx="16" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="31" cy="7" r="2.2" stroke="currentColor" strokeWidth="1" />
      </svg>
      <svg
        viewBox="0 0 90 42"
        fill="none"
        className="h-9 w-20 -scale-x-100 text-gold/38 sm:h-10 sm:w-24"
      >
        <path
          d="M0 0H90C58 2 24 14 0 42V0Z"
          fill="oklch(0.16 0.04 40 / 68%)"
        />
        <path
          d="M0 40C22 14 54 3 88 1"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle cx="16" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="31" cy="7" r="2.2" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
}

/** Ornate gilded gothic filigree divider rule for modals and section headers */
export function GothicFiligreeDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none flex items-center justify-center gap-3 text-gold/80", className)}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/55 to-gold/80" />
      <svg viewBox="0 0 64 18" fill="none" className="h-4 w-16 shrink-0">
        <path
          d="M2 9H22L32 2L42 9H62M22 9L32 16L42 9"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <circle cx="32" cy="9" r="3" fill="currentColor" />
        <circle cx="16" cy="9" r="1.5" fill="currentColor" />
        <circle cx="48" cy="9" r="1.5" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/55 to-gold/80" />
    </div>
  );
}

/** Subtle gothic lancet arch crown strip placed at the top of the book pop-out */
export function GothicModalArchHeader({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none -mt-1 mb-1 flex items-center justify-center pr-12 text-gold/75", className)}
    >
      <svg viewBox="0 0 360 22" fill="none" className="h-5 w-full max-w-[320px]">
        <line x1="0" y1="12" x2="128" y2="12" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
        <line x1="232" y1="12" x2="360" y2="12" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
        <path
          d="M128 19C144 9 162 3 180 1.5C198 3 216 9 232 19"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle cx="180" cy="12" r="5.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="180" cy="12" r="2" fill="currentColor" />
        <path d="M153 12L160 8.5L167 12L160 15.5Z" stroke="currentColor" strokeWidth="1" strokeOpacity="0.8" />
        <path d="M193 12L200 8.5L207 12L200 15.5Z" stroke="currentColor" strokeWidth="1" strokeOpacity="0.8" />
      </svg>
    </div>
  );
}
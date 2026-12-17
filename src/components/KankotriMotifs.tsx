import React from 'react';

export function ShubhLagnaBadge({ lang }: { lang: 'gu' | 'en' }) {
  return (
    <span className="inline-flex items-center justify-center relative px-3 py-1 mx-2 align-middle">
      <svg viewBox="0 0 128 46" className="w-24 sm:w-28 h-9" aria-hidden="true">
        <path
          d="M12 23 C18 10, 34 8, 64 8 C94 8, 110 10, 116 23 C110 36, 94 38, 64 38 C34 38, 18 36, 12 23 Z"
          fill="#B0243C"
          fillOpacity="0.1"
          stroke="#B0243C"
          strokeWidth="1.5"
        />
        <path
          d="M3 23 L14 17 L14 29 Z M125 23 L114 17 L114 29 Z"
          fill="#B08A3E"
          fillOpacity="0.7"
        />
        <ellipse cx="64" cy="23" rx="44" ry="11.5" stroke="#B08A3E" strokeWidth="1" fill="none" />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center text-[11px] font-bold text-[#7B1E2B] tracking-wide ${
          lang === 'gu'
            ? 'font-gu-body'
            : 'font-en-display uppercase text-[10px] tracking-[0.16em]'
        }`}
      >
        {lang === 'gu' ? 'ના શુભ લગ્ન' : 'Weds'}
      </span>
    </span>
  );
}

export function NimantrakBanner({ label }: { label: string }) {
  return (
    <div className="inline-flex items-center justify-center relative px-5 py-1.5">
      <svg
        viewBox="0 0 180 38"
        className="w-40 h-9"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon
          points="14,2 166,2 178,19 166,36 14,36 2,19"
          fill="#FBF5E8"
          stroke="#B0243C"
          strokeWidth="1.6"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#7B1E2B]">
        {label}
      </span>
    </div>
  );
}

export function ScallopedToFringe() {
  return (
    <svg
      viewBox="0 0 420 22"
      className="w-full h-4 -mt-px pointer-events-none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 21 }).map((_, idx) => {
        const x = idx * 20;
        return (
          <g key={idx}>
            <path
              d={`M${x} 0 Q${x + 10} 14 ${x + 20} 0`}
              fill="none"
              stroke="#B0243C"
              strokeWidth="1.5"
            />
            <circle cx={x + 10} cy="15" r="2.2" fill="#B0243C" />
          </g>
        );
      })}
    </svg>
  );
}

export function CurlyFunctionBracket({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative px-4 py-3 text-center">
      {/* Left ornamental scroll bracket matching printed Kankotri */}
      <svg
        viewBox="0 0 24 90"
        className="w-4 h-full absolute left-0 top-0 pointer-events-none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M20 4 C10 4, 8 10, 12 18 L12 72 C12 82, 4 86, 16 86"
          fill="none"
          stroke="#B0243C"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="18" cy="6" r="2.5" fill="none" stroke="#B0243C" strokeWidth="1.3" />
        <circle cx="6" cy="83" r="2.5" fill="none" stroke="#B0243C" strokeWidth="1.3" />
      </svg>

      {/* Right ornamental scroll bracket */}
      <svg
        viewBox="0 0 24 90"
        className="w-4 h-full absolute right-0 top-0 pointer-events-none -scale-x-100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M20 4 C10 4, 8 10, 12 18 L12 72 C12 82, 4 86, 16 86"
          fill="none"
          stroke="#B0243C"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="18" cy="6" r="2.5" fill="none" stroke="#B0243C" strokeWidth="1.3" />
        <circle cx="6" cy="83" r="2.5" fill="none" stroke="#B0243C" strokeWidth="1.3" />
      </svg>

      {children}
    </div>
  );
}

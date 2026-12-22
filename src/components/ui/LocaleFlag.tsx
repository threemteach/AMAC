import type { Locale } from "@/types/locale";

function FlagFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 18 12"
      width={18}
      height={12}
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0, borderRadius: 2, display: "inline-block", verticalAlign: "middle", boxShadow: "0 0 0 1px rgb(0 0 0 / 12%)" }}
    >
      {children}
    </svg>
  );
}

export function LocaleFlag({ locale, className }: { locale: Locale; className?: string }) {
  switch (locale) {
    case "en":
      return (
        <FlagFrame className={className}>
          <rect width="18" height="12" fill="#012169" />
          <path d="M0 0L18 12M18 0L0 12" stroke="#fff" strokeWidth="2.4" />
          <path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" strokeWidth="1.2" />
          <path d="M9 0V12M0 6H18" stroke="#fff" strokeWidth="4" />
          <path d="M9 0V12M0 6H18" stroke="#C8102E" strokeWidth="2.2" />
        </FlagFrame>
      );
    case "ar":
      return (
        <img
          src="/images/flag-eg.svg"
          alt=""
          width={18}
          height={12}
          aria-hidden="true"
          className={className}
          style={{ flexShrink: 0, width: 18, height: 12, objectFit: "cover", borderRadius: 2, display: "inline-block", verticalAlign: "middle", boxShadow: "0 0 0 1px rgb(0 0 0 / 12%)" }}
        />
      );
    case "fr":
      return (
        <FlagFrame className={className}>
          <rect width="6" height="12" x="0" fill="#002395" />
          <rect width="6" height="12" x="6" fill="#fff" />
          <rect width="6" height="12" x="12" fill="#ED2939" />
        </FlagFrame>
      );
    case "de":
      return (
        <FlagFrame className={className}>
          <rect width="18" height="4" y="0" fill="#000" />
          <rect width="18" height="4" y="4" fill="#DD0000" />
          <rect width="18" height="4" y="8" fill="#FFCE00" />
        </FlagFrame>
      );
    case "it":
      return (
        <FlagFrame className={className}>
          <rect width="6" height="12" x="0" fill="#009246" />
          <rect width="6" height="12" x="6" fill="#fff" />
          <rect width="6" height="12" x="12" fill="#CE2B37" />
        </FlagFrame>
      );
    case "ru":
      return (
        <FlagFrame className={className}>
          <rect width="18" height="4" y="0" fill="#fff" />
          <rect width="18" height="4" y="4" fill="#0039A6" />
          <rect width="18" height="4" y="8" fill="#D52B1E" />
        </FlagFrame>
      );
    case "zh":
      return (
        <FlagFrame className={className}>
          <rect width="18" height="12" fill="#DE2910" />
          <polygon points="3.6,1.8 4.1,3.3 5.7,3.3 4.4,4.2 4.9,5.7 3.6,4.8 2.3,5.7 2.8,4.2 1.5,3.3 3.1,3.3" fill="#FFDE00" />
          <circle cx="6.8" cy="1.9" r="0.55" fill="#FFDE00" />
          <circle cx="7.8" cy="3.1" r="0.55" fill="#FFDE00" />
          <circle cx="7.8" cy="4.7" r="0.55" fill="#FFDE00" />
          <circle cx="6.8" cy="5.9" r="0.55" fill="#FFDE00" />
        </FlagFrame>
      );
  }
}

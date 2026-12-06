import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {children}
    </svg>
  );
}

export function OverviewIcon() {
  return (
    <Icon>
      <rect x="3" y="3" width="6" height="6" rx="1.5" />
      <rect x="11" y="3" width="6" height="6" rx="1.5" />
      <rect x="3" y="11" width="6" height="6" rx="1.5" />
      <rect x="11" y="11" width="6" height="6" rx="1.5" />
    </Icon>
  );
}

export function ProductsIcon() {
  return (
    <Icon>
      <path d="M10 2.5 16.5 6v8L10 17.5 3.5 14V6L10 2.5Z" />
      <path d="M3.5 6 10 9.5 16.5 6M10 9.5v8" />
    </Icon>
  );
}

export function QuotesIcon() {
  return (
    <Icon>
      <path d="M3 5.5A2 2 0 0 1 5 3.5h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8l-4 3v-3H5a2 2 0 0 1-2-2v-7Z" />
      <path d="M7 8h6M7 11h4" />
    </Icon>
  );
}

export function ArticlesIcon() {
  return (
    <Icon>
      <path d="M5 3.5h7.5L16 7v9.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 16.5V5A1.5 1.5 0 0 1 5.5 3.5Z" />
      <path d="M12 3.5V7h3.5M7 10.5h6M7 13.5h4.5" />
    </Icon>
  );
}

export function CertificatesIcon() {
  return (
    <Icon>
      <circle cx="10" cy="8.5" r="4.5" />
      <path d="M7.5 12.5 6.5 17.5 10 15.5l3.5 2-1-5" />
      <path d="m8.3 8.5 1.2 1.2 2.3-2.4" />
    </Icon>
  );
}

export function SignOutIcon() {
  return (
    <Icon>
      <path d="M8 3.5H5A1.5 1.5 0 0 0 3.5 5v10A1.5 1.5 0 0 0 5 16.5h3" />
      <path d="M12.5 13.5 16 10l-3.5-3.5M16 10H7.5" />
    </Icon>
  );
}

export function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.2 13.2 3.3 3.3" />
    </svg>
  );
}

export function EyeIcon({ open }: { open: boolean }) {
  return (
    <Icon>
      <path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5Z" />
      {open ? (
        <circle cx="10" cy="10" r="2.25" />
      ) : (
        <path d="M3.5 3.5 16.5 16.5" />
      )}
    </Icon>
  );
}

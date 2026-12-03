export function ArrowIcon({
  direction = "up-right",
  rtl = false,
}: {
  direction?: "up-right" | "right";
  rtl?: boolean;
}) {
  return (
    <svg
      width="0.95em"
      height="0.95em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{
        display: "inline-block",
        verticalAlign: "-0.12em",
        flexShrink: 0,
        transform: rtl ? "scaleX(-1)" : undefined,
      }}
    >
      {direction === "up-right" ? (
        <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
      ) : (
        <path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" />
      )}
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "-0.12em", flexShrink: 0 }}
    >
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  );
}

export function GlobeIcon() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "-0.12em", flexShrink: 0 }}
    >
      <circle cx="8" cy="8" r="6" />
      <path d="M2 8h12M8 2a9.5 9.5 0 0 1 0 12M8 2a9.5 9.5 0 0 0 0 12" />
    </svg>
  );
}

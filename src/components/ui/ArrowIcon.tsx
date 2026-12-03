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

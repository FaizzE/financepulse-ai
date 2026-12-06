export default function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ flexShrink: 0 }}
    >
      <circle cx="20" cy="20" r="20" fill="#205c45" />
      <path d="M12 10h17l-3.5 4H16v4h9l-3.5 4H16v8h-4V10Z" fill="white" />
    </svg>
  );
}

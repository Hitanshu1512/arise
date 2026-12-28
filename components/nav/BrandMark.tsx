// The ring-and-arrow mark from the landing page header and app icon.
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 28 28">
      <circle cx="14" cy="14" r="11" fill="none" stroke="#1A2038" strokeWidth="3" />
      <path d="M14 3 A11 11 0 1 1 3.5 17" fill="none" stroke="#E8B04B" strokeWidth="3" strokeLinecap="round" />
      <path d="M9.5 16 L14 11.5 L18.5 16" fill="none" stroke="#7C5CFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

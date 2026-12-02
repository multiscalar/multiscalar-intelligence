// The mark: two nested corners closing on one orange square, on a grid of
// equal bars and gaps. The corners take the text's colour, so it reads ink
// on paper and paper on ink; the square is always the accent.

export default function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 396 396" aria-hidden focusable="false">
      <path fill="currentColor" d="M0 0H396V66H66V396H0ZM130 130H366V196H196V366H130Z" />
      <rect x="260" y="260" width="66" height="66" fill="#ff5b1a" />
    </svg>
  );
}

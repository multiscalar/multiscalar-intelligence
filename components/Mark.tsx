// The mark: two nested corners drawn as lines, closing on one orange square.
// The corners take the text's colour, so it reads ink on paper and paper on
// ink; the square is always the accent. Source: logo.svg in the brand Drive.

export default function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 56.41 56.41" aria-hidden focusable="false">
      <g fill="none" stroke="currentColor" strokeMiterlimit="6.41" strokeWidth="4.46">
        <path d="M2.23 56.41V2.23h54.18" />
        <path d="M17.68 50.94V17.68h33.26" />
      </g>
      <rect x="34.31" y="32.3" width="9.55" height="9.55" fill="#ff5b1a" />
    </svg>
  );
}

/*
  The wordmark: "mylynkr" drawn as one rounded line, built from the same round
  arches as the logo. Units: baseline 15, x-height 5, ascender 0, descender 20.
*/
const LETTERS = [
  "M0 5V15M0 8.5a3.5 3.5 0 0 1 7 0V15M7 8.5a3.5 3.5 0 0 1 7 0V15", // m
  "M19.2 5V10.5a3.5 3.5 0 0 0 7 0M26.2 5V16.5a3.5 3.5 0 0 1 -3.5 3.5H21.4", // y
  "M31.4 0V15", // l
  "M36.6 5V10.5a3.5 3.5 0 0 0 7 0M43.6 5V16.5a3.5 3.5 0 0 1 -3.5 3.5H38.8", // y
  "M48.8 5V15M48.8 8.5a3.5 3.5 0 0 1 7 0V15", // n
  "M61 0V15M66.6 5L61 10.6M63.3 8.4L67 15", // k
  "M71.4 5V15M71.4 9a4 4 0 0 1 4 -4H76.6", // r
];

export default function Wordmark({ className = "" }) {
  return (
    <svg className={`wordmark ${className}`} viewBox="-1.6 -1.6 79.8 23.2" aria-hidden="true" focusable="false">
      <path d={LETTERS.join("")} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

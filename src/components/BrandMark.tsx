interface BrandMarkProps {
  /** Tailwind classes control the rendered size. */
  className?: string;
}

/**
 * The Civic Pulse mark: a location pin whose heartbeat is the city's pulse.
 * Rendered with currentColor so it inherits the surrounding ink.
 */
const BrandMark = ({ className = 'h-5 w-5' }: BrandMarkProps) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true" focusable="false">
    <path
      d="M20 4.6c-6.9 0-12.4 5.4-12.4 12.1 0 8.4 10.1 16.8 11.6 18a1.25 1.25 0 0 0 1.6 0c1.5-1.2 11.6-9.6 11.6-18C32.4 10 26.9 4.6 20 4.6Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M13.2 17.4h4.1l1.7-4 2.7 8 1.8-4h3.3"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default BrandMark;

export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Sphinix"
    >
      <rect width="32" height="32" rx="8" fill="#1d4ed8" />
      <path
        d="M9 21.5c0 0 2.5 1.5 5.5 0s5.5-3 7-1"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.9" />
      <rect x="17" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.5" />
      <rect x="9" y="17" width="6" height="3" rx="1.5" fill="white" fillOpacity="0.4" />
    </svg>
  );
}

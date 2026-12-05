export function CompassRose({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle
        cx="60"
        cy="60"
        r="48"
        stroke="rgba(243, 201, 123, 0.28)"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <circle
        cx="60"
        cy="60"
        r="34"
        stroke="rgba(244, 184, 206, 0.22)"
        strokeWidth="0.9"
      />
      {/* Main N-S-E-W compass star */}
      <path
        d="M60 10 L66 54 L110 60 L66 66 L60 110 L54 66 L10 60 L54 54 Z"
        stroke="rgba(243, 201, 123, 0.55)"
        strokeWidth="1.1"
        fill="rgba(243, 201, 123, 0.08)"
      />
      {/* Diagonal minor points */}
      <path
        d="M60 60 L82 38 M60 60 L82 82 M60 60 L38 82 M60 60 L38 38"
        stroke="rgba(244, 184, 206, 0.36)"
        strokeWidth="1"
      />
      <circle cx="60" cy="60" r="3.5" fill="#f3c97b" fillOpacity="0.85" />
      <text
        x="60"
        y="8"
        textAnchor="middle"
        fill="rgba(243, 201, 123, 0.72)"
        fontSize="8"
        letterSpacing="1.5"
      >
        N
      </text>
      <text
        x="60"
        y="119"
        textAnchor="middle"
        fill="rgba(243, 201, 123, 0.5)"
        fontSize="8"
      >
        S
      </text>
      <text
        x="116"
        y="63"
        textAnchor="middle"
        fill="rgba(243, 201, 123, 0.5)"
        fontSize="8"
      >
        E
      </text>
      <text
        x="4"
        y="63"
        textAnchor="middle"
        fill="rgba(243, 201, 123, 0.5)"
        fontSize="8"
      >
        O
      </text>
    </svg>
  );
}

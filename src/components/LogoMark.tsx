import React from 'react';

interface LogoMarkProps {
  className?: string;
}

export const LogoMark: React.FC<LogoMarkProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer hexagonal aromatic ring */}
      <polygon
        points="20,4 33.86,12 33.86,28 20,36 6.14,28 6.14,12"
        stroke="url(#ms_grad)"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="rgba(6, 182, 212, 0.08)"
      />
      {/* Internal neural graph links */}
      <line x1="20" y1="4" x2="20" y2="20" stroke="#38BDF8" strokeWidth="1.5" strokeOpacity="0.6" />
      <line x1="33.86" y1="28" x2="20" y2="20" stroke="#818CF8" strokeWidth="1.5" strokeOpacity="0.6" />
      <line x1="6.14" y1="28" x2="20" y2="20" stroke="#34D399" strokeWidth="1.5" strokeOpacity="0.6" />
      {/* Vertex atom nodes */}
      <circle cx="20" cy="4" r="2.5" fill="#22D3EE" />
      <circle cx="33.86" cy="12" r="2.2" fill="#818CF8" />
      <circle cx="33.86" cy="28" r="2.5" fill="#A78BFA" />
      <circle cx="20" cy="36" r="2.2" fill="#38BDF8" />
      <circle cx="6.14" cy="28" r="2.5" fill="#34D399" />
      <circle cx="6.14" cy="12" r="2.2" fill="#22D3EE" />
      {/* Central AI core node */}
      <circle cx="20" cy="20" r="4.2" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
      <circle cx="20" cy="20" r="1.6" fill="#34D399" />
      <defs>
        <linearGradient id="ms_grad" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset="0.5" stopColor="#818CF8" />
          <stop offset="1" stopColor="#34D399" />
        </linearGradient>
      </defs>
    </svg>
  );
};

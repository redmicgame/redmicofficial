import React from 'react';

const VmaAwardIcon: React.FC<{ className?: string; title?: string }> = ({ className = 'w-6 h-6', title }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    {title && <title>{title}</title>}
    {/* Futuristic cosmic orb & prism video trophy for the VMAs */}
    <path
      d="M12 2.5C8.96 2.5 6.5 4.96 6.5 8C6.5 11.04 8.96 13.5 12 13.5C15.04 13.5 17.5 11.04 17.5 8C17.5 4.96 15.04 2.5 12 2.5Z"
      fill="url(#vmaSilver)"
      stroke="#E4E4E7"
      strokeWidth="1.4"
    />
    <defs>
      <linearGradient id="vmaSilver" x1="6.5" y1="2.5" x2="17.5" y2="13.5" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F4F4F5" />
        <stop offset="100%" stopColor="#71717A" />
      </linearGradient>
    </defs>
    {/* Reflective visor + orbital ring */}
    <rect x="8.5" y="6.2" width="7" height="3.2" rx="1.6" fill="#18181B" />
    <path d="M9.5 7.3H14.5" stroke="#A1A1AA" strokeWidth="0.9" strokeLinecap="round" />
    <path d="M17.8 5.2L21 3.5V9.5L17.8 7.8" stroke="#E4E4E7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Pedestal */}
    <path d="M9.5 13.8L8.2 19.5H15.8L14.5 13.8" stroke="#D4D4D8" strokeWidth="1.6" strokeLinejoin="round" />
    <rect x="6.5" y="19.5" width="11" height="2.5" rx="1" fill="#D4D4D8" />
  </svg>
);

export default VmaAwardIcon;

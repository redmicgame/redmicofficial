import React from 'react';

const WikipediaIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none">
    {/* Stylized Wikipedya encyclopedia orb & W monogram */}
    <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" />
    <ellipse cx="12" cy="12" rx="4.5" ry="9.5" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.45" />
    <line x1="2.8" y1="12" x2="21.2" y2="12" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.35" />
    <path
      d="M6.4 8.2H8.4L9.9 14.1L11.4 8.6H12.7L14.2 14.1L15.7 8.2H17.6L15.1 16.4H13.4L12.05 11.4L10.7 16.4H8.95L6.4 8.2Z"
      fill="currentColor"
    />
  </svg>
);

export default WikipediaIcon;

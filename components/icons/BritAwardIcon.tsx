import React from 'react';

interface BritAwardIconProps {
  className?: string;
  title?: string;
}

export const BritAwardIcon: React.FC<BritAwardIconProps> = ({ className = "w-6 h-6", title }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {title && <title>{title}</title>}
      {/* Stylized sculpted trophy crest & winged crown emblem for The BRIT Awards */}
      <path
        d="M5 6.5L8.5 9L12 3.5L15.5 9L19 6.5L17.2 13H6.8L5 6.5Z"
        fill="currentColor"
        fillOpacity="0.92"
      />
      <circle cx="12" cy="2.3" r="1.1" fill="currentColor" />
      <path
        d="M8.5 14.5H15.5L14.2 18.2H9.8L8.5 14.5Z"
        fill="currentColor"
        fillOpacity="0.75"
      />
      <rect x="7" y="19.5" width="10" height="2.2" rx="1" fill="currentColor" />
      <path
        d="M9.5 9.2L12 6.8L14.5 9.2L12 11.4L9.5 9.2Z"
        fill="#09090B"
        fillOpacity="0.45"
      />
    </svg>
  );
};

export default BritAwardIcon;

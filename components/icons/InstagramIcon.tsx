import React from 'react';

interface InstagramIconProps {
  className?: string;
}

const InstagramIcon: React.FC<InstagramIconProps> = ({ className = 'w-5 h-5' }) => {
  const gradId = React.useId();
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="45%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="6" fill={`url(#${gradId})`} />
      <rect x="5.5" y="5.5" width="13" height="13" rx="3.75" stroke="#FFFFFF" strokeWidth="1.75" />
      <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.75" />
      <circle cx="16.1" cy="7.9" r="1" fill="#FFFFFF" />
    </svg>
  );
};

export default InstagramIcon;

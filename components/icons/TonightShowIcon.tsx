import React from 'react';

const TonightShowIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="32" cy="32" r="30" fill="#09090B" stroke="#3B82F6" strokeWidth="3" />
    {/* Late night crescent moon */}
    <path
      d="M40.5 16.5C34.2 17.6 29.5 23.1 29.5 29.7C29.5 37.1 35.5 43.1 42.9 43.1C45.3 43.1 47.6 42.4 49.5 41.3C46.9 46.2 41.7 49.5 35.8 49.5C27.2 49.5 20.2 42.5 20.2 33.9C20.2 25.3 27.2 18.3 35.8 18.3C37.4 18.3 39 18.6 40.5 19.1V16.5Z"
      fill="#FACC15"
    />
    {/* Studio mic / spotlight */}
    <rect x="26" y="27" width="6" height="11" rx="3" fill="#FFFFFF" />
    <path d="M24 34C24 36.8 26.2 39 29 39C31.8 39 34 36.8 34 34" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="29" y1="39" x2="29" y2="44" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="44" cy="22" r="2.2" fill="#FFFFFF" />
  </svg>
);

export default TonightShowIcon;

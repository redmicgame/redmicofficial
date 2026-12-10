import React from 'react';

const GeniusIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none">
    {/* Stylized Jeenius lyric spark & quote crest */}
    <rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" fillOpacity="0.16" />
    <path
      d="M14.5 5.5V14.2C14.5 16.57 12.71 18.4 10.25 18.4C8.42 18.4 7 17.35 6.5 15.85L8.65 14.95C8.92 15.65 9.48 16.1 10.22 16.1C11.35 16.1 12.1 15.32 12.1 14.08V7.7H9.1V5.5H14.5Z"
      fill="currentColor"
    />
    <path
      d="M17.4 5.2L18 6.8L19.6 7.4L18 8L17.4 9.6L16.8 8L15.2 7.4L16.8 6.8L17.4 5.2Z"
      fill="currentColor"
    />
  </svg>
);

export default GeniusIcon;
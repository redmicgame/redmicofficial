import React from 'react';

const DadaAwardIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M12 2.5L14.8 8.2L21 9.1L16.5 13.5L17.6 19.7L12 16.8L6.4 19.7L7.5 13.5L3 9.1L9.2 8.2L12 2.5Z"
      fill="url(#dadaStarGrad)"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 21.5H15.5M10 18.5H14"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <defs>
      <linearGradient id="dadaStarGrad" x1="3" y1="2.5" x2="21" y2="20" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE047" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#D946EF" />
      </linearGradient>
    </defs>
  </svg>
);

export default DadaAwardIcon;

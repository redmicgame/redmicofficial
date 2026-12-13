import React from 'react';

const KiwiIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <circle cx="16" cy="16" r="13" fill="#00CD3C" />
    <circle cx="16" cy="16" r="9.5" fill="#86EFAC" />
    <circle cx="16" cy="16" r="4.2" fill="#ECFDF5" />
    <circle cx="16" cy="9.5" r="1.1" fill="#14532D" />
    <circle cx="20.6" cy="11.4" r="1.1" fill="#14532D" />
    <circle cx="22.5" cy="16" r="1.1" fill="#14532D" />
    <circle cx="20.6" cy="20.6" r="1.1" fill="#14532D" />
    <circle cx="16" cy="22.5" r="1.1" fill="#14532D" />
    <circle cx="11.4" cy="20.6" r="1.1" fill="#14532D" />
    <circle cx="9.5" cy="16" r="1.1" fill="#14532D" />
    <circle cx="11.4" cy="11.4" r="1.1" fill="#14532D" />
  </svg>
);

export default KiwiIcon;

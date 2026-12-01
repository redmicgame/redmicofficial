import React from 'react';

const XIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="currentColor" viewBox="0 0 16 16">
        <path d="M1.2.75h2.65L8 7.3 12.15.75h2.65L9.15 9.25v6h-2.3v-6L1.2.75Zm2.05.95 4.3 6.8h.9l4.3-6.8h-1.15L8.2 7.25 4.8 1.7H3.25Z" />
    </svg>
);

export default XIcon;

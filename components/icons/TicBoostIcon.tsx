import React from 'react';

const TicBoostIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
    >
        <path
            d="M17.5 4L8 18h7l-1 10 10-14h-7l.5-10z"
            fill="currentColor"
        />
    </svg>
);

export default TicBoostIcon;

import React from 'react';

const SpotifyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Greenify">
        <circle cx="12" cy="12" r="10.5" fill="#1DB954" />
        <path
            d="M5.6 9.5C7.4 7.2 9.5 7.2 12 9.3C14.5 11.4 16.6 11.4 18.4 9.1"
            stroke="#0A0A0A"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M6.2 14.7C8 12.6 10 12.6 12.1 14.5C14.2 16.4 16.1 16.4 17.8 14.3"
            stroke="#0A0A0A"
            strokeWidth="1.95"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default SpotifyIcon;
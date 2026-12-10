import React from 'react';

const SpotifyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg" aria-label="Greenify">
        <circle cx="12" cy="12" r="10" fill="#1DB954" />
    </svg>
);

export default SpotifyIcon;
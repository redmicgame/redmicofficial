import React from 'react';
import { getArtistColorAvatar } from '../constants';

interface SpotifyPlaylistCoverProps {
    name: string;
    imageUrl?: string;
    artistName?: string;
    className?: string;
    size?: 'small' | 'large' | 'mini';
    playlistId?: string;
}

/**
 * Greenify brand mark: a solid circle containing two organic squiggly lines.
 */
export const GreenifyLogo: React.FC<{
    className?: string;
    circleColor?: string;
    waveColor?: string;
}> = ({ className = 'w-4 h-4', circleColor = '#1DB954', waveColor = '#0A0A0A' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Greenify">
        <circle cx="12" cy="12" r="10.5" fill={circleColor} />
        <path
            d="M5.6 9.5C7.4 7.2 9.5 7.2 12 9.3C14.5 11.4 16.6 11.4 18.4 9.1"
            stroke={waveColor}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M6.2 14.7C8 12.6 10 12.6 12.1 14.5C14.2 16.4 16.1 16.4 17.8 14.3"
            stroke={waveColor}
            strokeWidth="1.95"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const OutlinedTitle: React.FC<{
    children: React.ReactNode;
    fill: string;
    stroke: string;
    strokeWidth: string;
    className?: string;
    style?: React.CSSProperties;
}> = ({ children, fill, stroke, strokeWidth, className = '', style }) => (
    <span
        className={className}
        style={{
            color: fill,
            WebkitTextStroke: `${strokeWidth} ${stroke}`,
            paintOrder: 'stroke fill',
            ...style,
        }}
    >
        {children}
    </span>
);

export const SpotifyPlaylistCover: React.FC<SpotifyPlaylistCoverProps> = ({
    name,
    imageUrl,
    artistName,
    className = '',
    size = 'small',
    playlistId,
}) => {
    const isLarge = size === 'large';
    const isMini = size === 'mini';
    const lowerName = (name || '').trim().toLowerCase();
    const id = (playlistId || '').trim().toLowerCase();
    const displayImage = imageUrl || getArtistColorAvatar(artistName || name || 'Playlist');

    const cornerMark = (circleColor = '#ffffff', waveColor = '#0a0a0a', posClass = 'top-2 left-2') => {
        if (isLarge || isMini) return null;
        return (
            <div className={`absolute ${posClass} z-30 drop-shadow-sm`}>
                <GreenifyLogo className="w-4 h-4" circleColor={circleColor} waveColor={waveColor} />
            </div>
        );
    };

    const miniFrame = (bgClass: string, children?: React.ReactNode) => (
        <div className={`relative w-full h-full overflow-hidden ${bgClass} ${className}`}>
            {children}
        </div>
    );

    // 1. Today's Top Hits — Square pre-click matches IMG_3331 (B&W + ice-blue geometric TTH overlay); Hero matches IMG_3327/IMG_3328
    if (lowerName === "today's top hits" || lowerName === "today’s top hits" || id === 'tth') {
        if (isMini) {
            return miniFrame(
                'bg-zinc-950',
                <>
                    <img src={displayImage} alt="Today's Top Hits" className="w-full h-full object-cover object-top grayscale contrast-115 opacity-95" />
                    <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[#c5dcfb]/95 flex items-center justify-center">
                        <span className="text-[7px] font-black italic tracking-tighter text-zinc-950 leading-none">TTH</span>
                    </div>
                </>
            );
        }

        if (isLarge) {
            return (
                <div className={`relative w-full h-full bg-zinc-950 overflow-hidden group ${className}`}>
                    <img
                        src={displayImage}
                        alt="Today's Top Hits"
                        className="w-full h-full object-cover object-top grayscale contrast-110 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="relative z-10 h-full w-full flex flex-col justify-end px-4 pb-4">
                        <h2 className="font-black text-white tracking-[-0.035em] leading-[0.95] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] text-[38px] sm:text-[52px]">
                            Today’s Top Hits
                        </h2>
                    </div>
                </div>
            );
        }

        // Exact IMG_3331 square cover overlay
        return (
            <div className={`relative w-full h-full bg-[#111] overflow-hidden group ${className}`}>
                <img
                    src={displayImage}
                    alt="Today's Top Hits"
                    className="w-full h-full object-cover object-top grayscale contrast-115 transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 pointer-events-none" />
                {cornerMark('#c5dcfb', '#1b2738', 'top-2 left-2')}

                {/* Bottom ice-blue TTH geometric cutout graphic overlay */}
                <div className="absolute inset-x-0 bottom-0 h-[31%] z-20 pointer-events-none">
                    <svg
                        viewBox="0 0 300 92"
                        className="absolute inset-0 w-full h-full"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        {/* Top horizontal ice-blue bar */}
                        <rect x="0" y="0" width="300" height="10" fill="#c5dcfb" />
                        {/* Left angled T */}
                        <polygon points="10,10 56,10 38,82 0,82" fill="#c5dcfb" />
                        <polygon points="10,10 17,10 0,72 0,10" fill="#000000" fillOpacity="0.4" />
                        {/* Middle angled T */}
                        <polygon points="64,10 110,10 92,82 46,82" fill="#c5dcfb" />
                        {/* Slanted H */}
                        <polygon points="118,10 144,10 137,38 152,38 159,10 185,10 167,82 141,82 148,54 133,54 126,82 100,82" fill="#c5dcfb" />
                        {/* Dark backing behind right label */}
                        <polygon points="184,10 300,10 300,82 167,82" fill="#09090b" fillOpacity="0.78" />
                        {/* Bottom horizontal frame bar */}
                        <rect x="0" y="82" width="300" height="10" fill="#c5dcfb" />
                        {/* Crisp cutout gaps giving the iconic stencil look */}
                        <line x1="59" y1="10" x2="41" y2="82" stroke="#09090b" strokeWidth="6" />
                        <line x1="113" y1="10" x2="95" y2="82" stroke="#09090b" strokeWidth="6" />
                    </svg>
                    <div className="relative z-10 h-full flex items-center justify-end pr-2.5 pt-1.5 pb-1.5">
                        <div className="text-right font-black italic uppercase leading-[0.88] text-[#c5dcfb] tracking-[-0.03em] text-[10.5px]">
                            <div>TODAY’S</div>
                            <div>TOP</div>
                            <div>HITS</div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // 2. Pop Rising — Matches IMG_3332 (magenta background, white-stroked giant italic POP / RISING overlapping white-framed photo!)
    if (lowerName.includes('pop rising') || id === 'poprising') {
        if (isMini) {
            return miniFrame(
                'bg-[#c21480] p-[3px]',
                <img src={displayImage} alt="Pop Rising" className="w-full h-full object-cover object-top" />
            );
        }
        return (
            <div className={`relative w-full h-full bg-[#c21480] overflow-hidden group ${className}`}>
                {cornerMark('#ffffff', '#c21480', 'top-2 left-2')}

                {/* White-framed dynamic portrait sitting lower-center */}
                <div
                    className={`absolute left-[4.5%] right-[4.5%] bottom-[4.5%] overflow-hidden bg-zinc-900 border-white shadow-md ${
                        isLarge ? 'top-[28%] border-[4px]' : 'top-[27%] border-[2.5px]'
                    }`}
                >
                    <img
                        src={displayImage}
                        alt="Pop Rising"
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>

                {/* Giant bold italic outlined POP / RISING overlapping top edge */}
                <div
                    className={`absolute inset-x-0 z-20 pointer-events-none flex flex-col select-none ${
                        isLarge ? 'top-[3%] px-5' : 'top-[2%] px-1.5'
                    }`}
                >
                    <div className={isLarge ? 'pl-10 -mb-2' : 'pl-5 -mb-1'}>
                        <OutlinedTitle
                            fill="#c21480"
                            stroke="#ffffff"
                            strokeWidth={isLarge ? '8px' : '3.6px'}
                            className={`font-black italic uppercase tracking-[-0.04em] leading-[0.84] block drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)] ${
                                isLarge ? 'text-[76px] sm:text-[98px]' : 'text-[31px]'
                            }`}
                        >
                            POP
                        </OutlinedTitle>
                    </div>
                    <div className="text-right pr-1">
                        <OutlinedTitle
                            fill="#c21480"
                            stroke="#ffffff"
                            strokeWidth={isLarge ? '8px' : '3.6px'}
                            className={`font-black italic uppercase tracking-[-0.045em] leading-[0.84] block drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)] ${
                                isLarge ? 'text-[68px] sm:text-[88px]' : 'text-[27px]'
                            }`}
                        >
                            RISING
                        </OutlinedTitle>
                    </div>
                </div>
            </div>
        );
    }

    // 3. Hot Hits USA (IMG_3330 on hero; graphic editorial overlay on square card)
    if (lowerName === 'hot hits usa' || id === 'hothitsusa') {
        if (isMini) {
            return miniFrame('bg-zinc-900', <img src={displayImage} alt="Hot Hits USA" className="w-full h-full object-cover object-top" />);
        }
        if (isLarge) {
            return (
                <div className={`relative w-full h-full bg-zinc-900 overflow-hidden group ${className}`}>
                    <img
                        src={displayImage}
                        alt="Hot Hits USA"
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                    <div className="relative z-10 h-full w-full flex flex-col justify-end px-4 pb-4">
                        <div className="text-white leading-[0.95] tracking-[-0.03em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] text-[40px] sm:text-[52px]">
                            <span className="font-black">Hot Hits</span>{' '}
                            <span className="font-medium opacity-95">USA</span>
                        </div>
                    </div>
                </div>
            );
        }
        return (
            <div className={`relative w-full h-full bg-[#111827] overflow-hidden group ${className}`}>
                <img
                    src={displayImage}
                    alt="Hot Hits USA"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15" />
                {/* Graphic border accents */}
                <div className="absolute inset-x-0 top-0 h-[5px] bg-[#ef4444] z-20" />
                <div className="absolute inset-x-0 bottom-0 h-[5px] bg-[#2563eb] z-20" />
                {cornerMark('#ffffff', '#111827', 'top-2.5 left-2')}
                <div className="absolute inset-x-0 bottom-2 z-20 px-2">
                    <div className="text-white leading-[0.9] tracking-[-0.035em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                        <div className="text-[19px] font-black uppercase italic">Hot Hits</div>
                        <div className="text-[12px] font-extrabold tracking-[0.22em] text-red-400">USA</div>
                    </div>
                </div>
            </div>
        );
    }

    // 4. Hot Hits <Region> (e.g., Hot Hits Canada — IMG_3329 left)
    if (lowerName.startsWith('hot hits ')) {
        const region = name.replace(/^hot hits\s+/i, '').trim().toUpperCase();
        if (isMini) {
            return miniFrame('bg-white p-[3px]', <img src={displayImage} alt={name} className="w-full h-full object-cover grayscale" />);
        }
        return (
            <div className={`relative w-full h-full bg-white text-black flex flex-col overflow-hidden group ${className}`}>
                <div className={`flex items-center justify-between gap-1 ${isLarge ? 'px-5 pt-4 pb-2' : 'px-2 pt-1.5 pb-1'}`}>
                    <GreenifyLogo className={isLarge ? 'w-7 h-7 shrink-0' : 'w-3.5 h-3.5 shrink-0'} circleColor="#0a0a0a" waveColor="#ffffff" />
                    <span className={`font-black uppercase italic tracking-[-0.05em] leading-none text-black ${isLarge ? 'text-[44px] sm:text-[58px]' : 'text-[18px]'}`}>
                        HOT<span className="ml-1 font-extrabold not-italic tracking-[-0.06em]">HITS</span>
                    </span>
                </div>
                <div className={`flex-1 min-h-0 overflow-hidden bg-zinc-200 ${isLarge ? 'mx-4' : 'mx-1.5'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top grayscale contrast-110 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                </div>
                <div className={`bg-white flex items-center ${isLarge ? 'px-5 py-3' : 'px-2 py-1'}`}>
                    <span className={`font-black italic uppercase tracking-[-0.03em] leading-none text-black truncate ${isLarge ? 'text-[36px] sm:text-[46px]' : 'text-[13px]'}`}>
                        {region}
                    </span>
                </div>
            </div>
        );
    }

    // 5. Beast Mode (IMG_3329 middle)
    if (lowerName === 'beast mode' || id === 'beastmode') {
        if (isMini) {
            return miniFrame('bg-zinc-950', <img src={displayImage} alt="Beast Mode" className="w-full h-full object-cover brightness-75 contrast-125" />);
        }
        return (
            <div className={`relative w-full h-full bg-[#0d1016] overflow-hidden group ${className}`}>
                <img
                    src={displayImage}
                    alt="Beast Mode"
                    className="w-full h-full object-cover object-top contrast-125 brightness-85 saturate-75 transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />
                {!isLarge && (
                    <div className="absolute bottom-0 right-0 w-10 h-10 bg-white/95 pointer-events-none" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
                )}
                {cornerMark('#ffffff', '#0d1016')}
                <div className={`relative z-10 h-full w-full flex flex-col justify-end ${isLarge ? 'px-5 pb-5' : 'px-2.5 pb-2.5'}`}>
                    <span className={`font-black italic uppercase text-white tracking-[-0.035em] leading-[0.88] ${isLarge ? 'text-[46px] sm:text-[62px]' : 'text-[19px]'}`}>
                        Beast<br />Mode
                    </span>
                </div>
            </div>
        );
    }

    // 6. Just Hits (IMG_3329 right)
    if (lowerName === 'just hits' || id === 'justhits') {
        if (isMini) {
            return miniFrame('bg-[#101318]', <img src={displayImage} alt="Just Hits" className="w-full h-full object-cover brightness-80 contrast-115" />);
        }
        return (
            <div className={`relative w-full h-full bg-[#101318] overflow-hidden group ${className}`}>
                <img
                    src={displayImage}
                    alt="Just Hits"
                    className="w-full h-full object-cover object-top brightness-90 contrast-115 saturate-90 transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/75 via-black/20 to-black/25" />
                {cornerMark('#f7e859', '#101318')}
                <div className={`relative z-10 h-full w-full flex flex-col justify-end ${isLarge ? 'px-5 pb-5' : 'px-2.5 pb-2.5'}`}>
                    <div className={`font-black lowercase text-[#f7e859] tracking-[-0.045em] leading-[0.84] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] ${isLarge ? 'text-[54px] sm:text-[72px]' : 'text-[23px]'}`}>
                        <div>just</div>
                        <div>hits</div>
                    </div>
                </div>
            </div>
        );
    }

    // 7. RapCaviar — Thick gold-trimmed black frame with serif RapCaviar banner
    if (lowerName === 'rapcaviar' || id === 'rapcaviar') {
        return (
            <div className={`relative w-full h-full bg-black overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#facc15] bg-zinc-950">
                    <img
                        src={displayImage}
                        alt="RapCaviar"
                        className="w-full h-full object-cover object-top grayscale contrast-125 brightness-90 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/30" />
                    {cornerMark('#facc15', '#000000', 'top-1.5 left-1.5')}
                    <div className={`absolute inset-x-0 bottom-0 z-20 bg-black/95 border-t-[2px] border-[#facc15] text-center ${isLarge ? 'py-3' : 'py-1.5'}`}>
                        <h2
                            className={`font-black italic text-white tracking-[-0.03em] leading-none ${isLarge ? 'text-[48px] sm:text-[62px]' : 'text-[17px]'}`}
                            style={{ fontFamily: "'Georgia', serif" }}
                        >
                            Rap<span className="text-[#facc15]">Caviar</span>
                        </h2>
                    </div>
                </div>
            </div>
        );
    }

    // 8. Hip-Hop Central — Bold crimson graphic frame + overlapping block label
    if (lowerName === 'hip-hop central' || id === 'hiphopcentral') {
        return (
            <div className={`relative w-full h-full bg-[#b91c1c] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                {cornerMark('#ffffff', '#b91c1c', 'top-2 left-2')}
                <div className="relative w-full h-full overflow-hidden bg-zinc-950 border-[2px] border-white/90">
                    <img
                        src={displayImage}
                        alt="Hip-Hop Central"
                        className="w-full h-full object-cover object-top grayscale contrast-120 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#7f1d1d]/85 via-transparent to-transparent" />
                </div>
                <div className={`absolute inset-x-0 z-20 flex flex-col items-center pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2.5'}`}>
                    <span className={`bg-white text-[#991b1b] font-black uppercase tracking-[-0.04em] leading-none px-2 py-0.5 -rotate-1 shadow-md ${isLarge ? 'text-[40px] sm:text-[52px] px-4 py-1' : 'text-[14px]'}`}>
                        Hip-Hop
                    </span>
                    <span className={`bg-black text-white font-black uppercase tracking-[0.06em] leading-none px-2 py-0.5 -mt-0.5 rotate-1 shadow-md ${isLarge ? 'text-[30px] sm:text-[38px] px-4 py-1' : 'text-[11px]'}`}>
                        Central
                    </span>
                </div>
            </div>
        );
    }

    // 9. Get Turnt — Electric violet frame with bold italic outlined GET TURNT
    if (lowerName === 'get turnt' || id === 'getturnt') {
        return (
            <div className={`relative w-full h-full bg-[#4c1d95] overflow-hidden group ${className}`}>
                {cornerMark('#e9d5ff', '#4c1d95', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-950 border-[#e9d5ff] ${isLarge ? 'top-[24%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt="Get Turnt"
                        className="w-full h-full object-cover object-top contrast-125 brightness-90 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-[#581c87]/30 mix-blend-color" />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'top-[4%]' : 'top-[4%]'}`}>
                    <OutlinedTitle
                        fill="#f5d0fe"
                        stroke="#1e1b4b"
                        strokeWidth={isLarge ? '7px' : '3px'}
                        className={`font-black italic uppercase tracking-[-0.04em] leading-[0.88] block ${isLarge ? 'text-[66px] sm:text-[84px]' : 'text-[23px]'}`}
                    >
                        Get Turnt
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 10. Mega Hit Mix — Vibrant coral/violet frame + white-stroked overlapping title
    if (lowerName === 'mega hit mix' || id === 'megahit') {
        return (
            <div className={`relative w-full h-full bg-gradient-to-br from-[#ec4899] via-[#a855f7] to-[#4f46e5] overflow-hidden group ${className}`}>
                {cornerMark('#fde047', '#3b0764', 'top-2 left-2')}
                <div className={`absolute left-[6%] right-[6%] bottom-[6%] overflow-hidden bg-zinc-900 border-white shadow-lg ${isLarge ? 'top-[26%] border-[4px]' : 'top-[27%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt="Mega Hit Mix"
                        className="w-full h-full object-cover object-top saturate-115 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 px-2 pointer-events-none ${isLarge ? 'top-[4%] text-center' : 'top-[3%] text-center'}`}>
                    <OutlinedTitle
                        fill="#fde047"
                        stroke="#3b0764"
                        strokeWidth={isLarge ? '7px' : '3px'}
                        className={`font-black italic uppercase tracking-[-0.04em] leading-[0.86] block ${isLarge ? 'text-[58px] sm:text-[74px]' : 'text-[21px]'}`}
                    >
                        Mega Hit
                    </OutlinedTitle>
                    <OutlinedTitle
                        fill="#ffffff"
                        stroke="#3b0764"
                        strokeWidth={isLarge ? '6px' : '2.5px'}
                        className={`font-black italic uppercase tracking-[0.06em] leading-[0.86] block ${isLarge ? 'text-[38px] sm:text-[48px]' : 'text-[14px]'}`}
                    >
                        Mix
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 11. Global Top 50 / Viral 50 - Global
    if (lowerName.includes('top 50') || lowerName.includes('viral 50') || id === 'global50' || id === 'viral50') {
        const isViral = lowerName.includes('viral') || id === 'viral50';
        return (
            <div className={`relative w-full h-full overflow-hidden group ${isViral ? 'bg-gradient-to-b from-[#10b981] via-[#047857] to-[#022c22]' : 'bg-gradient-to-b from-[#16a0a4] via-[#0e6073] to-[#072536]'} ${className}`}>
                <img
                    src={displayImage}
                    alt={name}
                    className="w-full h-full object-cover object-top opacity-35 grayscale contrast-120 mix-blend-overlay transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {/* Crisp framed editorial ring */}
                <div className={`absolute inset-[6%] border border-white/30 pointer-events-none ${isLarge ? 'inset-[5%]' : 'inset-[6%]'}`} />
                {cornerMark('#ffffff', isViral ? '#047857' : '#0e6073')}
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-2 text-center">
                    <span className={`font-black text-white tracking-[-0.04em] leading-none drop-shadow-md ${isLarge ? 'text-[68px] sm:text-[90px]' : 'text-[27px]'}`}>
                        {isViral ? 'VIRAL 50' : 'TOP 50'}
                    </span>
                    <div className={`rounded-full bg-[#1ed760] ${isLarge ? 'w-16 h-1.5 my-3' : 'w-9 h-[3px] my-1.5'}`} />
                    <span className={`font-extrabold uppercase tracking-[0.28em] text-white/95 ${isLarge ? 'text-lg' : 'text-[9px]'}`}>
                        GLOBAL
                    </span>
                </div>
            </div>
        );
    }

    // 12. Viral Hits — Acid lime outer frame + bold black-outlined stacked text
    if (lowerName.includes('viral hits') || id === 'viralhits') {
        return (
            <div className={`relative w-full h-full bg-[#a3e635] overflow-hidden group ${className}`}>
                {cornerMark('#0a0a0a', '#a3e635', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-950 border-black ${isLarge ? 'top-[24%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top grayscale contrast-125 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-right pointer-events-none ${isLarge ? 'top-[4%] pr-6' : 'top-[4%] pr-2'}`}>
                    <OutlinedTitle
                        fill="#ffffff"
                        stroke="#0a0a0a"
                        strokeWidth={isLarge ? '7px' : '3px'}
                        className={`font-black italic uppercase tracking-[-0.04em] leading-[0.86] block ${isLarge ? 'text-[62px] sm:text-[78px]' : 'text-[22px]'}`}
                    >
                        Viral Hits
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 13. Big on the Internet — Indigo & hot pink double-border frame
    if (lowerName.includes('big on the internet') || id === 'bighit') {
        return (
            <div className={`relative w-full h-full bg-[#1e1b4b] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2.5px] border-[#ec4899] bg-zinc-900">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top contrast-115 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#312e81]/85 via-transparent to-transparent" />
                    {cornerMark('#f472b6', '#1e1b4b', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-1 z-20 text-center pointer-events-none ${isLarge ? 'bottom-6' : 'bottom-2'}`}>
                    <span className={`inline-block bg-[#ec4899] text-white font-black uppercase tracking-[-0.03em] leading-tight shadow-md ${isLarge ? 'px-4 py-1.5 text-[30px] sm:text-[40px]' : 'px-1.5 py-0.5 text-[11px]'}`}>
                        Big on the Internet
                    </span>
                </div>
            </div>
        );
    }

    // 14. Soft Pop Hits — Pastel blush frame + serif white-stroked title
    if (lowerName.includes('soft pop') || id === 'pophits') {
        return (
            <div className={`relative w-full h-full bg-[#f5d0fe] overflow-hidden group ${className}`}>
                {cornerMark('#701a75', '#f5d0fe', 'top-2 left-2')}
                <div className={`absolute left-[6%] right-[6%] bottom-[6%] overflow-hidden bg-white border-white shadow-sm ${isLarge ? 'top-[26%] border-[4px]' : 'top-[26%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'top-[4%]' : 'top-[5%]'}`}>
                    <OutlinedTitle
                        fill="#86198f"
                        stroke="#ffffff"
                        strokeWidth={isLarge ? '6px' : '2.8px'}
                        className={`font-black italic tracking-[-0.03em] leading-[0.88] block ${isLarge ? 'text-[52px] sm:text-[66px]' : 'text-[18px]'}`}
                    >
                        Soft Pop Hits
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 15. Teen Party — Electric cyan frame + yellow sticker band
    if (lowerName.includes('teen party') || id === 'teenparty') {
        return (
            <div className={`relative w-full h-full bg-[#06b6d4] overflow-hidden group ${className}`}>
                {cornerMark('#fef08a', '#0e7490', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-900 border-[#fef08a] ${isLarge ? 'top-[25%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top saturate-125 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center -rotate-2 pointer-events-none ${isLarge ? 'top-[5%]' : 'top-[5%]'}`}>
                    <OutlinedTitle
                        fill="#fef08a"
                        stroke="#083344"
                        strokeWidth={isLarge ? '7px' : '3px'}
                        className={`font-black italic uppercase tracking-[-0.04em] leading-[0.88] block ${isLarge ? 'text-[58px] sm:text-[74px]' : 'text-[20px]'}`}
                    >
                        Teen Party
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 16. New Music Friday — Iconic dark/green framed diagonal banner overlay
    if (lowerName.includes('new music friday') || id === 'newmusicfriday') {
        return (
            <div className={`relative w-full h-full bg-[#0a0a0a] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#1ed760] bg-zinc-900">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    {cornerMark('#1ed760', '#0a0a0a', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute left-0 z-20 flex flex-col items-start pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                    <span className={`bg-black text-white font-black uppercase tracking-[-0.03em] leading-none shadow-md ${isLarge ? 'px-4 py-1.5 text-[34px] sm:text-[44px]' : 'px-2 py-0.5 text-[12px]'}`}>
                        New Music
                    </span>
                    <span className={`bg-[#1ed760] text-black font-black uppercase tracking-[-0.03em] leading-none shadow-md ${isLarge ? 'px-4 py-1.5 text-[34px] sm:text-[44px]' : 'px-2 py-0.5 text-[12px]'}`}>
                        Friday
                    </span>
                </div>
            </div>
        );
    }

    // 17. mint — Signature mint-green framed B&W portrait + lowercase mint
    if (lowerName === 'mint' || id === 'mint') {
        return (
            <div className={`relative w-full h-full bg-[#45f5a5] text-black flex flex-col overflow-hidden group ${className}`}>
                <div className={`relative flex-1 min-h-0 overflow-hidden bg-zinc-900 ${isLarge ? 'm-4 mb-0' : 'm-1.5 mb-0'}`}>
                    <img
                        src={displayImage}
                        alt="mint"
                        className="w-full h-full object-cover object-top grayscale contrast-115 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {cornerMark('#45f5a5', '#0a0a0a', 'top-1.5 left-1.5')}
                </div>
                <div className={`flex items-center justify-between ${isLarge ? 'px-5 py-3' : 'px-2 py-1'}`}>
                    <span className={`font-black lowercase tracking-[-0.055em] leading-none text-black ${isLarge ? 'text-[46px] sm:text-[58px]' : 'text-[19px]'}`}>
                        mint
                    </span>
                </div>
            </div>
        );
    }

    // 18. Dance Party — Neon cyan & violet framed party cover
    if (lowerName.includes('dance party') || id === 'danceparty') {
        return (
            <div className={`relative w-full h-full bg-gradient-to-tr from-[#2e1065] to-[#0891b2] overflow-hidden group ${className}`}>
                {cornerMark('#22d3ee', '#0f172a', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-950 border-[#22d3ee] ${isLarge ? 'top-[25%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top contrast-120 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'top-[4%]' : 'top-[4%]'}`}>
                    <OutlinedTitle
                        fill="#22d3ee"
                        stroke="#ffffff"
                        strokeWidth={isLarge ? '6px' : '2.8px'}
                        className={`font-black italic uppercase tracking-[-0.04em] leading-[0.86] block ${isLarge ? 'text-[56px] sm:text-[72px]' : 'text-[20px]'}`}
                    >
                        Dance Party
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 19. Country Coffeehouse — Warm parchment gallery frame
    if (lowerName.includes('country coffeehouse') || id === 'countrycoffeehouse') {
        return (
            <div className={`relative w-full h-full bg-[#f5e6d3] text-[#3b2416] flex flex-col overflow-hidden group ${className}`}>
                <div className={`relative flex-1 min-h-0 overflow-hidden border border-[#7c5338]/40 ${isLarge ? 'm-4 mb-0' : 'm-1.5 mb-0'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top sepia-[0.28] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {cornerMark('#3b2416', '#f5e6d3', 'top-1.5 left-1.5')}
                </div>
                <div className={`bg-[#f5e6d3] ${isLarge ? 'px-5 py-3' : 'px-2 py-1'}`}>
                    <span className={`font-bold leading-none text-[#3b2416] truncate block ${isLarge ? 'text-[30px] sm:text-[38px]' : 'text-[10px]'}`} style={{ fontFamily: "'Georgia', serif" }}>
                        Country Coffeehouse
                    </span>
                </div>
            </div>
        );
    }

    // 20. Hot Country — Warm rust-copper outer frame + cream inner border + ribbon
    if (lowerName.includes('country') || id === 'hotcountry') {
        return (
            <div className={`relative w-full h-full bg-[#9a3412] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#fde68a] bg-zinc-900">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top sepia-[0.15] contrast-105 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#431407]/85 via-transparent to-transparent" />
                    {cornerMark('#fde68a', '#431407', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                    <span className={`inline-block bg-[#fde68a] text-[#431407] font-black italic uppercase tracking-[-0.025em] leading-none shadow-md ${isLarge ? 'px-5 py-2 text-[36px] sm:text-[46px]' : 'px-2 py-0.5 text-[13px]'}`}>
                        Hot Country
                    </span>
                </div>
            </div>
        );
    }

    // 21. Are & Be / Chilled R&B
    if (lowerName === 'are & be' || id === 'rnb') {
        return (
            <div className={`relative w-full h-full bg-[#881337] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#fda4af] bg-zinc-950">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#4c0519]/85 via-transparent to-transparent" />
                    {cornerMark('#fda4af', '#4c0519', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                    <OutlinedTitle
                        fill="#ffffff"
                        stroke="#4c0519"
                        strokeWidth={isLarge ? '6px' : '2.8px'}
                        className={`font-black uppercase tracking-[-0.03em] leading-none block ${isLarge ? 'text-[52px] sm:text-[66px]' : 'text-[19px]'}`}
                    >
                        Are &amp; Be
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    if (lowerName.includes('chilled r&b') || id === 'chilledrnb') {
        return (
            <div className={`relative w-full h-full bg-[#312e81] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#c4b5fd] bg-zinc-900">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top opacity-90 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1e1b4b]/80 via-transparent to-transparent" />
                    {cornerMark('#c4b5fd', '#1e1b4b', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                    <span className={`font-bold italic text-[#e0e7ff] drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] ${isLarge ? 'text-[42px] sm:text-[54px]' : 'text-[15px]'}`}>
                        Chilled R&amp;B
                    </span>
                </div>
            </div>
        );
    }

    // 22. Rock This / Rock Classics
    if (lowerName === 'rock this' || id === 'rockthis') {
        return (
            <div className={`relative w-full h-full bg-zinc-950 overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#ef4444] bg-black">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top grayscale contrast-135 brightness-85 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    {cornerMark('#ef4444', '#09090b', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-0 z-20 text-center -rotate-2 pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                    <span className={`inline-block bg-[#dc2626] text-white font-black uppercase tracking-[-0.02em] leading-none shadow-lg ${isLarge ? 'px-5 py-2 text-[42px] sm:text-[54px]' : 'px-2 py-1 text-[14px]'}`}>
                        Rock This
                    </span>
                </div>
            </div>
        );
    }

    if (lowerName.includes('rock classics') || id === 'rockclassics') {
        return (
            <div className={`relative w-full h-full bg-[#1f1c18] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#d6d3d1] bg-black">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top grayscale sepia-[0.2] contrast-115 opacity-85 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                    {cornerMark('#e7e5e4', '#1f1c18', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                    <span className={`font-black uppercase text-stone-100 leading-[0.88] tracking-[-0.02em] drop-shadow-md ${isLarge ? 'text-[40px] sm:text-[52px]' : 'text-[14px]'}`}>
                        Rock<br /><span className="text-amber-300">Classics</span>
                    </span>
                </div>
            </div>
        );
    }

    // 23. Viva Latino / Baila Reggaeton
    if (lowerName.includes('viva latino') || id === 'latin') {
        return (
            <div className={`relative w-full h-full bg-[#dc2626] overflow-hidden group ${className}`}>
                {cornerMark('#fde047', '#991b1b', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-950 border-[#fde047] ${isLarge ? 'top-[25%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top contrast-110 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'top-[3%]' : 'top-[3%]'}`}>
                    <OutlinedTitle
                        fill="#fde047"
                        stroke="#7f1d1d"
                        strokeWidth={isLarge ? '7px' : '3px'}
                        className={`font-black italic uppercase tracking-[-0.04em] leading-[0.86] block ${isLarge ? 'text-[56px] sm:text-[72px]' : 'text-[19px]'}`}
                    >
                        Viva Latino
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    if (lowerName.includes('baila reggaeton') || id === 'bailareggaeton') {
        return (
            <div className={`relative w-full h-full bg-[#ea580c] overflow-hidden group ${className}`}>
                {cornerMark('#fef08a', '#7c2d12', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-950 border-white ${isLarge ? 'top-[25%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top saturate-115 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'top-[4%]' : 'top-[5%]'}`}>
                    <OutlinedTitle
                        fill="#ffffff"
                        stroke="#7c2d12"
                        strokeWidth={isLarge ? '7px' : '2.8px'}
                        className={`font-black italic uppercase tracking-[-0.04em] leading-[0.88] block ${isLarge ? 'text-[46px] sm:text-[60px]' : 'text-[15.5px]'}`}
                    >
                        Baila Reggaeton
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 24. K-Pop ON! — Pink & cyan split editorial frame
    if (lowerName.includes('k-pop') || id === 'kpop') {
        return (
            <div className={`relative w-full h-full bg-gradient-to-br from-[#ec4899] via-[#a855f7] to-[#06b6d4] overflow-hidden group ${className}`}>
                {cornerMark('#ffffff', '#831843', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-950 border-white ${isLarge ? 'top-[25%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 flex items-center justify-center gap-1 pointer-events-none ${isLarge ? 'top-[4%]' : 'top-[4%]'}`}>
                    <OutlinedTitle
                        fill="#ffffff"
                        stroke="#111827"
                        strokeWidth={isLarge ? '6px' : '2.6px'}
                        className={`font-black tracking-[-0.04em] leading-none ${isLarge ? 'text-[54px] sm:text-[68px]' : 'text-[19px]'}`}
                    >
                        K-Pop
                    </OutlinedTitle>
                    <span className={`bg-[#06b6d4] text-black font-black italic rounded-sm leading-none ${isLarge ? 'px-2.5 py-1 text-[34px]' : 'px-1 py-0.5 text-[12px]'}`}>
                        ON!
                    </span>
                </div>
            </div>
        );
    }

    // 25. Chill Hits / Mood Booster / Good Vibes
    if (lowerName.includes('chill hits') || id === 'chillhits') {
        return (
            <div className={`relative w-full h-full bg-[#334155] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-[#bae6fd] bg-slate-900">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top brightness-90 saturate-75 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 via-transparent to-transparent" />
                    {cornerMark('#bae6fd', '#0f172a', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                    <span className={`inline-block bg-[#bae6fd]/95 text-[#0f172a] font-black tracking-[-0.03em] leading-none shadow ${isLarge ? 'px-5 py-1.5 text-[38px] sm:text-[48px]' : 'px-2 py-0.5 text-[14px]'}`}>
                        Chill Hits
                    </span>
                </div>
            </div>
        );
    }

    if (lowerName.includes('mood booster') || id === 'moodbooster') {
        return (
            <div className={`relative w-full h-full bg-[#facc15] overflow-hidden group ${className}`}>
                {cornerMark('#0a0a0a', '#facc15', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-900 border-black ${isLarge ? 'top-[25%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top saturate-115 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'top-[5%]' : 'top-[5%]'}`}>
                    <span className={`font-black uppercase italic text-black tracking-[-0.04em] leading-none ${isLarge ? 'text-[44px] sm:text-[58px]' : 'text-[15.5px]'}`}>
                        Mood Booster
                    </span>
                </div>
            </div>
        );
    }

    if (lowerName.includes('good vibes') || id === 'goodvibes') {
        return (
            <div className={`relative w-full h-full bg-[#0d9488] overflow-hidden group ${className}`}>
                {cornerMark('#fef08a', '#134e4a', 'top-2 left-2')}
                <div className={`absolute left-[5%] right-[5%] bottom-[5%] overflow-hidden bg-zinc-900 border-[#fef08a] ${isLarge ? 'top-[25%] border-[4px]' : 'top-[25%] border-[2px]'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                </div>
                <div className={`absolute inset-x-0 z-20 text-center pointer-events-none ${isLarge ? 'top-[4%]' : 'top-[4%]'}`}>
                    <OutlinedTitle
                        fill="#fef08a"
                        stroke="#042f2e"
                        strokeWidth={isLarge ? '6px' : '2.8px'}
                        className={`font-black italic uppercase tracking-[-0.035em] leading-[0.88] block ${isLarge ? 'text-[52px] sm:text-[66px]' : 'text-[18.5px]'}`}
                    >
                        Good Vibes
                    </OutlinedTitle>
                </div>
            </div>
        );
    }

    // 26. Songs to Sing in the Car / Coffee Table Jazz
    if (lowerName.includes('sing in the car') || id === 'singcar') {
        return (
            <div className={`relative w-full h-full bg-[#0369a1] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
                <div className="relative w-full h-full overflow-hidden border-[2px] border-white bg-zinc-950">
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#082f49]/85 via-transparent to-transparent" />
                    {cornerMark('#ffffff', '#0369a1', 'top-1.5 left-1.5')}
                </div>
                <div className={`absolute inset-x-2 z-20 text-center pointer-events-none ${isLarge ? 'bottom-6' : 'bottom-2'}`}>
                    <span className={`font-black uppercase text-white leading-[0.9] tracking-[-0.025em] drop-shadow-md ${isLarge ? 'text-[30px] sm:text-[40px]' : 'text-[10.5px]'}`}>
                        Songs to Sing<br /><span className="text-[#bae6fd]">in the Car</span>
                    </span>
                </div>
            </div>
        );
    }

    if (lowerName.includes('coffee table jazz') || id === 'coffeetable') {
        return (
            <div className={`relative w-full h-full bg-[#292524] text-[#f5f5f4] flex flex-col overflow-hidden group ${className}`}>
                <div className={`relative flex-1 min-h-0 overflow-hidden border border-[#a8a29e]/40 ${isLarge ? 'm-4 mb-0' : 'm-1.5 mb-0'}`}>
                    <img
                        src={displayImage}
                        alt={name}
                        className="w-full h-full object-cover object-top grayscale contrast-105 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {cornerMark('#f5f5f4', '#292524', 'top-1.5 left-1.5')}
                </div>
                <div className={`bg-[#292524] ${isLarge ? 'px-5 py-3' : 'px-2 py-1'}`}>
                    <span className={`font-bold text-stone-100 leading-none truncate block ${isLarge ? 'text-[30px] sm:text-[38px]' : 'text-[10px]'}`} style={{ fontFamily: "'Georgia', serif" }}>
                        Coffee Table Jazz
                    </span>
                </div>
            </div>
        );
    }

    // 27. This Is [Artist]
    if (lowerName.startsWith('this is ') || id.startsWith('this_is')) {
        const artist = name.replace(/^This Is /i, '');
        return (
            <div className={`relative w-full h-full bg-white flex flex-col overflow-hidden shadow-lg group ${className}`}>
                <div className={`bg-white text-black flex items-center justify-between ${isLarge ? 'px-5 py-3.5' : 'px-2 py-1'}`}>
                    <GreenifyLogo className={isLarge ? 'w-6 h-6' : 'w-3 h-3'} circleColor="#000000" waveColor="#ffffff" />
                    <span className={`font-black uppercase tracking-[-0.03em] leading-none ${isLarge ? 'text-[26px]' : 'text-[10px]'}`}>
                        THIS IS
                    </span>
                    <span className={isLarge ? 'w-6' : 'w-3'} />
                </div>
                <div className="flex-1 min-h-0 relative bg-zinc-900 overflow-hidden">
                    <img
                        src={displayImage}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        alt={artist}
                    />
                </div>
                <div className={`bg-[#f7ec3a] text-black text-center font-black truncate ${isLarge ? 'px-4 py-3 text-[28px]' : 'px-1.5 py-1 text-[11px]'}`}>
                    {artist}
                </div>
            </div>
        );
    }

    // 28. Default Editorial Framed Playlist Cover
    return (
        <div className={`relative w-full h-full bg-[#18181b] overflow-hidden group ${isLarge ? 'p-4' : 'p-1.5'} ${className}`}>
            <div className="relative w-full h-full overflow-hidden border-[2px] border-[#1ed760] bg-zinc-900">
                <img
                    src={displayImage}
                    alt={name}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                {cornerMark('#1ed760', '#0a0a0a', 'top-1.5 left-1.5')}
            </div>
            <div className={`absolute inset-x-3 z-20 pointer-events-none ${isLarge ? 'bottom-7' : 'bottom-2'}`}>
                <span className={`text-white font-black tracking-[-0.03em] leading-[1.0] line-clamp-2 drop-shadow-md ${isLarge ? 'text-[36px] sm:text-[46px]' : 'text-[13px]'}`}>
                    {name}
                </span>
            </div>
        </div>
    );
};

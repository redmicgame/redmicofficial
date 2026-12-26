import { ArtistData, Song, XCommunityNote, XPost } from '../types';

function formatCompactCount(num: number): string {
    if (!Number.isFinite(num) || num <= 0) return '0';
    if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2).replace(/\.00$/, '')}B`;
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return Math.round(num).toLocaleString();
}

function slugifyHandle(name: string): string {
    return (name || 'artist').toLowerCase().replace(/[^a-z0-9]/g, '') || 'artist';
}

function pick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

export interface HaterLiePayload {
    content: string;
    communityNote: XCommunityNote;
}

export function buildHaterLiePost(params: {
    artistName: string;
    artistUsername?: string;
    topSong?: Song & { chartRank?: number; peak?: number };
    totalStreams?: number;
    monthlyListeners?: number;
    hasTour?: boolean;
}): HaterLiePayload {
    const { artistName, topSong, totalStreams = 0, monthlyListeners = 0, hasTour } = params;
    const handle = slugifyHandle(params.artistUsername || artistName);
    const effectiveStreams = Math.max(topSong?.streams || 0, 0);
    const displayTotal = Math.max(totalStreams, effectiveStreams);
    const songTitle = topSong?.title || 'their latest release';

    const candidates: HaterLiePayload[] = [
        {
            content: `${artistName} just got dropped by their label and pulled off Greenify btw 😂 it's over`,
            communityNote: {
                text: `${artistName}'s catalog remains active on Greenify with ${displayTotal > 0 ? `${formatCompactCount(displayTotal)} tracked streams` : 'multiple live releases'}, and no label termination has been announced.`,
                sourceUrl: `y.com/${handle}`,
                sourceLabel: `y.com/${handle}`,
                helpfulCount: Math.floor(Math.random() * 900) + 180,
                notHelpfulCount: Math.floor(Math.random() * 80) + 8,
                category: 'hater',
            },
        },
        {
            content: `sources confirm .@${handle} faked their streams on "${songTitle}" and only got like 2K real plays 💀`,
            communityNote: {
                text: topSong?.chartRank
                    ? `Independent tracking shows "${songTitle}" currently sits at #${topSong.chartRank} on the Heat 100 with ${formatCompactCount(effectiveStreams)} verified streams. No audit or takedown supports the 2K claim.`
                    : `Verified platform figures show "${songTitle}" has accumulated ${formatCompactCount(effectiveStreams)} total streams with no official fraud ruling or removal.`,
                sourceUrl: 'heat100.com/charts',
                sourceLabel: 'heat100.com/charts',
                helpfulCount: Math.floor(Math.random() * 1400) + 260,
                notHelpfulCount: Math.floor(Math.random() * 110) + 12,
                category: 'hater',
            },
        },
        {
            content: `.@${handle} literally stole "${songTitle}" word for word from an unsigned SoundCloud artist. shame.`,
            communityNote: {
                text: `No lawsuit, credit dispute, or verifiable demo predating "${songTitle}" has been filed or published. The original accusation came from an anonymous account with no sources.`,
                sourceUrl: `y.com/${handle}`,
                sourceLabel: `y.com/${handle}`,
                helpfulCount: Math.floor(Math.random() * 800) + 150,
                notHelpfulCount: Math.floor(Math.random() * 75) + 10,
                category: 'rumor',
            },
        },
        {
            content: `every major artist unfollowed ${artistName} overnight 💀 nobody in the industry messes with them anymore`,
            communityNote: {
                text: `This claim is false. Multiple artists and verified industry accounts still follow @${handle} on Y.`,
                sourceUrl: `y.com/${handle}`,
                sourceLabel: `y.com/${handle}`,
                helpfulCount: Math.floor(Math.random() * 1100) + 220,
                notHelpfulCount: Math.floor(Math.random() * 90) + 9,
                category: 'hater',
            },
        },
    ];

    if (monthlyListeners > 50_000) {
        candidates.push({
            content: `nobody listens to ${artistName} anymore lmao they barely pull 50K monthly listeners on Greenify`,
            communityNote: {
                text: `Greenify currently lists ${artistName} at ${formatCompactCount(monthlyListeners)} monthly listeners — substantially higher than the 50K claimed in this post.`,
                sourceUrl: `greenify.com/artist/${handle}`,
                sourceLabel: `greenify.com/artist/${handle}`,
                helpfulCount: Math.floor(Math.random() * 1200) + 240,
                notHelpfulCount: Math.floor(Math.random() * 85) + 7,
                category: 'hater',
            },
        });
    }

    if (hasTour) {
        candidates.push({
            content: `hearing ${artistName} quietly cancelled every remaining tour date because nobody bought tickets 😬`,
            communityNote: {
                text: `Official ticketing listings confirm ${artistName}'s scheduled tour dates have not been cancelled and remain open for attendance.`,
                sourceUrl: `y.com/${handle}`,
                sourceLabel: `y.com/${handle}`,
                helpfulCount: Math.floor(Math.random() * 950) + 190,
                notHelpfulCount: Math.floor(Math.random() * 65) + 8,
                category: 'rumor',
            },
        });
    }

    return pick(candidates);
}

export function buildHaterReplyContextNote(params: {
    content: string;
    artistName: string;
    artistUsername?: string;
    topSong?: Song & { chartRank?: number };
    monthlyListeners?: number;
}): XCommunityNote | null {
    const { content, artistName, topSong, monthlyListeners = 0 } = params;
    const handle = slugifyHandle(params.artistUsername || artistName);
    const lower = content.toLowerCase();

    if (lower.includes('paying for streams') || lower.includes('payola') || lower.includes('buying streams')) {
        return {
            text: topSong
                ? `No verified evidence supports allegations of paid manipulation for "${topSong.title}." Chart data tracks ${formatCompactCount(topSong.streams)} organic streams${topSong.chartRank ? ` (#${topSong.chartRank} on the Heat 100)` : ''}.`
                : `No verified evidence or platform audit supports the claim of paid stream manipulation by ${artistName}.`,
            sourceUrl: 'heat100.com/charts',
            sourceLabel: 'heat100.com/charts',
            helpfulCount: Math.floor(Math.random() * 750) + 130,
            notHelpfulCount: Math.floor(Math.random() * 90) + 14,
            category: 'hater',
        };
    }

    if (lower.includes('fell off') || lower.includes('flop') || lower.includes('is anyone actually listening')) {
        if (!topSong && monthlyListeners < 10_000) return null;
        return {
            text: topSong
                ? `Contrary to claims of a drop-off, "${topSong.title}" has earned ${formatCompactCount(topSong.streams)} streams${monthlyListeners > 0 ? ` and ${artistName} currently draws ${formatCompactCount(monthlyListeners)} monthly listeners on Greenify` : ''}.`
                : `${artistName} currently draws ${formatCompactCount(monthlyListeners)} monthly listeners on Greenify.`,
            sourceUrl: `greenify.com/artist/${handle}`,
            sourceLabel: `greenify.com/artist/${handle}`,
            helpfulCount: Math.floor(Math.random() * 820) + 140,
            notHelpfulCount: Math.floor(Math.random() * 110) + 16,
            category: 'hater',
        };
    }

    if (lower.includes('stadiums are gonna be empty') || lower.includes('nobody bought')) {
        return {
            text: `Ticket demand and sales trackers contradict this claim; ${artistName}'s shows have not been reported as undersold or cancelled.`,
            sourceUrl: `y.com/${handle}`,
            sourceLabel: `y.com/${handle}`,
            helpfulCount: Math.floor(Math.random() * 640) + 110,
            notHelpfulCount: Math.floor(Math.random() * 70) + 9,
            category: 'hater',
        };
    }

    if (lower.includes('industry plant') || lower.includes('no one knows this song')) {
        return {
            text: `${artistName} has built a documented release history${monthlyListeners > 0 ? ` with ${formatCompactCount(monthlyListeners)} monthly listeners across streaming platforms` : ''}.`,
            sourceUrl: `y.com/${handle}`,
            sourceLabel: `y.com/${handle}`,
            helpfulCount: Math.floor(Math.random() * 600) + 95,
            notHelpfulCount: Math.floor(Math.random() * 95) + 18,
            category: 'hater',
        };
    }

    if (lower.includes('10 million streams removed') || lower.includes('most fraudulent artist')) {
        return {
            text: `Historical streaming adjustments affect many major artists during routine bot sweeps. This claim exaggerates ${artistName}'s standing as "the most fraudulent artist in history."`,
            sourceUrl: 'greenify.com/about/streams',
            sourceLabel: 'greenify.com/about/streams',
            helpfulCount: Math.floor(Math.random() * 1300) + 280,
            notHelpfulCount: Math.floor(Math.random() * 140) + 22,
            category: 'hater',
        };
    }

    return null;
}

export function buildNpcShadeCommunityNote(params: {
    npcName: string;
    npcUsername: string;
    artistName: string;
    artistUsername?: string;
    topSong?: Song & { chartRank?: number };
    shadeContent: string;
}): XCommunityNote {
    const { npcName, npcUsername, artistName, topSong } = params;
    const handle = slugifyHandle(params.artistUsername || artistName);

    const templates = [
        topSong?.chartRank
            ? `Context: ${artistName}'s "${topSong.title}" is currently charting at #${topSong.chartRank} with ${formatCompactCount(topSong.streams)} streams — outperforming ${npcName}'s latest weekly debut.`
            : `${npcName} (@${npcUsername}) has previously praised and engaged with ${artistName}'s releases online, contradicting the tone of this post.`,
        `${npcName} (@${npcUsername}) previously collaborated with or followed ${artistName}'s team earlier this year. Fans noted this comment lacks broader context.`,
        topSong
            ? `Despite the implication that recent hits lack effort, ${artistName} is credited on "${topSong.title}" (${formatCompactCount(topSong.streams)} tracked streams).`
            : `This post appears to reference ${artistName}, though ${npcName} has not named them directly. Official chart metrics do not support the implied decline.`,
    ];

    return {
        text: pick(templates),
        sourceUrl: `y.com/${npcUsername || handle}`,
        sourceLabel: `y.com/${npcUsername || handle}`,
        helpfulCount: Math.floor(Math.random() * 1900) + 340,
        notHelpfulCount: Math.floor(Math.random() * 150) + 18,
        category: 'shade',
    };
}

export function maybeAttachDionStatsCommunityNote(params: {
    posts: XPost[];
    artistName: string;
    artistData: ArtistData;
}): XPost[] {
    const { posts, artistName, artistData } = params;
    if (!posts || posts.length === 0) return posts;

    // At most one Dionstats post gets community-noted per weekly batch (~35% chance)
    if (Math.random() > 0.35) return posts;

    const targetIndex = Math.floor(Math.random() * posts.length);
    const releasedSongs = (artistData.songs || [])
        .filter((s) => s.isReleased && !s.isTakenDown)
        .sort((a, b) => (b.streams || 0) - (a.streams || 0));
    const topSong = releasedSongs[0];

    const noteOptions = [
        topSong
            ? `DionStats overstated/miscounted the figure shown here. Verified tracking currently lists ${artistName}'s "${topSong.title}" at ${formatCompactCount(topSong.streams || 0)} total streams.`
            : `This DionStats graphic mixes estimated projections with verified weekly totals. Official chart updates may differ.`,
        `This post omits key chart rules: remix versions, acoustic editions, and re-releases are combined or excluded differently depending on the platform, altering the rankings shown above.`,
        `Several numbers in this DionStats update reflect an unverified fan spreadsheet rather than final audited weekly chart numbers.`,
        `Correction: ${artistName} achieved part of this milestone in an earlier tracking week, not this week as implied in the caption above.`,
    ];

    return posts.map((post, idx) => {
        if (idx !== targetIndex || post.communityNote) return post;
        return {
            ...post,
            communityNote: {
                text: pick(noteOptions),
                sourceUrl: 'y.com/dionstats',
                sourceLabel: 'dionstats.com/methodology',
                helpfulCount: Math.floor(Math.random() * 2100) + 420,
                notHelpfulCount: Math.floor(Math.random() * 190) + 25,
                category: 'dionstats',
            },
        };
    });
}

import type {
    ArtistData,
    GameDate,
    InstagramFeedPostItem,
    NpcSong,
    XPost,
    XUser,
} from '../types';
import { getArtistImage, getNpcDisplayName, NPC_ARTIST_NAMES } from '../constants';

const randInt = (min: number, max: number) => Math.floor(min + Math.random() * (max - min + 1));

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '') || 'artist';

const makeSvgAvatar = (label: string, bg: string, fg: string = '#ffffff'): string => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="${bg}"/><text x="48" y="54" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="${label.length > 4 ? 18 : 24}" fill="${fg}">${label}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const POPBASE_IG_AVATAR = makeSvgAvatar('PB', '#0a0a0a', '#ff4d8d');
export const RIAA_IG_AVATAR = makeSvgAvatar('RIAA', '#0a1f66', '#ffffff');
export const COACHELLA_IG_AVATAR = makeSvgAvatar('COACH', '#d97757', '#fff8e7');
export const GRAMMY_IG_AVATAR = makeSvgAvatar('★', '#111111', '#d4af37');

export const formatIgDateLabel = (postDate: GameDate, currentDate: GameDate): string => {
    const weeksAgo = (currentDate.year * 52 + currentDate.week) - (postDate.year * 52 + postDate.week);
    if (weeksAgo <= 0) return '1 day ago';
    if (weeksAgo === 1) return '6 days ago';
    if (weeksAgo < 4) return `${weeksAgo} weeks ago`;
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const totalDays = Math.min(364, Math.max(0, (postDate.week - 1) * 7 + ((postDate.day || 1) - 1)));
    const monthName = months[Math.min(11, Math.floor(totalDays / 30.4))];
    const dayNum = Math.max(1, Math.min(28, Math.floor(totalDays % 30.4) + 1));
    return `${monthName} ${dayNum}`;
};

interface GenerateFeedParams {
    artistName: string;
    artistImage: string;
    artistData: ArtistData;
    date: GameDate;
    xPosts: XPost[];
    xUsers: XUser[];
    npcs: NpcSong[];
    npcImages?: Record<string, string>;
}

/**
 * Picks a song (either from player's released songs or NPC catalog) for music attachment on fan/celebrity IG posts.
 */
function pickAttachedSong(
    artistName: string,
    artistData: ArtistData,
    npcs: NpcSong[],
    preferPlayer: boolean
): { artist: string; title: string; explicit?: boolean } | null {
    const releasedSongs = (artistData.songs || []).filter(s => s.isReleased && !s.isTakenDown);
    if (preferPlayer && releasedSongs.length > 0) {
        const s = releasedSongs[Math.floor(Math.random() * releasedSongs.length)];
        return { artist: artistName, title: s.title, explicit: s.explicit };
    }
    if (npcs.length > 0 && Math.random() < 0.7) {
        const n = npcs[Math.floor(Math.random() * Math.min(60, npcs.length))];
        return { artist: n.artist, title: n.title, explicit: Math.random() < 0.45 };
    }
    if (releasedSongs.length > 0) {
        const s = releasedSongs[Math.floor(Math.random() * releasedSongs.length)];
        return { artist: artistName, title: s.title, explicit: s.explicit };
    }
    return null;
}

/**
 * Converts notable Y/Twitter posts (Coachella, Grammys, festivals, RIAA certifications, Pop Base, TMZ, fan buzz)
 * into Instagram Homepage feed items so IG mirrors everything happening on Y.
 */
export function convertXPostsToInstagramItems(params: {
    xPosts: XPost[];
    xUsers: XUser[];
    artistName: string;
    artistImage: string;
    artistData: ArtistData;
    date: GameDate;
    npcs: NpcSong[];
}): InstagramFeedPostItem[] {
    const { xPosts, xUsers, artistName, artistImage, artistData, date, npcs } = params;
    const userMap = new Map(xUsers.map(u => [u.id, u]));
    const artistSlug = slugify(artistName);
    const items: InstagramFeedPostItem[] = [];
    const seen = new Set<string>();

    const recent = [...xPosts]
        .filter(p => {
            if (!p?.content && !p?.image) return false;
            const wkDiff = (date.year * 52 + date.week) - (p.date.year * 52 + p.date.week);
            return wkDiff >= 0 && wkDiff <= 6;
        })
        .slice(0, 28);

    for (const post of recent) {
        const author = userMap.get(post.authorId);
        const content = post.content || '';
        const lower = content.toLowerCase();
        const isPopBase = post.authorId === 'popbase' || lower.includes('pop base');
        const isRiaa = lower.includes('riaa') || lower.includes('certified gold') || lower.includes('certified platinum') || lower.includes('certified diamond');
        const isCoachella = lower.includes('coachella');
        const isFestival = isCoachella || lower.includes('lollapalooza') || lower.includes('rolling loud') || lower.includes('glastonbury') || lower.includes('lineup');
        const isAwards = lower.includes('gramay') || lower.includes('grammy') || lower.includes('vma') || lower.includes('ama') || lower.includes('brit') || lower.includes('oscar') || lower.includes('nominee');
        const isNews = isPopBase || post.authorId === 'popcrave' || post.authorId === 'tmz' || post.authorId === 'chartdata' || isRiaa || isFestival || isAwards;

        const key = `${post.authorId}_${content.slice(0, 48)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        if (!isNews && !post.image && !lower.includes(artistName.toLowerCase())) continue;

        let handle = author?.username || (isPopBase ? 'popbase' : 'musicupdates');
        let name = author?.name || (isPopBase ? 'Pop Base' : 'Music Updates');
        let avatar = author?.avatar || (isPopBase ? POPBASE_IG_AVATAR : artistImage);
        let posterType: InstagramFeedPostItem['posterType'] = 'default';
        let posterMeta: InstagramFeedPostItem['posterMeta'] = undefined;
        let collabWith: string | undefined = undefined;
        let imageUrl = post.image || artistImage;
        let verified = Boolean(author?.isVerified || isPopBase || isNews);

        if (isRiaa) {
            handle = 'riaa_awards';
            name = 'RIAA';
            avatar = RIAA_IG_AVATAR;
            collabWith = artistSlug;
            posterType = 'riaa';
            const certLevel = lower.includes('diamond')
                ? 'DIAMOND'
                : lower.includes('platinum')
                    ? 'PLATINUM'
                    : 'GOLD';
            const matchingRelease = (artistData.releases || []).find(r => lower.includes(r.title.toLowerCase()));
            const matchingSong = (artistData.songs || []).find(s => lower.includes(s.title.toLowerCase()));
            imageUrl = matchingRelease?.coverArt || matchingSong?.coverArt || post.image || artistImage;
            posterMeta = {
                artistName,
                title: matchingRelease?.title || matchingSong?.title || content.slice(0, 42),
                certLevel,
                subtitle: `RIAA CERTIFIED ${certLevel}`,
            };
        } else if (isCoachella) {
            handle = 'coachella';
            name = 'Coachella';
            avatar = COACHELLA_IG_AVATAR;
            posterType = 'coachella';
            const sampleNpcs = NPC_ARTIST_NAMES.slice(0, 12).map(n => getNpcDisplayName(n));
            const lineup = artistName ? [artistName, ...sampleNpcs] : sampleNpcs;
            posterMeta = {
                title: 'COACHELLA',
                year: date.year,
                lineup,
            };
        } else if (isFestival) {
            handle = 'festivalupdates';
            name = 'Festival Updates';
            avatar = COACHELLA_IG_AVATAR;
            posterType = 'coachella';
            const sampleNpcs = NPC_ARTIST_NAMES.slice(4, 16).map(n => getNpcDisplayName(n));
            posterMeta = {
                title: lower.includes('rolling loud') ? 'ROLLING LOUD' : lower.includes('lollapalooza') ? 'LOLLAPALOOZA' : 'FESTIVAL',
                year: date.year,
                lineup: [artistName, ...sampleNpcs],
            };
        } else if (isAwards) {
            handle = lower.includes('vma') ? 'vmas' : lower.includes('ama') ? 'amas' : 'recordingacademy';
            name = lower.includes('vma') ? 'VMAs' : lower.includes('ama') ? 'AMAs' : 'GRAMAYs';
            avatar = GRAMMY_IG_AVATAR;
            posterType = 'awards';
            posterMeta = {
                title: name,
                subtitle: content.slice(0, 90),
                year: date.year,
                artistName,
            };
        } else if (isPopBase) {
            handle = 'popbase';
            name = 'Pop Base';
            avatar = POPBASE_IG_AVATAR;
            posterType = post.image ? 'default' : 'popbase';
            posterMeta = !post.image
                ? {
                      title: 'POP BASE',
                      subtitle: content,
                  }
                : undefined;
        }

        const song = !isRiaa && !isCoachella && Math.random() < 0.35
            ? pickAttachedSong(artistName, artistData, npcs, Math.random() < 0.5)
            : null;

        const baseLikes = Math.max(850, Math.floor((post.likes || 4500) * 0.65));
        items.push({
            id: `igx_${post.id}`,
            accountHandle: handle.replace(/^@/, '').toLowerCase(),
            accountName: name,
            accountAvatar: avatar,
            isVerified: verified,
            isFanAccount: !isNews && !author?.isPlayer,
            fanTargetArtist: !isNews ? artistName : undefined,
            collabWith,
            songArtist: song?.artist,
            songTitle: song?.title,
            songExplicit: song?.explicit,
            caption: content,
            imageUrl,
            imageUrls: [imageUrl],
            posterType,
            posterMeta,
            likes: baseLikes,
            comments: Math.max(12, Math.floor(baseLikes * 0.035)),
            reposts: Math.max(8, Math.floor((post.retweets || baseLikes * 0.08) * 0.5)),
            shares: Math.max(15, Math.floor(baseLikes * 0.06)),
            date: post.date,
            source: isPopBase ? 'popbase' : 'xpost',
        });
    }

    return items;
}

/**
 * Generates a fresh weekly batch of Instagram Homepage posts (fan clubs, product promo,
 * celebrity lifestyle posts with player/NPC songs, Coachella/Grammys/RIAA highlights).
 */
export function generateWeeklyInstagramFeed(params: GenerateFeedParams): InstagramFeedPostItem[] {
    const { artistName, artistImage, artistData, date, xPosts, xUsers, npcs, npcImages } = params;
    const slug = slugify(artistName);
    const fanCentralHandle = `${slug}central`;
    const fanClubHandle = `${slug}club`;
    const releasedSongs = (artistData.songs || []).filter(s => s.isReleased && !s.isTakenDown);
    const releases = (artistData.releases || []).filter(r =>
        r.songIds.some(id => releasedSongs.some(s => s.id === id))
    );
    const merch = artistData.merch || [];
    const businesses = artistData.businesses || [];
    const popScale = Math.max(1, (artistData.popularity || 20) / 25);
    const newItems: InstagramFeedPostItem[] = [];

    // 1. Sync recent Y/Twitter posts (Coachella, Grammys, RIAA, Pop Base, etc.)
    const syncedX = convertXPostsToInstagramItems({
        xPosts,
        xUsers,
        artistName,
        artistImage,
        artistData,
        date,
        npcs,
    });
    newItems.push(...syncedX.slice(0, 8));

    // 2. Fan club promoting player's latest release (matches IMG_3165)
    if (releases.length > 0) {
        const rel = releases[Math.floor(Math.random() * releases.length)];
        const song = pickAttachedSong(artistName, artistData, npcs, true);
        const likes = Math.floor(randInt(1200, 14000) * popScale);
        newItems.push({
            id: `ig_fanrel_${date.year}_${date.week}_${rel.id}`,
            accountHandle: fanCentralHandle,
            accountName: `${artistName.toUpperCase()} CENTRAL`,
            accountAvatar: artistImage,
            isVerified: true,
            isFanAccount: true,
            fanTargetArtist: artistName,
            collabWith: '3 others',
            songArtist: song?.artist,
            songTitle: song?.title,
            songExplicit: song?.explicit,
            caption: `now presenting... '${rel.title}' by @${slug} 🎶🔥 out now on all platforms! drop your favorite track below 👇`,
            imageUrl: rel.coverArt || artistImage,
            imageUrls: [rel.coverArt || artistImage],
            posterType: 'default',
            likes,
            comments: Math.floor(likes * 0.024),
            reposts: Math.floor(likes * 0.06),
            shares: Math.floor(likes * 0.04),
            date,
            source: 'weekly',
        });
    }

    // 3. Fan posting image promoting player's products (merch or business product!)
    const allBizProducts = businesses.flatMap(b =>
        (b.products || []).map(p => ({ ...p, brandName: b.name, brandId: b.id, brandLogo: b.logoUrl }))
    );
    if (allBizProducts.length > 0) {
        const prod = allBizProducts[Math.floor(Math.random() * allBizProducts.length)];
        const song = pickAttachedSong(artistName, artistData, npcs, Math.random() < 0.6);
        const likes = Math.floor(randInt(900, 18000) * popScale);
        newItems.push({
            id: `ig_fanprod_${date.year}_${date.week}_${prod.id}`,
            accountHandle: fanClubHandle,
            accountName: `${artistName} Club`,
            accountAvatar: artistImage,
            isVerified: false,
            isFanAccount: true,
            fanTargetArtist: artistName,
            songArtist: song?.artist,
            songTitle: song?.title,
            songExplicit: song?.explicit,
            caption: `just got my ${prod.name} from @${slugify(prod.brandName)} and i'm obsessed 😍✨ @${slug} really never misses #${slugify(prod.brandName)}`,
            imageUrl: prod.imageUrl || prod.brandLogo || artistImage,
            imageUrls: [prod.imageUrl || prod.brandLogo || artistImage],
            posterType: 'product',
            posterMeta: {
                title: prod.name,
                subtitle: prod.brandName,
                price: prod.price ? `$${prod.price}` : undefined,
                badgeText: 'FAN FAVORITE',
            },
            likes,
            comments: Math.floor(likes * 0.032),
            reposts: Math.floor(likes * 0.05),
            shares: Math.floor(likes * 0.08),
            date,
            source: 'weekly',
            relatedProductId: prod.id,
        });
    } else if (merch.length > 0) {
        const item = merch[Math.floor(Math.random() * merch.length)];
        const song = pickAttachedSong(artistName, artistData, npcs, Math.random() < 0.65);
        const likes = Math.floor(randInt(800, 12000) * popScale);
        newItems.push({
            id: `ig_fanmerch_${date.year}_${date.week}_${item.id}`,
            accountHandle: fanClubHandle,
            accountName: `${artistName} Club`,
            accountAvatar: artistImage,
            isVerified: false,
            isFanAccount: true,
            fanTargetArtist: artistName,
            songArtist: song?.artist,
            songTitle: song?.title,
            songExplicit: song?.explicit,
            caption: `my ${item.name} finally arrived!! literally haven't taken it off all week 😭💜 link in @${slug}'s bio`,
            imageUrl: item.image || artistImage,
            imageUrls: [item.image || artistImage],
            posterType: 'product',
            posterMeta: {
                title: item.name,
                subtitle: `${artistName} Official Store`,
                price: item.price ? `$${item.price}` : undefined,
                badgeText: item.type.toUpperCase(),
            },
            likes,
            comments: Math.floor(likes * 0.03),
            reposts: Math.floor(likes * 0.045),
            shares: Math.floor(likes * 0.07),
            date,
            source: 'weekly',
            relatedProductId: item.id,
        });
    }

    // 4. NPC Celebrity post using either an NPC song or the player's song (matches IMG_3168 / IMG_3167)
    const npcPool = NPC_ARTIST_NAMES.slice(0, 40).map(n => getNpcDisplayName(n));
    if (npcPool.length > 0) {
        const chosenNpc = npcPool[Math.floor(Math.random() * npcPool.length)];
        const npcAvatar = getArtistImage(chosenNpc, npcImages?.[chosenNpc]);
        const song = pickAttachedSong(artistName, artistData, npcs, Math.random() < 0.4);
        const likes = randInt(18000, 480000);
        const captions = [
            `on repeat all week 🎧✨`,
            `late night studio vibes. new era loading...`,
            `backstage energy unmatched tonight 💫`,
            `who's ready for tour?? comment your city 👇`,
            `this song has me in a chokehold rn 🔥`,
        ];
        newItems.push({
            id: `ig_npc_${date.year}_${date.week}_${slugify(chosenNpc)}`,
            accountHandle: slugify(chosenNpc),
            accountName: chosenNpc,
            accountAvatar: npcAvatar,
            isVerified: true,
            songArtist: song?.artist,
            songTitle: song?.title,
            songExplicit: song?.explicit,
            caption: captions[Math.floor(Math.random() * captions.length)],
            imageUrl: npcAvatar,
            imageUrls: [npcAvatar],
            posterType: 'default',
            likes,
            comments: Math.floor(likes * 0.014),
            reposts: Math.floor(likes * 0.04),
            shares: Math.floor(likes * 0.05),
            date,
            source: 'weekly',
        });
    }

    // 5. Fan account photo edit / appreciation post (with player or NPC song!)
    const extraSong = pickAttachedSong(artistName, artistData, npcs, true);
    const fanLikes = Math.floor(randInt(1500, 22000) * popScale);
    newItems.push({
        id: `ig_fanedit_${date.year}_${date.week}`,
        accountHandle: `${slug}daily`,
        accountName: `${artistName} Daily`,
        accountAvatar: artistImage,
        isVerified: true,
        isFanAccount: true,
        fanTargetArtist: artistName,
        songArtist: extraSong?.artist,
        songTitle: extraSong?.title,
        songExplicit: extraSong?.explicit,
        caption: `no one is doing it like @${slug} right now 👑✨ favorite era hands down!`,
        imageUrl: artistImage,
        imageUrls: [artistImage],
        posterType: 'default',
        likes: fanLikes,
        comments: Math.floor(fanLikes * 0.02),
        reposts: Math.floor(fanLikes * 0.05),
        shares: Math.floor(fanLikes * 0.04),
        date,
        source: 'weekly',
    });

    // 6. Seasonal / Annual Coachella or Awards spotlight if none were synced from X
    const hasCoachella = newItems.some(i => i.posterType === 'coachella');
    if (!hasCoachella && date.week >= 1 && date.week <= 15) {
        const sampleNpcs = NPC_ARTIST_NAMES.slice(0, 14).map(n => getNpcDisplayName(n));
        const cStatus = artistData.coachella?.status;
        const inLineup = Boolean(cStatus && ['headliner', 'mid', 'small', 'opener'].includes(cStatus));
        newItems.push({
            id: `ig_coachella_spot_${date.year}`,
            accountHandle: 'coachella',
            accountName: 'Coachella',
            accountAvatar: COACHELLA_IG_AVATAR,
            isVerified: true,
            caption: `The return to the desert ✨ Coachella ${date.year} lineup is here! Passes on sale Friday at 12pm PT.`,
            posterType: 'coachella',
            posterMeta: {
                title: 'COACHELLA',
                year: date.year,
                lineup: inLineup ? [artistName, ...sampleNpcs] : sampleNpcs,
            },
            likes: randInt(950000, 2400000),
            comments: randInt(28000, 62000),
            reposts: randInt(95000, 190000),
            shares: randInt(420000, 910000),
            date,
            source: 'weekly',
        });
    }

    return newItems;
}

/**
 * Helper for creating a Pop Base post when the player toggles their main Instagram account to private.
 */
export function buildPopBasePrivacyPosts(artistName: string, artistImage: string, date: GameDate) {
    const content = `${artistName} has made their Instagram account private.`;
    const xPost: XPost = {
        id: crypto.randomUUID(),
        authorId: 'popbase',
        content,
        image: artistImage,
        likes: randInt(45000, 240000),
        retweets: randInt(12000, 68000),
        views: randInt(1200000, 6500000),
        date,
    };
    const igPost: InstagramFeedPostItem = {
        id: `ig_pb_priv_${crypto.randomUUID()}`,
        accountHandle: 'popbase',
        accountName: 'Pop Base',
        accountAvatar: POPBASE_IG_AVATAR,
        isVerified: true,
        caption: `${artistName} has made their Instagram account private. Fans are speculating a new era or announcement could be on the way 👀🔒`,
        imageUrl: artistImage,
        imageUrls: [artistImage],
        posterType: 'popbase',
        posterMeta: {
            title: 'POP BASE',
            subtitle: content,
        },
        likes: randInt(62000, 285000),
        comments: randInt(2800, 14500),
        reposts: randInt(8200, 31000),
        shares: randInt(14000, 48000),
        date,
        source: 'popbase',
    };
    return { xPost, igPost };
}

/**
 * Helper for creating a Pop Base post when fans expose the player's secret Spam IG account.
 */
export function buildSpamExposedPosts(artistName: string, spamUsername: string, spamAvatar: string, date: GameDate) {
    const content = `Fans have allegedly discovered ${artistName}'s secret private spam Instagram account (@${spamUsername}) 👀`;
    const xPost: XPost = {
        id: crypto.randomUUID(),
        authorId: 'popbase',
        content,
        image: spamAvatar,
        likes: randInt(68000, 310000),
        retweets: randInt(18000, 82000),
        views: randInt(2000000, 8500000),
        date,
    };
    const igPost: InstagramFeedPostItem = {
        id: `ig_pb_spam_${crypto.randomUUID()}`,
        accountHandle: 'popbase',
        accountName: 'Pop Base',
        accountAvatar: POPBASE_IG_AVATAR,
        isVerified: true,
        caption: `TEA: Fans have allegedly figured out ${artistName}'s secret spam Instagram account (@${spamUsername}) after spotting clues from their posting activity 👀☕`,
        imageUrl: spamAvatar,
        imageUrls: [spamAvatar],
        posterType: 'popbase',
        posterMeta: {
            title: 'POP BASE',
            subtitle: content,
        },
        likes: randInt(75000, 320000),
        comments: randInt(4200, 19000),
        reposts: randInt(11000, 42000),
        shares: randInt(18000, 62000),
        date,
        source: 'popbase',
    };
    return { xPost, igPost };
}

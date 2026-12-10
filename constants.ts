
import { Label, Manager, SecurityTeam, TalentAgency } from './types';
import { ArtistData } from './types';

export const INITIAL_MONEY = 100000;

export const GENRES = ['Pop', 'Hip Hop', 'R&B', 'Rock', 'Electronic', 'Indie', 'Country', 'Christmas', 'K-Pop', 'Latin', 'Afrobeats', 'Reggae'];
export const SUBGENRES = ['None', 'Teen Pop Boyband', 'Ringtone Rap', 'Electro-Pop', 'EDM', 'Festival', 'Trap', 'Alt-Pop', 'Singer-Songwriter'];


export const STUDIOS = [
    { name: 'Voice Memos', cost: 0, qualityRange: [1, 5] },
    { name: 'Bedroom Studio', cost: 5000, qualityRange: [10, 50] },
    { name: 'Local Studio', cost: 20000, qualityRange: [30, 70] },
    { name: 'Pro Studio', cost: 80000, qualityRange: [50, 90] },
    { name: 'Legendary Studio', cost: 250000, qualityRange: [70, 100] },
];

export const REVIEW_COST = 1000;

export const REVIEWER_NAMES = [
    'Jianna Dominguez',
    'Marcus Finch',
    'Corinne Bailey',
    'Leo Valdez',
    'Simone Dubois',
    'Rich Juzwiak',
    'Elena Petrova',
    'Samir Gupta'
];

// YouTube Constants
export const VIDEO_COSTS = {
    'Visualizer': 5000,
    'Lyric Video': 15000,
    'Music Video': 50000,
    'Custom': 2500,
};

export const SUBSCRIBER_THRESHOLD_STORE = 500000;
export const SUBSCRIBER_THRESHOLD_VERIFIED = 1000000;
export const VIEWS_THRESHOLD_VERIFIED = 10000000;

// Merch Constants
export const MERCH_PRODUCT_LIMIT = 500;

// Economy Constants
export const STREAM_INCOME_MULTIPLIER = 0.004; // $0.004 per stream
export const VIEW_INCOME_MULTIPLIER = 0.001; // $0.001 per view
export const CATALOG_VALUE_MULTIPLIER = 0.5; // Catalog is worth $0.50 per total stream

export const TIER_LEVELS: { [key in Label['tier']]: number } = {
    'Low': 1,
    'Mid-Low': 2,
    'Mid-high': 3,
    'Top': 4,
};


// Promotion Constants
export const getPromotionPackages = (year: number) => {
    const packages: any = {
        song: [],
        video: [],
        resurgence: []
    };

    // --- SONG PROMOTIONS ---
    
    // Core physical/radio era
    if (year < 2010) {
        packages.song.push({ name: 'Street Team Flyers', weeklyCost: 500, boost: 1.2, description: 'Pay kids to hand out flyers and bootlegs at shows.', requiredTier: 'Low' });
        packages.song.push({ name: 'Radio Payola', weeklyCost: 15000, boost: 3.0, description: 'Under-the-table money to ensure spins.', requiredTier: 'Mid-Low' });
    }

    if (year >= 2003 && year < 2012) {
        packages.song.push({ name: 'MySpace Profile Blast', weeklyCost: 2500, boost: 1.8, description: 'Message blast local scene kids to put your song on their profile.', requiredTier: 'Low' });
    }

    if (year >= 2012) {
        packages.song.push({ name: 'Algorithmic Placement', weeklyCost: 10000, boost: 2.0, description: 'Guaranteed streaming playlist placement.', requiredTier: 'Low' });
    }

    if (year >= 2010 && year < 2020) {
        packages.song.push({ name: 'Y PR Beef', weeklyCost: 40000, boost: 3.5, description: 'Manufacture a beef online to drive song streams.', requiredTier: 'Mid-high' });
    }

    if (year >= 2018) {
        packages.song.push({ name: 'TocTic Dance Challenge', weeklyCost: 80000, boost: 5.0, description: 'Pay influencers to make your hook go viral.', requiredTier: 'Mid-high' });
    }

    // Modern super-tier
    packages.song.push({ name: 'Industry Plant Initiative', weeklyCost: 150000, boost: 8.0, description: 'The label covers the world with your face.', requiredTier: 'Top' });

    // --- VIDEO PROMOTIONS ---
    if (year < 2010) {
        packages.video.push({ name: 'MTV TRL Manipulation', weeklyCost: 20000, boost: 3.0, description: 'Pay kids to call in to request the video hourly.' });
    } else {
        packages.video.push({ name: 'Homepage Hijack', weeklyCost: 8000, boost: 2.0, description: 'Front page video placement.' });
        packages.video.push({ name: 'Algorithmic Manipulation', weeklyCost: 25000, boost: 3.5, description: 'Force your video into the recommendation engine.' });
        packages.video.push({ name: 'Bot Farm Boost', weeklyCost: 100000, boost: 8.0, description: 'Simulate viral engagement with our network.' });
    }
    
    // --- RESURGENCE ---
    packages.resurgence.push({ name: 'Memory Machine', weeklyCost: 31250, boost: 10, description: 'Revive a classic with a modern "organic" trend.' });
    if (year >= 2018) {
        packages.resurgence.push({ name: 'TocTic Sound Rebirth', weeklyCost: 150000, boost: 40, description: 'Your old acoustic bridge becomes the #1 global trend.' });
    } else {
        packages.resurgence.push({ name: 'Feature Film Sync', weeklyCost: 125000, boost: 25, description: 'Get your old song featured in a blockbuster teen drama.' });
    }

    return packages;
};

// Spotify Constants
export const PLAYLIST_PITCH_COST = 5000;
export const PLAYLIST_PITCH_SUCCESS_RATE = 0.5; // 50%
export const PLAYLIST_BOOST_MULTIPLIER = 1.2;
export const PLAYLIST_BOOST_WEEKS = 2;


// Chart Constants
export const NPC_ARTIST_NAMES = [
    'Zara Larsson', 'Taylor Swift', 'Ariana Grande', 'Billie Eilish', 'The Weeknd', 'Drake', 
    'Justin Bieber', 'Ed Sheeran', 'Beyoncé', 'Rihanna', 'Adele', 
    'Post Malone', 'Dua Lipa', 'Olivia Rodrigo', 'Harry Styles', 'Bad Bunny',
    'Kendrick Lamar', 'J. Cole', 'Travis Scott', 'Doja Cat', 'SZA',
    'Lana Del Rey', 'Frank Ocean', 'Tyler, the Creator', 'Lil Nas X', 'Cardi B',
    'Nicki Minaj', 'Megan Thee Stallion', 'Kanye West', 'Jay-Z', 'Eminem',
    'Lady Gaga', 'Bruno Mars', 'Miley Cyrus', 'Selena Gomez', 'Demi Lovato',
    'Shawn Mendes', 'Camila Cabello', 'Halsey', 'Lorde', 'Charli XCX',
    'Coldplay', 'Imagine Dragons', 'Maroon 5', 'OneRepublic', 'Arctic Monkeys',
    'The 1975', 'Tame Impala', 'Glass Animals', 'FINNEAS', 'Jack Harlow',
    'Sabrina Carpenter', 'Tate McRae', 'Chappell Roan', 'Ice Spice', '21 Savage',
    'Future', 'Metro Boomin',
    // Country Artists
    'Ella Langley', 'Riley Green', 'Morgan Wallen', 'Luke Combs', 'Zach Bryan',
    'Kacey Musgraves', 'Chris Stapleton', 'Lainey Wilson', 'Jelly Roll', 'Bailey Zimmerman',
    'Shaboozey', 'Tyler Childers', 'Cody Johnson', 'Megan Moroney', 'Kane Brown',
    'Carrie Underwood', 'Dolly Parton', 'Johnny Cash', 'Shania Twain',
    'Peso Pluma', 'Karol G', 'Shakira', 'Rauw Alejandro', 'Anitta',
    // Added for more collaboration options
    // Female Rappers
    'Latto', 'GloRilla', 'Sexyy Red', 'Coi Leray', 'Flo Milli',
    'Charlie Puth', 'Katy Perry', 'Troye Sivan', 'ZAYN', 'Conan Gray', 'Kesha',
    'Playboi Carti', 'Lil Uzi Vert', 'Young Thug', 'A$AP Rocky', 'Lil Yachty', 
    'Pop Smoke', 'Juice WRLD', 'Gunna', 'Lil Baby',
    // K-Pop Artists
    'BTS', 'BLACKPINK', 'NewJeans', 'Stray Kids', 'TWICE', 'SEVENTEEN', 'LE SSERAFIM', '(G)I-DLE', 'Jungkook', 'Jennie', 'Lisa', 'aespa',
    // Latin Artists
    'J Balvin', 'Maluma', 'Rosalía', 'Feid', 'Myke Towers', 'Young Miko', 'Ozuna', 'Bizarrap',
    // Electronic Artists
    'Calvin Harris', 'David Guetta', 'Skrillex', 'Diplo', 'Zedd', 'Martin Garrix',
    // Reggae Artists
    'Bob Marley', 'Sean Paul', 'Koffee', 'Shaggy', 'Popcaan',
    // Afrobeats Artists
    'Burna Boy', 'Wizkid', 'Davido', 'Rema', 'Tems', 'Asake', 'Omah Lay',
    // Indie Artists
    
    // Additional Hall of Fame & Core Pop/Hip-Hop/Rock NPCs
    'AC/DC', 'Missy Elliott', 'Christina Aguilera', 'Snoop Dogg', 'Mariah Carey',
];

export const NPC_ARTIST_GENRES: Record<string, string> = {
    'AC/DC': 'Rock', 'Missy Elliott': 'Hip Hop', 'Christina Aguilera': 'Pop', 'Snoop Dogg': 'Hip Hop', 'Mariah Carey': 'R&B',
    'Zara Larsson': 'Pop', 'Taylor Swift': 'Pop', 'Ariana Grande': 'Pop', 'Billie Eilish': 'Pop', 'The Weeknd': 'Pop', 'Drake': 'Hip Hop', 
    'Justin Bieber': 'Pop', 'Ed Sheeran': 'Pop', 'Beyoncé': 'R&B', 'Rihanna': 'Pop', 'Adele': 'Pop', 
    'Post Malone': 'Hip Hop', 'Dua Lipa': 'Pop', 'Olivia Rodrigo': 'Pop', 'Harry Styles': 'Pop', 'Bad Bunny': 'Latin',
    'Kendrick Lamar': 'Hip Hop', 'J. Cole': 'Hip Hop', 'Travis Scott': 'Hip Hop', 'Doja Cat': 'Hip Hop', 'SZA': 'R&B',
    'Lana Del Rey': 'Indie', 'Frank Ocean': 'R&B', 'Tyler, the Creator': 'Hip Hop', 'Lil Nas X': 'Hip Hop', 'Cardi B': 'Hip Hop',
    'Nicki Minaj': 'Hip Hop', 'Megan Thee Stallion': 'Hip Hop', 'Kanye West': 'Hip Hop', 'Jay-Z': 'Hip Hop', 'Eminem': 'Hip Hop',
    'Lady Gaga': 'Pop', 'Bruno Mars': 'Pop', 'Miley Cyrus': 'Pop', 'Selena Gomez': 'Pop', 'Demi Lovato': 'Pop',
    'Shawn Mendes': 'Pop', 'Camila Cabello': 'Pop', 'Halsey': 'Pop', 'Lorde': 'Indie', 'Charli XCX': 'Pop',
    'Coldplay': 'Rock', 'Imagine Dragons': 'Rock', 'Maroon 5': 'Pop', 'OneRepublic': 'Pop', 'Arctic Monkeys': 'Rock',
    'The 1975': 'Rock', 'Tame Impala': 'Indie', 'Glass Animals': 'Indie', 'FINNEAS': 'Indie', 'Jack Harlow': 'Hip Hop',
    'Sabrina Carpenter': 'Pop', 'Tate McRae': 'Pop', 'Chappell Roan': 'Pop', 'Ice Spice': 'Hip Hop', '21 Savage': 'Hip Hop',
    'Future': 'Hip Hop', 'Metro Boomin': 'Hip Hop',
    'Ella Langley': 'Country', 'Riley Green': 'Country', 'Morgan Wallen': 'Country', 'Luke Combs': 'Country', 'Zach Bryan': 'Country',
    'Kacey Musgraves': 'Country', 'Chris Stapleton': 'Country', 'Lainey Wilson': 'Country', 'Jelly Roll': 'Country',
    'Bailey Zimmerman': 'Country', 'Shaboozey': 'Country', 'Tyler Childers': 'Country', 'Cody Johnson': 'Country',
    'Megan Moroney': 'Country', 'Kane Brown': 'Country', 'Carrie Underwood': 'Country', 'Dolly Parton': 'Country',
    'Johnny Cash': 'Country', 'Shania Twain': 'Country',
    'Peso Pluma': 'Latin', 'Karol G': 'Latin', 'Shakira': 'Latin', 'Rauw Alejandro': 'Latin', 'Anitta': 'Latin',
    'Latto': 'Hip Hop', 'GloRilla': 'Hip Hop', 'Sexyy Red': 'Hip Hop', 'Coi Leray': 'Hip Hop', 'Flo Milli': 'Hip Hop',
    'Charlie Puth': 'Pop', 'Katy Perry': 'Pop', 'Troye Sivan': 'Pop', 'ZAYN': 'Pop', 'Conan Gray': 'Pop', 'Kesha': 'Pop',
    'Playboi Carti': 'Hip Hop', 'Lil Uzi Vert': 'Hip Hop', 'Young Thug': 'Hip Hop', 'A$AP Rocky': 'Hip Hop', 'Lil Yachty': 'Hip Hop',
    'Pop Smoke': 'Hip Hop', 'Juice WRLD': 'Hip Hop', 'Gunna': 'Hip Hop', 'Lil Baby': 'Hip Hop',
    'BTS': 'K-Pop', 'BLACKPINK': 'K-Pop', 'NewJeans': 'K-Pop', 'Stray Kids': 'K-Pop', 'TWICE': 'K-Pop', 'SEVENTEEN': 'K-Pop', 'LE SSERAFIM': 'K-Pop', '(G)I-DLE': 'K-Pop', 'Jungkook': 'K-Pop', 'Jennie': 'K-Pop', 'Lisa': 'K-Pop', 'aespa': 'K-Pop',
    'J Balvin': 'Latin', 'Maluma': 'Latin', 'Rosalía': 'Latin', 'Feid': 'Latin', 'Myke Towers': 'Latin', 'Young Miko': 'Latin', 'Ozuna': 'Latin', 'Bizarrap': 'Latin',
    'Calvin Harris': 'Electronic', 'David Guetta': 'Electronic', 'Skrillex': 'Electronic', 'Diplo': 'Electronic', 'Zedd': 'Electronic', 'Martin Garrix': 'Electronic',
    'Bob Marley': 'Reggae', 'Sean Paul': 'Reggae', 'Koffee': 'Reggae', 'Shaggy': 'Reggae', 'Popcaan': 'Reggae',
    'Burna Boy': 'Afrobeats', 'Wizkid': 'Afrobeats', 'Davido': 'Afrobeats', 'Rema': 'Afrobeats', 'Tems': 'Afrobeats', 'Asake': 'Afrobeats', 'Omah Lay': 'Afrobeats',
    
};
export const NPC_SONG_ADJECTIVES = ['Golden', 'Ordinary', 'What I', 'Your', 'Midnight', 'Electric', 'Fading', 'Broken', 'Summer', 'Winter', 'Lost', 'Found', 'Starlight', 'City', 'Velvet', 'Crystal', 'Silent', 'Cosmic', 'Wild', 'Sweet', 'Bitter'];
export const NPC_SONG_NOUNS = ['Idol', 'Want', 'Dreams', 'Rain', 'Lights', 'Hearts', 'Echoes', 'Sky', 'Moon', 'Sun', 'Stars', 'Ocean', 'River', 'Memories', 'Secrets', 'Lies', 'Truth', 'Flames', 'Sparks', 'Ghosts'];
export const NPC_COVER_ART = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMCUiIHkyPSIxMDAlIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3R5bGU9InN0b3AtY29sb3I6I2NjY2NjYztzdG9wLW9wYWNpdHk6MSIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojOTk5OTk5O3N0b3Atb3BhY2l0eToxIiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9InVybCgjZykiIC8+CiAgPHRleHQgeD0iNTAlIiB5PSI1NCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0iIzAwMCI+YmlsbGJvYXJkPC90ZXh0Pgo8L3N2Zz4=';


// Record Label Constants
export const LABELS: Label[] = [
    {
        "id": "umg",
        "name": "UMG",
        "tier": "Top",
        "logo": "/labels/umg.svg",
        "promotionMultiplier": 2,
        "creativeControl": 80,
        "minQuality": 68,
        "streamRequirement": 1000000000,
        "youtubeChannel": {
            "name": "Universal Music Group",
            "handle": "@universalmusicgroup",
            "subscribers": 58000000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "interscope",
        "name": "Interscope Records",
        "tier": "Mid-high",
        "logo": "/labels/interscope.svg",
        "promotionMultiplier": 1.7,
        "creativeControl": 70,
        "minQuality": 60,
        "streamRequirement": 750000000
    },
    {
        "id": "republic",
        "name": "Republic Records",
        "tier": "Mid-high",
        "logo": "/labels/republic.svg",
        "promotionMultiplier": 1.5,
        "creativeControl": 60,
        "minQuality": 50,
        "streamRequirement": 500000000
    },
    {
        "id": "columbia",
        "name": "Columbia Records",
        "tier": "Mid-Low",
        "logo": "/labels/columbia.svg",
        "promotionMultiplier": 1.4,
        "creativeControl": 50,
        "minQuality": 45,
        "streamRequirement": 275000000,
        "youtubeChannel": {
            "name": "Columbia Records",
            "handle": "@columbiarecords",
            "subscribers": 12500000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "rca",
        "name": "RCA Records",
        "tier": "Mid-Low",
        "logo": "/labels/rca.svg",
        "promotionMultiplier": 1.2,
        "creativeControl": 40,
        "minQuality": 40,
        "streamRequirement": 200000000
    },
    {
        "id": "atlantic",
        "name": "Atlantic Records",
        "tier": "Mid-Low",
        "logo": "/labels/atlantic.svg",
        "promotionMultiplier": 1.15,
        "creativeControl": 30,
        "minQuality": 30,
        "streamRequirement": 50000000
    },
    {
        "id": "epic",
        "name": "Epic Records",
        "tier": "Low",
        "logo": "/labels/epic.svg",
        "promotionMultiplier": 1.12,
        "creativeControl": 25,
        "minQuality": 20,
        "streamRequirement": 10000000,
        "youtubeChannel": {
            "name": "Epic Records",
            "handle": "@epicrecords",
            "subscribers": 9200000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "island",
        "name": "Island Records",
        "tier": "Low",
        "logo": "/labels/island.svg",
        "promotionMultiplier": 1.1,
        "creativeControl": 20,
        "minQuality": 0,
        "streamRequirement": 1000000,
        "youtubeChannel": {
            "name": "Island Records",
            "handle": "@islandrecords",
            "subscribers": 5100000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "quality_control",
        "name": "Quality Control Music",
        "tier": "Mid-high",
        "logo": "/labels/quality_control.jpg",
        "promotionMultiplier": 1.6,
        "creativeControl": 65,
        "minQuality": 70,
        "streamRequirement": 0,
        "contractType": "petty"
    },
    {
        "id": "tde",
        "name": "Top Dawg Entertainment",
        "tier": "Top",
        "logo": "/labels/tde.webp",
        "promotionMultiplier": 1.8,
        "creativeControl": 85,
        "minQuality": 70,
        "streamRequirement": 0,
        "contractType": "petty"
    },
    {
        "id": "roc_nation",
        "name": "Roc Nation",
        "tier": "Top",
        "logo": "/labels/roc_nation.svg",
        "promotionMultiplier": 1.9,
        "creativeControl": 80,
        "minQuality": 70,
        "streamRequirement": 0,
        "contractType": "petty"
    },
    {
        "id": "def_jam",
        "name": "Def Jam Recordings",
        "tier": "Mid-high",
        "logo": "/labels/def_jam.svg",
        "promotionMultiplier": 1.6,
        "creativeControl": 65,
        "minQuality": 50,
        "streamRequirement": 350000000
    },
    {
        "id": "bad_boy",
        "name": "Bad Boy Records",
        "tier": "Mid-Low",
        "logo": "/labels/bad_boy.png",
        "promotionMultiplier": 1.3,
        "creativeControl": 60,
        "minQuality": 40,
        "streamRequirement": 10000,
        "activeFromYear": 1998,
        "activeUntilYear": 2013
    },
    {
        "id": "polydor",
        "name": "Polydor Records",
        "tier": "Mid-Low",
        "logo": "/labels/polydor.svg",
        "promotionMultiplier": 1.2,
        "creativeControl": 50,
        "minQuality": 40,
        "streamRequirement": 0,
        "activeFromYear": 2013
    },
    {
        "id": "nice_life",
        "name": "Nice Life",
        "tier": "Low",
        "logo": "/labels/nice_life.jpg",
        "promotionMultiplier": 1.1,
        "creativeControl": 80,
        "minQuality": 30,
        "streamRequirement": 0,
        "activeFromYear": 2018,
        "isDistributionOnly": true
    },
    {
        "id": "sony",
        "name": "Sony Music",
        "tier": "Top",
        "logo": "/labels/sony.svg",
        "promotionMultiplier": 2,
        "creativeControl": 75,
        "minQuality": 65,
        "streamRequirement": 5000000000
    },
    {
        "id": "capitol",
        "name": "Capitol Records",
        "tier": "Mid-Low",
        "logo": "/labels/capitol.svg",
        "promotionMultiplier": 1.3,
        "creativeControl": 55,
        "minQuality": 45,
        "streamRequirement": 1000000
    },
    {
        "id": "motown",
        "name": "Motown Records",
        "tier": "Low",
        "logo": "/labels/motown.svg",
        "promotionMultiplier": 1.1,
        "creativeControl": 40,
        "minQuality": 30,
        "streamRequirement": 0
    },
    {
        "id": "geffen",
        "name": "Geffen Records",
        "tier": "Mid-Low",
        "logo": "/labels/geffen.svg",
        "promotionMultiplier": 1.4,
        "creativeControl": 60,
        "minQuality": 40,
        "streamRequirement": 3000000
    },
    {
        "id": "empire",
        "name": "EMPIRE",
        "tier": "Low",
        "logo": "/labels/empire.svg",
        "promotionMultiplier": 1.15,
        "creativeControl": 90,
        "minQuality": 25,
        "streamRequirement": 0,
        "isDistributionOnly": true
    },
    {
        "id": "virgin",
        "name": "Virgin Music Group",
        "tier": "Low",
        "logo": "/labels/virgin.svg",
        "promotionMultiplier": 1.2,
        "creativeControl": 50,
        "minQuality": 30,
        "streamRequirement": 0
    }
];

export const CUSTOM_LABEL_TIERS = {
    'Indie': { cost: 50000, promotionMultiplier: 1.1, requiredStreams: 0 },
    'Mid': { cost: 500000, promotionMultiplier: 1.35, requiredStreams: 100_000_000 },
    'High': { cost: 1000000, promotionMultiplier: 1.75, requiredStreams: 350_000_000 },
};

// Tour Constants
export const TOUR_TIER_REQUIREMENTS: { [key: string]: number } = {
    'Small Halls': 20,
    'Large Halls': 40,
    'Arenas': 60,
    'Stadiums': 80,
};

export const TOUR_TICKET_PRICE_SUGGESTIONS: { [key: string]: number } = {
    'Small Halls': 25,
    'Large Halls': 45,
    'Arenas': 75,
    'Stadiums': 120,
};

export const TOUR_TIER_CONFIG = {
    'Small Halls': {
        tiers: [1] as (1 | 2 | 3)[],
        minPopularity: 20,
        description: 'Intimate clubs & historic halls (Cap: 300 - 2,600)'
    },
    'Large Halls': {
        tiers: [1, 2] as (1 | 2 | 3)[],
        minPopularity: 40,
        description: 'Theatres & large ballrooms (Cap: 2,000 - 9,500)'
    },
    'Arenas': {
        tiers: [1, 2, 3] as (1 | 2 | 3)[],
        minPopularity: 60,
        description: 'Major sports arenas & coliseums (Cap: 11,000 - 23,500)'
    },
    'Stadiums': {
        tiers: [1, 2, 3] as (1 | 2 | 3)[],
        minPopularity: 80,
        description: 'World-class open-air & domed stadiums (Cap: 39,000 - 87,000+)'
    }
};

export const TIER_BASE_SELLOUT_PRICES: Record<1 | 2 | 3, number> = {
    1: 750,
    2: 500,
    3: 300,
};

// Calculates artist tour rating: Popularity (50%), Hype (40%), Public Image (10%)
export const calculateTourPower = (popularity: number = 0, hype: number = 0, publicImage: number = 50): number => {
    return (popularity * 0.50) + (hype * 0.40) + (publicImage * 0.10);
};

// Calculates max price where tour can fully sell out
export const calculateMaxSelloutPrice = (
    tier: 1 | 2 | 3,
    popularity: number = 0,
    hype: number = 0,
    publicImage: number = 50
): number => {
    const power = calculateTourPower(popularity, hype, publicImage);
    const powerRatio = Math.max(0.01, power / 100);
    const basePrice = TIER_BASE_SELLOUT_PRICES[tier] || 300;
    return Math.max(10, Math.round(basePrice * powerRatio));
};

// Calculates sellout ratio: 1.0 if ticketPrice <= maxSelloutPrice, lower as price rises
export const calculateTourSelloutRatio = (
    ticketPrice: number,
    tier: 1 | 2 | 3,
    popularity: number = 0,
    hype: number = 0,
    publicImage: number = 50
): number => {
    const maxPrice = calculateMaxSelloutPrice(tier, popularity, hype, publicImage);
    if (ticketPrice <= maxPrice) {
        return 1.0; // Fully sells out!
    }
    // Anything above that wouldn't sell out and the higher the worse it doesn't sell
    const ratio = maxPrice / ticketPrice;
    return Math.max(0.05, Math.min(0.98, Math.pow(ratio, 1.4)));
};

export const VENUES = {
    'Small Halls': [
        { name: 'The Roxy', city: 'Los Angeles', capacity: 500, region: 'North America' }, { name: 'The Bowery Ballroom', city: 'New York', capacity: 575, region: 'North America' }, { name: 'The Independent', city: 'San Francisco', capacity: 500, region: 'North America' }, { name: 'Lincoln Hall', city: 'Chicago', capacity: 500, region: 'North America' }, { name: 'The Masquerade', city: 'Atlanta', capacity: 1000, region: 'North America' },
        { name: 'The Fillmore', city: 'San Francisco', capacity: 1315, region: 'North America' }, { name: '9:30 Club', city: 'Washington D.C.', capacity: 1200, region: 'North America' }, { name: 'First Avenue', city: 'Minneapolis', capacity: 1550, region: 'North America' }, { name: 'The Showbox', city: 'Seattle', capacity: 1150, region: 'North America' }, { name: "Stubb's BBQ", city: 'Austin', capacity: 1800, region: 'North America' },
        { name: 'The Fonda Theatre', city: 'Los Angeles', capacity: 1200, region: 'North America' }, { name: 'Brooklyn Steel', city: 'Brooklyn', capacity: 1800, region: 'North America' }, { name: 'Paradise Rock Club', city: 'Boston', capacity: 933, region: 'North America' }, { name: 'The Metro', city: 'Chicago', capacity: 1100, region: 'North America' }, { name: 'Ogden Theatre', city: 'Denver', capacity: 1600, region: 'North America' },
        { name: 'The Tabernacle', city: 'Atlanta', capacity: 2600, region: 'North America' }, { name: 'House of Blues', city: 'New Orleans', capacity: 843, region: 'North America' }, { name: 'The Wiltern', city: 'Los Angeles', capacity: 1850, region: 'North America' }, { name: "King Tut's Wah Wah Hut", city: 'Glasgow', capacity: 300, region: 'Europe' }, { name: 'The Troubadour', city: 'London', capacity: 550, region: 'Europe' },
        { name: 'Soweto Theatre', city: 'Johannesburg', capacity: 450, region: 'Africa' }, { name: 'Rolling Stone', city: 'Seoul', capacity: 800, region: 'Asia' }, { name: 'Anghami Lab', city: 'Riyadh', capacity: 400, region: 'Middle East' }
    ],
    'Large Halls': [
        { name: 'Hollywood Palladium', city: 'Los Angeles', capacity: 3700, region: 'North America' }, { name: 'Hammerstein Ballroom', city: 'New York', capacity: 3500, region: 'North America' }, { name: 'Aragon Ballroom', city: 'Chicago', capacity: 5000, region: 'North America' }, { name: 'The Anthem', city: 'Washington D.C.', capacity: 6000, region: 'North America' }, { name: 'Ryman Auditorium', city: 'Nashville', capacity: 2362, region: 'North America' },
        { name: 'Radio City Music Hall', city: 'New York', capacity: 6015, region: 'North America' }, { name: 'Greek Theatre', city: 'Los Angeles', capacity: 5870, region: 'North America' }, { name: 'Red Rocks Amphitheatre', city: 'Morrison', capacity: 9525, region: 'North America' }, { name: 'Bill Graham Civic Auditorium', city: 'San Francisco', capacity: 8500, region: 'North America' }, { name: 'The Met', city: 'Philadelphia', capacity: 3500, region: 'North America' },
        { name: 'O2 Academy Brixton', city: 'London', capacity: 4921, region: 'Europe' }, { name: 'Eventim Apollo', city: 'London', capacity: 5300, region: 'Europe' }, { name: "L'Olympia", city: 'Paris', capacity: 2000, region: 'Europe' }, { name: 'Massey Hall', city: 'Toronto', capacity: 2752, region: 'North America' }, { name: 'Fox Theater', city: 'Oakland', capacity: 2800, region: 'North America' },
        { name: 'The Chicago Theatre', city: 'Chicago', capacity: 3600, region: 'North America' }, { name: 'The Armory', city: 'Minneapolis', capacity: 8400, region: 'North America' }, { name: 'ACL Live at The Moody Theater', city: 'Austin', capacity: 2750, region: 'North America' }, { name: 'WaMu Theater', city: 'Seattle', capacity: 7000, region: 'North America' }, { name: 'The Fillmore', city: 'Detroit', capacity: 2900, region: 'North America' },
        { name: 'Dubai Opera', city: 'Dubai', capacity: 2000, region: 'Middle East' }, { name: 'Zepp DiverCity', city: 'Tokyo', capacity: 2500, region: 'Asia' }, { name: 'Grand Arena', city: 'Cape Town', capacity: 5000, region: 'Africa' }
    ],
    'Arenas': [

{ name: "Madison Square Garden", city: "New York", capacity: 19500, region: "North America" },
{ name: "Staples Center", city: "Los Angeles", capacity: 20000, region: "North America" },
{ name: "United Center", city: "Chicago", capacity: 23500, region: "North America" },
{ name: "Wells Fargo Center", city: "Philadelphia", capacity: 21000, region: "North America" },
{ name: "TD Garden", city: "Boston", capacity: 19580, region: "North America" },
{ name: "State Farm Arena", city: "Atlanta", capacity: 21000, region: "North America" },
{ name: "American Airlines Center", city: "Dallas", capacity: 20000, region: "North America" },
{ name: "Chase Center", city: "San Francisco", capacity: 18064, region: "North America" },
{ name: "O2 Arena", city: "London", capacity: 20000, region: "Europe" },
{ name: "Accor Arena", city: "Paris", capacity: 20300, region: "Europe" },
{ name: "Lanxess Arena", city: "Cologne", capacity: 20000, region: "Europe" },
{ name: "Mercedes-Benz Arena", city: "Berlin", capacity: 17000, region: "Europe" },
{ name: "Ziggo Dome", city: "Amsterdam", capacity: 17000, region: "Europe" },
{ name: "O2 Arena Prague", city: "Prague", capacity: 18000, region: "Europe" },
{ name: "Wiener Stadthalle", city: "Vienna", capacity: 16152, region: "Europe" },
{ name: "Palau Sant Jordi", city: "Barcelona", capacity: 17000, region: "Europe" },
{ name: "Wizink Center", city: "Madrid", capacity: 17453, region: "Europe" },
{ name: "Jeunesse Arena", city: "Rio de Janeiro", capacity: 18000, region: "South America" },
{ name: "Allianz Parque", city: "Sao Paulo", capacity: 43713, region: "South America" }, // Wait, this is a stadium, but maybe arena size configuration
{ name: "Movistar Arena", city: "Santiago", capacity: 15000, region: "South America" },
{ name: "Movistar Arena", city: "Buenos Aires", capacity: 15000, region: "South America" },
{ name: "Movistar Arena", city: "Bogota", capacity: 14000, region: "South America" },
{ name: "Saitama Super Arena", city: "Saitama", capacity: 36500, region: "Asia" },
{ name: "Yokohama Arena", city: "Yokohama", capacity: 17000, region: "Asia" },
{ name: "KSPO Dome", city: "Seoul", capacity: 15000, region: "Asia" },
{ name: "Impact Arena", city: "Bangkok", capacity: 11000, region: "Asia" },
{ name: "Philippine Arena", city: "Bulacan", capacity: 51898, region: "Asia" }, // Huge arena
{ name: "Mall of Asia Arena", city: "Manila", capacity: 15000, region: "Asia" },
{ name: "Singapore Indoor Stadium", city: "Singapore", capacity: 12000, region: "Asia" },
{ name: "Coca-Cola Arena", city: "Dubai", capacity: 17000, region: "Middle East" },
,
        { name: 'Madison Square Garden', city: 'New York', capacity: 20000, region: 'North America' }, { name: 'The Forum', city: 'Los Angeles', capacity: 17500, region: 'North America' }, { name: 'United Center', city: 'Chicago', capacity: 23500, region: 'North America' }, { name: 'American Airlines Arena', city: 'Miami', capacity: 21000, region: 'North America' }, { name: 'The O2', city: 'London', capacity: 20000, region: 'Europe' },
        { name: 'Crypto.com Arena', city: 'Los Angeles', capacity: 19067, region: 'North America' }, { name: 'Barclays Center', city: 'Brooklyn', capacity: 17732, region: 'North America' }, { name: 'Scotiabank Arena', city: 'Toronto', capacity: 19800, region: 'North America' }, { name: 'Lanxess Arena', city: 'Cologne', capacity: 20000, region: 'Europe' }, { name: 'Accor Arena', city: 'Paris', capacity: 20300, region: 'Europe' },
        { name: '3Arena', city: 'Dublin', capacity: 13000, region: 'Europe' }, { name: 'Rod Laver Arena', city: 'Melbourne', capacity: 14820, region: 'Oceania' }, { name: 'Qudos Bank Arena', city: 'Sydney', capacity: 21032, region: 'Oceania' }, { name: 'TD Garden', city: 'Boston', capacity: 19580, region: 'North America' }, { name: 'Capital One Arena', city: 'Washington D.C.', capacity: 20356, region: 'North America' },
        { name: 'American Airlines Center', city: 'Dallas', capacity: 20000, region: 'North America' }, { name: 'State Farm Arena', city: 'Atlanta', capacity: 21000, region: 'North America' }, { name: 'Wells Fargo Center', city: 'Philadelphia', capacity: 21000, region: 'North America' }, { name: 'Chase Center', city: 'San Francisco', capacity: 18064, region: 'North America' }, { name: 'Climate Pledge Arena', city: 'Seattle', capacity: 18100, region: 'North America' },
        { name: 'Coca-Cola Arena', city: 'Dubai', capacity: 17000, region: 'Middle East' }, { name: 'Gocheok Sky Dome', city: 'Seoul', capacity: 16744, region: 'Asia' }, { name: 'Ticketpro Dome', city: 'Johannesburg', capacity: 20000, region: 'Africa' }
    ],
    'Stadiums': [

{ name: "Estadio Nacional", city: "Lima", capacity: 50000, region: "South America" },
{ name: "Estadio Monumental U", city: "Lima", capacity: 80000, region: "South America" },
{ name: "Estadio Monumental", city: "Buenos Aires", capacity: 84567, region: "South America" },
{ name: "Estadio Unico de La Plata", city: "La Plata", capacity: 53000, region: "South America" },
{ name: "Estadio Nacional", city: "Santiago", capacity: 48665, region: "South America" },
{ name: "Estadio El Campin", city: "Bogota", capacity: 39000, region: "South America" },
{ name: "Estadio Atanasio Girardot", city: "Medellin", capacity: 40043, region: "South America" },
{ name: "Estadio Azteca", city: "Mexico City", capacity: 87523, region: "North America" },
{ name: "Foro Sol", city: "Mexico City", capacity: 65000, region: "North America" },
{ name: "Estadio BBVA", city: "Monterrey", capacity: 51000, region: "North America" },
{ name: "Estadio Akron", city: "Guadalajara", capacity: 49850, region: "North America" },
{ name: "Rogers Centre", city: "Toronto", capacity: 49282, region: "North America" },
{ name: "BC Place", city: "Vancouver", capacity: 54500, region: "North America" },
{ name: "Commonwealth Stadium", city: "Edmonton", capacity: 56302, region: "North America" },
{ name: "Olympic Stadium", city: "Montreal", capacity: 56040, region: "North America" },
{ name: "Lumen Field", city: "Seattle", capacity: 68740, region: "North America" },
{ name: "Levi's Stadium", city: "Santa Clara", capacity: 68500, region: "North America" },
{ name: "Rose Bowl", city: "Pasadena", capacity: 92542, region: "North America" },
{ name: "SoFi Stadium", city: "Inglewood", capacity: 70240, region: "North America" },
{ name: "Allegiant Stadium", city: "Las Vegas", capacity: 65000, region: "North America" },
{ name: "State Farm Stadium", city: "Glendale", capacity: 63400, region: "North America" },
{ name: "AT&T Stadium", city: "Arlington", capacity: 80000, region: "North America" },
{ name: "NRG Stadium", city: "Houston", capacity: 72220, region: "North America" },
{ name: "Caesars Superdome", city: "New Orleans", capacity: 73208, region: "North America" },
{ name: "Mercedes-Benz Stadium", city: "Atlanta", capacity: 71000, region: "North America" },
{ name: "Hard Rock Stadium", city: "Miami Gardens", capacity: 64767, region: "North America" },
{ name: "Raymond James Stadium", city: "Tampa", capacity: 65890, region: "North America" },
{ name: "Bank of America Stadium", city: "Charlotte", capacity: 74867, region: "North America" },
{ name: "Nissan Stadium", city: "Nashville", capacity: 69143, region: "North America" },
{ name: "Soldier Field", city: "Chicago", capacity: 61500, region: "North America" },
{ name: "Ford Field", city: "Detroit", capacity: 65000, region: "North America" },
{ name: "Lucas Oil Stadium", city: "Indianapolis", capacity: 67000, region: "North America" },
{ name: "Paycor Stadium", city: "Cincinnati", capacity: 65515, region: "North America" },
{ name: "Cleveland Browns Stadium", city: "Cleveland", capacity: 67431, region: "North America" },
{ name: "Acrisure Stadium", city: "Pittsburgh", capacity: 68400, region: "North America" },
{ name: "Lincoln Financial Field", city: "Philadelphia", capacity: 69796, region: "North America" },
{ name: "MetLife Stadium", city: "East Rutherford", capacity: 82500, region: "North America" },
{ name: "Gillette Stadium", city: "Foxborough", capacity: 65878, region: "North America" },
{ name: "Wembley Stadium", city: "London", capacity: 90000, region: "Europe" },
{ name: "Tottenham Hotspur Stadium", city: "London", capacity: 62850, region: "Europe" },
{ name: "London Stadium", city: "London", capacity: 60000, region: "Europe" },
{ name: "Principality Stadium", city: "Cardiff", capacity: 74500, region: "Europe" },
{ name: "Murrayfield Stadium", city: "Edinburgh", capacity: 67144, region: "Europe" },
{ name: "Aviva Stadium", city: "Dublin", capacity: 51700, region: "Europe" },
{ name: "Croke Park", city: "Dublin", capacity: 82300, region: "Europe" },
{ name: "Stade de France", city: "Paris", capacity: 80698, region: "Europe" },
{ name: "Groupama Stadium", city: "Lyon", capacity: 59186, region: "Europe" },
{ name: "Orange Vélodrome", city: "Marseille", capacity: 67394, region: "Europe" },
{ name: "Olympiastadion", city: "Berlin", capacity: 74475, region: "Europe" },
{ name: "Olympiastadion", city: "Munich", capacity: 69250, region: "Europe" },
{ name: "Allianz Arena", city: "Munich", capacity: 75024, region: "Europe" },
{ name: "Deutsche Bank Park", city: "Frankfurt", capacity: 51500, region: "Europe" },
{ name: "Merkur Spiel-Arena", city: "Dusseldorf", capacity: 54600, region: "Europe" },
{ name: "RheinEnergieStadion", city: "Cologne", capacity: 50000, region: "Europe" },
{ name: "Volksparkstadion", city: "Hamburg", capacity: 57000, region: "Europe" },
{ name: "Johan Cruyff Arena", city: "Amsterdam", capacity: 55500, region: "Europe" },
{ name: "Koning Boudewijnstadion", city: "Brussels", capacity: 50093, region: "Europe" },
{ name: "San Siro", city: "Milan", capacity: 75923, region: "Europe" },
{ name: "Stadio Olimpico", city: "Rome", capacity: 70634, region: "Europe" },
{ name: "Santiago Bernabéu", city: "Madrid", capacity: 81044, region: "Europe" },
{ name: "Estadio Metropolitano", city: "Madrid", capacity: 70460, region: "Europe" },
{ name: "Camp Nou", city: "Barcelona", capacity: 99354, region: "Europe" },
{ name: "Estadi Olímpic Lluís Companys", city: "Barcelona", capacity: 55926, region: "Europe" },
{ name: "PGE Narodowy", city: "Warsaw", capacity: 58145, region: "Europe" },
{ name: "Friends Arena", city: "Stockholm", capacity: 50622, region: "Europe" },
{ name: "Ullevi", city: "Gothenburg", capacity: 43000, region: "Europe" },
{ name: "Telenor Arena", city: "Oslo", capacity: 25000, region: "Europe" }, // technically an arena but acts as stadium
{ name: "Parken", city: "Copenhagen", capacity: 38065, region: "Europe" },
{ name: "Luzhniki Stadium", city: "Moscow", capacity: 81000, region: "Europe" },
{ name: "Tokyo Dome", city: "Tokyo", capacity: 55000, region: "Asia" },
{ name: "Ajinomoto Stadium", city: "Tokyo", capacity: 49970, region: "Asia" },
{ name: "Nissan Stadium", city: "Yokohama", capacity: 72327, region: "Asia" },
{ name: "Yanai Stadium", city: "Osaka", capacity: 47000, region: "Asia" },
{ name: "Kyocera Dome", city: "Osaka", capacity: 36477, region: "Asia" },
{ name: "Mizuho Stadium", city: "Nagoya", capacity: 27000, region: "Asia" },
{ name: "Fukuoka PayPay Dome", city: "Fukuoka", capacity: 38561, region: "Asia" },
{ name: "Sapporo Dome", city: "Sapporo", capacity: 41484, region: "Asia" },
{ name: "Seoul Olympic Stadium", city: "Seoul", capacity: 69950, region: "Asia" },
{ name: "Seoul World Cup Stadium", city: "Seoul", capacity: 66704, region: "Asia" },
{ name: "Gocheok Sky Dome", city: "Seoul", capacity: 16744, region: "Asia" }, // smaller but often stadium acts play here
{ name: "National Stadium", city: "Beijing", capacity: 80000, region: "Asia" },
{ name: "Shanghai Stadium", city: "Shanghai", capacity: 56842, region: "Asia" },
{ name: "Hong Kong Stadium", city: "Hong Kong", capacity: 40000, region: "Asia" },
{ name: "Taipei Dome", city: "Taipei", capacity: 40000, region: "Asia" },
{ name: "National Stadium", city: "Kaohsiung", capacity: 55000, region: "Asia" },
{ name: "Rajamangala Stadium", city: "Bangkok", capacity: 51552, region: "Asia" },
{ name: "National Stadium", city: "Bukit Jalil", capacity: 87411, region: "Asia" },
{ name: "Gelora Bung Karno Stadium", city: "Jakarta", capacity: 77193, region: "Asia" },
{ name: "Philippine Sports Stadium", city: "Bocaue", capacity: 25000, region: "Asia" },
{ name: "Singapore National Stadium", city: "Singapore", capacity: 55000, region: "Asia" },
{ name: "DY Patil Stadium", city: "Mumbai", capacity: 55000, region: "Asia" },
{ name: "Jawaharlal Nehru Stadium", city: "Delhi", capacity: 60000, region: "Asia" },
{ name: "King Fahd International Stadium", city: "Riyadh", capacity: 68000, region: "Middle East" },
{ name: "Lusail Stadium", city: "Lusail", capacity: 88966, region: "Middle East" },
{ name: "Zayed Sports City Stadium", city: "Abu Dhabi", capacity: 45000, region: "Middle East" },
{ name: "FNB Stadium", city: "Johannesburg", capacity: 94736, region: "Africa" },
{ name: "Cape Town Stadium", city: "Cape Town", capacity: 55000, region: "Africa" },
{ name: "Moses Mabhida Stadium", city: "Durban", capacity: 54000, region: "Africa" },
{ name: "Cairo International Stadium", city: "Cairo", capacity: 75000, region: "Africa" },
{ name: "MCG", city: "Melbourne", capacity: 100024, region: "Oceania" },
{ name: "Marvel Stadium", city: "Melbourne", capacity: 53359, region: "Oceania" },
{ name: "Accor Stadium", city: "Sydney", capacity: 83500, region: "Oceania" },
{ name: "Allianz Stadium", city: "Sydney", capacity: 42500, region: "Oceania" },
{ name: "Suncorp Stadium", city: "Brisbane", capacity: 52500, region: "Oceania" },
{ name: "Optus Stadium", city: "Perth", capacity: 60000, region: "Oceania" },
{ name: "Adelaide Oval", city: "Adelaide", capacity: 53583, region: "Oceania" },
{ name: "Eden Park", city: "Auckland", capacity: 50000, region: "Oceania" }
,
        { name: 'SoFi Stadium', city: 'Los Angeles', capacity: 70000, region: 'North America' }, { name: 'MetLife Stadium', city: 'New York', capacity: 82500, region: 'North America' }, { name: 'Wembley Stadium', city: 'London', capacity: 90000, region: 'Europe' }, { name: 'AT&T Stadium', city: 'Dallas', capacity: 80000, region: 'North America' }, { name: 'Mercedes-Benz Stadium', city: 'Atlanta', capacity: 71000, region: 'North America' },
        { name: 'Rose Bowl', city: 'Pasadena', capacity: 92542, region: 'North America' }, { name: 'Soldier Field', city: 'Chicago', capacity: 61500, region: 'North America' }, { name: 'Gillette Stadium', city: 'Foxborough', capacity: 65878, region: 'North America' }, { name: 'Lincoln Financial Field', city: 'Philadelphia', capacity: 69796, region: 'North America' }, { name: "Levi's Stadium", city: 'Santa Clara', capacity: 68500, region: 'North America' },
        { name: 'NRG Stadium', city: 'Houston', capacity: 72220, region: 'North America' }, { name: 'Hard Rock Stadium', city: 'Miami', capacity: 64767, region: 'North America' }, { name: 'Estadio Azteca', city: 'Mexico City', capacity: 87523, region: 'North America' }, { name: 'Maracanã Stadium', city: 'Rio de Janeiro', capacity: 78838, region: 'South America' }, { name: 'Stade de France', city: 'Paris', capacity: 80698, region: 'Europe' },
        { name: 'Allianz Arena', city: 'Munich', capacity: 75024, region: 'Europe' }, { name: 'Tokyo Dome', city: 'Tokyo', capacity: 55000, region: 'Asia' }, { name: 'Anfield', city: 'Liverpool', capacity: 61000, region: 'Europe' }, { name: 'Old Trafford', city: 'Manchester', capacity: 74310, region: 'Europe' }, { name: 'Melbourne Cricket Ground', city: 'Melbourne', capacity: 100024, region: 'Oceania' },
        { name: 'King Fahd International Stadium', city: 'Riyadh', capacity: 68000, region: 'Middle East' }, { name: 'National Stadium', city: 'Singapore', capacity: 55000, region: 'Asia' }, { name: 'FNB Stadium', city: 'Johannesburg', capacity: 94000, region: 'Africa' }
    ],
};

// Business Constants
export const MANAGERS: Manager[] = [
    { id: 'm1', name: 'Tara Keys', bio: 'Sweet but serious during business', yearlyCost: 150000, popularityBoost: 2, autoGigsPerWeek: 1, unlocksTier: 5 },
    { id: 'm2', name: 'Leanna Almanzar', bio: 'An experienced hand who knows everybody and gets things done efficiently.', yearlyCost: 500000, popularityBoost: 5, autoGigsPerWeek: 2, unlocksTier: 6 },
    { id: 'm3', name: 'OJ Kingston', bio: "Fierce negotiator who doesn't take no for an answer, bringing you to the top.", yearlyCost: 2000000, popularityBoost: 10, autoGigsPerWeek: 3, unlocksTier: 7 },
];

export const SECURITY_TEAMS: SecurityTeam[] = [
    { id: 's1', name: 'Mall Cop Security', weeklyCost: 5000, leakProtection: 0.75 },
    { id: 's2', name: 'Ex-Cop Bodyguards', weeklyCost: 25000, leakProtection: 0.40 },
    { id: 's3', name: 'Elite Private Security', weeklyCost: 100000, leakProtection: 0.10 },
];

export const GIGS = [
    { name: 'Open Mic Night', description: 'Perform at a local coffee shop.', cashRange: [100, 500], hype: 2, isAvailable: (state: ArtistData) => true, requirements: 'None' },
    { name: 'Local Bar Show', description: 'A proper gig at a downtown bar.', cashRange: [500, 2000], hype: 5, isAvailable: (state: ArtistData) => state.songs.some(s => s.isReleased), requirements: 'Requires 1+ released song' },
    { name: 'Opening Act', description: 'Open for an established local band.', cashRange: [2000, 5000], hype: 10, isAvailable: (state: ArtistData) => state.songs.filter(s => s.isReleased).length >= 3 && state.monthlyListeners > 10000, requirements: '3+ released songs & 10K listeners' },
    { name: 'Headlining Small Venue', description: 'Your own show at a 200-cap venue.', cashRange: [5000, 15000], hype: 15, isAvailable: (state: ArtistData) => state.releases.some(r => r.type === 'EP' || r.type === 'Album') && state.monthlyListeners > 50000, requirements: 'EP/Album & 50K listeners' },
    { name: 'College Music Festival', description: 'Headline a university music fest.', cashRange: [20000, 50000], hype: 20, isAvailable: (state: ArtistData) => state.manager && MANAGERS.find(m => m.id === state.manager!.id)!.unlocksTier >= 5, requirements: 'Requires a Tier 1 Manager' },
    { name: 'Late Night Show Performance', description: 'Perform on a major late-night TV show.', cashRange: [50000, 100000], hype: 35, isAvailable: (state: ArtistData) => state.manager && MANAGERS.find(m => m.id === state.manager!.id)!.unlocksTier >= 6, requirements: 'Requires a Tier 2 Manager' },
    { name: 'Major Festival Slot', description: 'Perform at a world-renowned festival like Coachella.', cashRange: [150000, 400000], hype: 60, isAvailable: (state: ArtistData) => state.manager && MANAGERS.find(m => m.id === state.manager!.id)!.unlocksTier >= 7, requirements: 'Requires a Tier 3 Manager' },
];

export const TALENT_AGENCIES: TalentAgency[] = [
    { id: 'ta_boutique', name: 'Boutique Talent Agency', feePercent: 25, minPopularity: 0, minSkill: 0, perks: ['Entry-level auditions', 'Voice acting & indie projects'] },
    { id: 'ta3', name: 'United Talent Agency (UTA)', feePercent: 20, minPopularity: 30, minSkill: 20, perks: ['Indie movies', 'TV guest star roles', 'Cable drama auditions'] },
    { id: 'ta2', name: 'William Morris Endeavor (WME)', feePercent: 15, minPopularity: 55, minSkill: 40, perks: ['Major TV Series', 'Studio comedies & dramas', 'Press junket placement'] },
    { id: 'ta1', name: 'Creative Artists Agency (CAA)', feePercent: 10, minPopularity: 80, minSkill: 65, perks: ['A-List Blockbusters', 'Racro-bait lead roles', 'Top pay & negotiations'] }
];

export const ARTIST_COLOR_PALETTE: string[] = [
  // Reds, Crimsons & Roses
  '#EF4444', '#DC2626', '#991B1B', '#7F1D1D', '#F87171', '#FCA5A5', '#E11D48', '#BE123C', '#881337',
  '#FB7185', '#FDA4AF', '#C9184A', '#FF4D6D', '#A4133C', '#590D22', '#FF758F', '#FFCCD5', '#D62828',
  // Oranges, Corals & Peaches
  '#F97316', '#EA580C', '#C2410C', '#9A3412', '#FB923C', '#FDBA74', '#FF6B6B', '#F4A261', '#E76F51',
  '#FF9F1C', '#FFBF69', '#FB5607', '#E85D04', '#D00000', '#FAA307', '#F28482', '#F5CAC3', '#E07A5F',
  // Yellows, Golds & Ambers
  '#F59E0B', '#D97706', '#B45309', '#78350F', '#FBBF24', '#FDE68A', '#EAB308', '#CA8A04', '#A16207',
  '#FACC15', '#FEF08A', '#FFB703', '#FCBF49', '#E9C46A', '#F9C74F', '#D4A373', '#FAEDCD', '#C9ADA7',
  // Greens, Limes & Emeralds
  '#84CC16', '#65A30D', '#4D7C0F', '#A3E635', '#22C55E', '#16A34A', '#15803D', '#166534', '#4ADE80',
  '#10B981', '#059669', '#047857', '#065F46', '#34D399', '#6EE7B7', '#52B788', '#2D6A4F', '#81B29A',
  // Teals, Cyans & Aquas
  '#14B8A6', '#0D9488', '#0F766E', '#115E59', '#2DD4BF', '#5EEAD4', '#06B6D4', '#0891B2', '#0E7490',
  '#155E75', '#22D3EE', '#67E8F9', '#2A9D8F', '#006D77', '#83C5BE', '#48CAE4', '#90E0EF', '#00B4D8',
  // Blues, Cobalts & Indigos
  '#0EA5E9', '#0284C7', '#0369A1', '#075985', '#38BDF8', '#3B82F6', '#2563EB', '#1D4ED8', '#1E40AF',
  '#60A5FA', '#93C5FD', '#6366F1', '#4F46E5', '#4338CA', '#3730A3', '#818CF8', '#3A86FF', '#1D3557',
  // Purples, Violets & Magentas
  '#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6', '#A78BFA', '#C4B5FD', '#A855F7', '#9333EA', '#7E22CE',
  '#6B21A8', '#C084FC', '#D946EF', '#C026D3', '#A21CAF', '#86198F', '#E879F9', '#7209B7', '#9D4EDD',
  // Pinks, Browns & Neutrals
  '#EC4899', '#DB2777', '#BE185D', '#9D174D', '#F472B6', '#F9A8D4', '#F72585', '#B5179E', '#FF006E',
  '#795548', '#5D4037', '#8D6E63', '#A1887F', '#64748B', '#475569', '#334155', '#94A3B8', '#52525B'
];

export function makeSolidColorDataUrl(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250" viewBox="0 0 250 250"><rect width="250" height="250" fill="${color}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getArtistColorAvatar(artistName?: string): string {
  const raw = (artistName || 'artist').trim().toLowerCase();
  const canonical = (typeof ARTIST_NAME_ALIASES !== 'undefined' && ARTIST_NAME_ALIASES[raw])
    ? ARTIST_NAME_ALIASES[raw].toLowerCase()
    : raw;
  let hash = 2166136261;
  for (let i = 0; i < canonical.length; i++) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = Math.abs(hash) % ARTIST_COLOR_PALETTE.length;
  return makeSolidColorDataUrl(ARTIST_COLOR_PALETTE[idx]);
}

export const NPC_ARTIST_IMAGES: Record<string, string> = {
  "Tyler, the Creator": "",
  "Aretha Franklin": "",
  "Diana Ross": "",
  "Bee Gees": "",
  "The Rolling Stones": "",
  "Eagles": "",
  "Donna Summer": "",
  "David Bowie": "",
  "Elton John": "",
  "Stevie Wonder": "",
  "Fleetwood Mac": "",
  "Queen": "",
  "ABBA": "",
  "Pink Floyd": "",
  "Led Zeppelin": "",
  "Tina Turner": "",
  "Cyndi Lauper": "",
  "Cher": "",
  "Def Leppard": "",
  "AC/DC": "",
  "ACDC": "",
  "Bruce Springsteen": "",
  "U2": "",
  "George Michael": "",
  "Phil Collins": "",
  "Bon Jovi": "",
  "Guns N' Roses": "",
  "Janet Jackson": "",
  "Shania Twain": "",
  "No Doubt": "",
  "Aaliyah": "",
  "Lauryn Hill": "",
  "Pearl Jam": "",
  "Red Hot Chili Peppers": "",
  "Oasis": "",
  "Radiohead": "",
  "Snoop Dogg": "",
  "Snoop Dog": "",
  "snoop dog": "",
  "Destiny's Child": "",
  "Christina Aguilera": "",
  "Kelly Clarkson": "",
  "Avril Lavigne": "",
  "P!nk": "",
  "Justin Timberlake": "",
  "Missy Elliott": "",
  "Missy Elliot": "",
  "missy Elliot": "",
  "Mariah Carey": "",
  "mariah carey": "",
  "Linkin Park": "",
  "Alicia Keys": "",
  "Usher": "",
  "OutKast": "",
  "50 Cent": "",
  "Green Day": "",
  "The Beatles": "",
  "The Beach Boys": "",
  "The Supremes": "",
  "Jimi Hendrix": "",
  "Bob Dylan": "",
  "The Jackson 5": "",
  "Aerosmith": "",
  "The Clash": "",
  "Ramones": "",
  "Blondie": "",
  "Duran Duran": "",
  "The Cure": "",
  "Depeche Mode": "",
  "The Smiths": "",
  "INXS": "",
  "TLC": "",
  "Spice Girls": "",
  "Backstreet Boys": "",
  "NSYNC": "",
  "The Notorious B.I.G.": "",
  "Black Eyed Peas": "",
  "Nelly": "",
  "XXXTENTACION": "",
  "Mac Miller": "",
  "Avicii": "",
  "Amy Winehouse": "",
  "John Lennon": "",
  "Freddie Mercury": "",
  "Chester Bennington": "",
  "Nipsey Hussle": "",
  "Huda Mustafa": "",
  "Sunshine Benzi": "",
  "Stunna Sandy": "",
  "TRIM": "",

  "Charlie Puth": "",
  "Katy Perry": "",
  "Troye Sivan": "",
  "ZAYN": "",
  "Conan Gray": "",
  "Kesha": "",
  "Ke$ha": "",
  "Playboi Carti": "",
  "Lil Uzi Vert": "",
  "Young Thug": "",
  "A$AP Rocky": "",
  "Lil Yachty": "",
  "Pop Smoke": "",
  "Juice WRLD": "",
  "Gunna": "",
  "Lil Baby": "",
  "Zara Larsson": "",
  "Taylor Swift": "",
  "Ariana Grande": "",
  "Billie Eilish": "",
  "The Weeknd": "",
  "Drake": "",
  "Justin Bieber": "",
  "Ed Sheeran": "",
  "Beyoncé": "",
  "Rihanna": "",
  "Adele": "",
  "Post Malone": "",
  "Dua Lipa": "",
  "Olivia Rodrigo": "",
  "Harry Styles": "",
  "Bad Bunny": "",
  "Kendrick Lamar": "",
  "J. Cole": "",
  "Travis Scott": "",
  "Doja Cat": "",
  "SZA": "",
  "Lana Del Rey": "",
  "Frank Ocean": "",
  "Lil Nas X": "",
  "Cardi B": "",
  "Nicki Minaj": "",
  "Megan Thee Stallion": "",
  "Kanye West": "",
  "Jay-Z": "",
  "Eminem": "",
  "Lady Gaga": "",
  "Bruno Mars": "",
  "Miley Cyrus": "",
  "Selena Gomez": "",
  "Demi Lovato": "",
  "Shawn Mendes": "",
  "Camila Cabello": "",
  "Halsey": "",
  "Lorde": "",
  "Charli XCX": "",
  "Coldplay": "",
  "Imagine Dragons": "",
  "Maroon 5": "",
  "OneRepublic": "",
  "Arctic Monkeys": "",
  "The 1975": "",
  "Tame Impala": "",
  "Glass Animals": "",
  "FINNEAS": "",
  "Jack Harlow": "",
  "Sabrina Carpenter": "",
  "Tate McRae": "",
  "Chappell Roan": "",
  "Ice Spice": "",
  "21 Savage": "",
  "Future": "",
  "Metro Boomin": "",
  "Morgan Wallen": "",
  "Luke Combs": "",
  "Zach Bryan": "",
  "Peso Pluma": "",
  "Karol G": "",
  "Shakira": "",
  "Rauw Alejandro": "",
  "Anitta": "",
  "Latto": "",
  "GloRilla": "",
  "Sexyy Red": "",
  "Coi Leray": "",
  "Flo Milli": "",
  "BTS": "",
  "BLACKPINK": "",
  "NewJeans": "",
  "Stray Kids": "",
  "TWICE": "",
  "SEVENTEEN": "",
  "LE SSERAFIM": "",
  "(G)I-DLE": "",
  "Jungkook": "",
  "Jennie": "",
  "Lisa": "",
  "aespa": "",
  "J Balvin": "",
  "Maluma": "",
  "Rosalía": "",
  "Feid": "",
  "Myke Towers": "",
  "Young Miko": "",
  "Ozuna": "",
  "Bizarrap": "",
  "Calvin Harris": "",
  "David Guetta": "",
  "Skrillex": "",
  "Diplo": "",
  "Zedd": "",
  "Martin Garrix": "",
  "Bob Marley": "",
  "Sean Paul": "",
  "Koffee": "",
  "Shaggy": "",
  "Popcaan": "",
  "Burna Boy": "",
  "Wizkid": "",
  "Davido": "",
  "Rema": "",
  "Tems": "",
  "Asake": "",
  "Omah Lay": "",
  "Ella Langley": "",
  "Riley Green": "",
  "Zack Bryan": "",
  "zack bryan": "",
  "Kacey Musgraves": "",
  "Chris Stapleton": "",
  "Lainey Wilson": "",
  "Jelly Roll": "",
  "Bailey Zimmerman": "",
  "Shaboozey": "",
  "Tyler Childers": "",
  "Cody Johnson": "",
  "Megan Moroney": "",
  "Kane Brown": "",
  "Carrie Underwood": "",
  "Dolly Parton": "",
  "Johnny Cash": ""
};
export const NPC_ERAS: Record<string, { start: number, end: number, genre: string, image: string }> = {
  "Tyler, the Creator": {"start":2009,"end":2050,"genre":"Hip Hop","image":""},
  "XXXTENTACION": {"start":2016,"end":2018,"genre":"Hip Hop","image":""},
  "Mac Miller": {"start":2010,"end":2018,"genre":"Hip Hop","image":""},
  "Avicii": {"start":2010,"end":2018,"genre":"Electronic","image":""},
  "Ella Langley": {"start":2021,"end":2050,"genre":"Country","image":""},
  "Riley Green": {"start":2018,"end":2050,"genre":"Country","image":""},
  "Morgan Wallen": {"start":2016,"end":2050,"genre":"Country","image":""},
  "Luke Combs": {"start":2016,"end":2050,"genre":"Country","image":""},
  "Zach Bryan": {"start":2019,"end":2050,"genre":"Country","image":""},
  "Kacey Musgraves": {"start":2012,"end":2050,"genre":"Country","image":""},
  "Chris Stapleton": {"start":2015,"end":2050,"genre":"Country","image":""},
  "Lainey Wilson": {"start":2018,"end":2050,"genre":"Country","image":""},
  "Jelly Roll": {"start":2010,"end":2050,"genre":"Country","image":""},
  "Bailey Zimmerman": {"start":2021,"end":2050,"genre":"Country","image":""},
  "Shaboozey": {"start":2018,"end":2050,"genre":"Country","image":""},
  "Tyler Childers": {"start":2017,"end":2050,"genre":"Country","image":""},
  "Cody Johnson": {"start":2011,"end":2050,"genre":"Country","image":""},
  "Megan Moroney": {"start":2022,"end":2050,"genre":"Country","image":""},
  "Kane Brown": {"start":2015,"end":2050,"genre":"Country","image":""},
  "Carrie Underwood": {"start":2005,"end":2050,"genre":"Country","image":""},
  "Dolly Parton": {"start":1967,"end":2050,"genre":"Country","image":""},
  "Johnny Cash": {"start":1955,"end":2003,"genre":"Country","image":""},
  "Shania Twain": {"start":1993,"end":2050,"genre":"Country","image":""},
  "Amy Winehouse": {"start":2003,"end":2011,"genre":"R&B","image":""},
  "George Michael": {"start":1981,"end":2016,"genre":"Pop","image":""},
  "David Bowie": {"start":1967,"end":2016,"genre":"Rock","image":""},
  "John Lennon": {"start":1960,"end":1980,"genre":"Rock","image":""},
  "Freddie Mercury": {"start":1970,"end":1991,"genre":"Rock","image":""},
  "Chester Bennington": {"start":1996,"end":2017,"genre":"Rock","image":""},
  "Nipsey Hussle": {"start":2008,"end":2019,"genre":"Hip Hop","image":""},
  "Elton John": {"start":1969,"end":2050,"genre":"Pop","image":""},
  "Stevie Wonder": {"start":1962,"end":2050,"genre":"R&B","image":""},
  "Fleetwood Mac": {"start":1967,"end":2022,"genre":"Rock","image":""},
  "Queen": {"start":1970,"end":1991,"genre":"Rock","image":""},
  "ABBA": {"start":1972,"end":2050,"genre":"Pop","image":""},
  "Pink Floyd": {"start":1967,"end":2014,"genre":"Rock","image":""},
  "Led Zeppelin": {"start":1968,"end":1980,"genre":"Rock","image":""},
  "Bruce Springsteen": {"start":1973,"end":2050,"genre":"Rock","image":""},
  "U2": {"start":1980,"end":2050,"genre":"Rock","image":""},
  "Phil Collins": {"start":1981,"end":2050,"genre":"Pop","image":""},
  "Bon Jovi": {"start":1983,"end":2050,"genre":"Rock","image":""},
  "Guns N' Roses": {"start":1987,"end":2050,"genre":"Rock","image":""},
  "Janet Jackson": {"start":1982,"end":2050,"genre":"Pop","image":""},
  "Oasis": {"start":1994,"end":2009,"genre":"Rock","image":""},
  "Radiohead": {"start":1992,"end":2050,"genre":"Rock","image":""},
  "Snoop Dogg": {"start":1992,"end":2050,"genre":"Hip Hop","image":""},
  "Destiny's Child": {"start":1997,"end":2005,"genre":"R&B","image":""},
  "Linkin Park": {"start":2000,"end":2017,"genre":"Rock","image":""},
  "Alicia Keys": {"start":2001,"end":2050,"genre":"R&B","image":""},
  "Usher": {"start":1994,"end":2050,"genre":"R&B","image":""},
  "OutKast": {"start":1994,"end":2006,"genre":"Hip Hop","image":""},
  "50 Cent": {"start":2003,"end":2050,"genre":"Hip Hop","image":""},
  "Green Day": {"start":1994,"end":2050,"genre":"Rock","image":""},

  "Michael Jackson": {
    "start": 1964,
    "end": 2009,
    "genre": "Pop",
    "image": ""
  },
  "Prince": {
    "start": 1978,
    "end": 2016,
    "genre": "Pop",
    "image": ""
  },
  "Madonna": {
    "start": 1982,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Whitney Houston": {
    "start": 1985,
    "end": 2012,
    "genre": "R&B",
    "image": ""
  },
  "Nirvana": {
    "start": 1987,
    "end": 1994,
    "genre": "Rock",
    "image": ""
  },
  "Tupac": {
    "start": 1991,
    "end": 1996,
    "genre": "Hip Hop",
    "image": ""
  },
  "The Notorious B.I.G.": {
    "start": 1993,
    "end": 1997,
    "genre": "Hip Hop",
    "image": ""
  },
  "Britney Spears": {
    "start": 1998,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Eminem": {
    "start": 1999,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Kanye West": {
    "start": 2004,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Drake": {
    "start": 2009,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Taylor Swift": {
    "start": 2006,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Ariana Grande": {
    "start": 2013,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Billie Eilish": {
    "start": 2017,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "The Weeknd": {
    "start": 2011,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Justin Bieber": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Ed Sheeran": {
    "start": 2011,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Beyoncé": {
    "start": 1997,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Rihanna": {
    "start": 2005,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Adele": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Post Malone": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Dua Lipa": {
    "start": 2017,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Olivia Rodrigo": {
    "start": 2021,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Harry Styles": {
    "start": 2010,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Bad Bunny": {
    "start": 2017,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Kendrick Lamar": {
    "start": 2011,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "J. Cole": {
    "start": 2010,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Travis Scott": {
    "start": 2013,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Doja Cat": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "SZA": {
    "start": 2014,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Lana Del Rey": {
    "start": 2011,
    "end": 2050,
    "genre": "Indie",
    "image": ""
  },
  "Frank Ocean": {
    "start": 2011,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Lil Nas X": {
    "start": 2019,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Cardi B": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Nicki Minaj": {
    "start": 2010,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Megan Thee Stallion": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Jay-Z": {
    "start": 1996,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lady Gaga": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Bruno Mars": {
    "start": 2010,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Miley Cyrus": {
    "start": 2007,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Selena Gomez": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Demi Lovato": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Shawn Mendes": {
    "start": 2014,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Camila Cabello": {
    "start": 2017,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Halsey": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Lorde": {
    "start": 2013,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Charli XCX": {
    "start": 2013,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Coldplay": {
    "start": 2000,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Imagine Dragons": {
    "start": 2012,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Maroon 5": {
    "start": 2002,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "OneRepublic": {
    "start": 2007,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Arctic Monkeys": {
    "start": 2006,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "The 1975": {
    "start": 2013,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Tame Impala": {
    "start": 2010,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Glass Animals": {
    "start": 2014,
    "end": 2050,
    "genre": "Indie",
    "image": ""
  },
  "FINNEAS": {
    "start": 2018,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Jack Harlow": {
    "start": 2020,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Sabrina Carpenter": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Tate McRae": {
    "start": 2020,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Chappell Roan": {
    "start": 2022,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Ice Spice": {
    "start": 2022,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "21 Savage": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Future": {
    "start": 2012,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Metro Boomin": {
    "start": 2013,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Peso Pluma": {
    "start": 2023,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Karol G": {
    "start": 2017,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Shakira": {
    "start": 1995,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Rauw Alejandro": {
    "start": 2019,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Anitta": {
    "start": 2015,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Latto": {
    "start": 2020,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "GloRilla": {
    "start": 2022,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Sexyy Red": {
    "start": 2023,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Coi Leray": {
    "start": 2021,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Flo Milli": {
    "start": 2020,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Charlie Puth": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Katy Perry": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Troye Sivan": {
    "start": 2014,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "ZAYN": {
    "start": 2016,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Conan Gray": {
    "start": 2020,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Kesha": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Playboi Carti": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lil Uzi Vert": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Young Thug": {
    "start": 2014,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "A$AP Rocky": {
    "start": 2011,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lil Yachty": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Pop Smoke": {
    "start": 2019,
    "end": 2020,
    "genre": "Hip Hop",
    "image": ""
  },
  "Juice WRLD": {
    "start": 2018,
    "end": 2019,
    "genre": "Hip Hop",
    "image": ""
  },
  "Gunna": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lil Baby": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "BTS": {
    "start": 2013,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "BLACKPINK": {
    "start": 2016,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "NewJeans": {
    "start": 2022,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Stray Kids": {
    "start": 2018,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "TWICE": {
    "start": 2015,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "SEVENTEEN": {
    "start": 2015,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "LE SSERAFIM": {
    "start": 2022,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "(G)I-DLE": {
    "start": 2018,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Jungkook": {
    "start": 2013,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Jennie": {
    "start": 2016,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Lisa": {
    "start": 2016,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "aespa": {
    "start": 2020,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "J Balvin": {
    "start": 2009,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Maluma": {
    "start": 2012,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Rosalía": {
    "start": 2017,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Feid": {
    "start": 2015,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Myke Towers": {
    "start": 2016,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Young Miko": {
    "start": 2021,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Ozuna": {
    "start": 2015,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Bizarrap": {
    "start": 2018,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Calvin Harris": {
    "start": 2007,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "David Guetta": {
    "start": 2002,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Skrillex": {
    "start": 2010,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Diplo": {
    "start": 2004,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Zedd": {
    "start": 2012,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Martin Garrix": {
    "start": 2013,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Bob Marley": {
    "start": 1962,
    "end": 1981,
    "genre": "Reggae",
    "image": ""
  },
  "Sean Paul": {
    "start": 1996,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Koffee": {
    "start": 2018,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Shaggy": {
    "start": 1993,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Popcaan": {
    "start": 2010,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Burna Boy": {
    "start": 2012,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Wizkid": {
    "start": 2010,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Davido": {
    "start": 2011,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Rema": {
    "start": 2019,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Tems": {
    "start": 2018,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Asake": {
    "start": 2020,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Omah Lay": {
    "start": 2020,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  }
};




// moreImages patch

Object.entries({
  "Charlie Puth": "",
  "Katy Perry": "",
  "Troye Sivan": "",
  "ZAYN": "",
  "Conan Gray": "",
  "Kesha": "",
  "Ke$ha": "",
  "Playboi Carti": "",
  "Lil Uzi Vert": "",
  "Young Thug": "",
  "A$AP Rocky": "",
  "Lil Yachty": "",
  "Pop Smoke": "",
  "Juice WRLD": "",
  "Gunna": "",
  "Lil Baby": "",
  "AC/DC": "",
  "Missy Elliott": "",
  "Christina Aguilera": "",
  "Zach Bryan": "",
  "Snoop Dogg": "",
  "Mariah Carey": ""
}).forEach(([name, image]) => {
  if (image) {
    NPC_ARTIST_IMAGES[name] = image;
  }
});

// Eras new additions
Object.assign(NPC_ERAS, {"Aretha Franklin":{"start":1961,"end":2018,"genre":"R&B","image":""},"Diana Ross":{"start":1970,"end":2050,"genre":"R&B","image":""},"Bee Gees":{"start":1965,"end":2003,"genre":"Pop","image":""},"The Rolling Stones":{"start":1962,"end":2050,"genre":"Rock","image":""},"Eagles":{"start":1971,"end":2050,"genre":"Rock","image":""},"Donna Summer":{"start":1974,"end":2012,"genre":"Pop","image":""},"Tina Turner":{"start":1984,"end":2023,"genre":"Rock","image":""},"Cyndi Lauper":{"start":1983,"end":2050,"genre":"Pop","image":""},"Cher":{"start":1965,"end":2050,"genre":"Pop","image":""},"Def Leppard":{"start":1980,"end":2050,"genre":"Rock","image":""},"AC/DC":{"start":1973,"end":2050,"genre":"Rock","image":""},"Shania Twain":{"start":1993,"end":2050,"genre":"Country","image":""},"No Doubt":{"start":1992,"end":2012,"genre":"Pop","image":""},"Aaliyah":{"start":1994,"end":2001,"genre":"R&B","image":""},"Lauryn Hill":{"start":1998,"end":2050,"genre":"R&B","image":""},"Pearl Jam":{"start":1991,"end":2050,"genre":"Rock","image":""},"Red Hot Chili Peppers":{"start":1984,"end":2050,"genre":"Rock","image":""},"Eminem":{"start":1999,"end":2050,"genre":"Hip Hop","image":""},"Christina Aguilera":{"start":1999,"end":2050,"genre":"Pop","image":""},"Kelly Clarkson":{"start":2002,"end":2050,"genre":"Pop","image":""},"Avril Lavigne":{"start":2002,"end":2050,"genre":"Rock","image":""},"P!nk":{"start":2000,"end":2050,"genre":"Pop","image":""},"Justin Timberlake":{"start":2002,"end":2050,"genre":"Pop","image":""},"Missy Elliott":{"start":1997,"end":2050,"genre":"Hip Hop","image":""}}, {
  "David Bowie": {
    "start": 1969,
    "end": 2016,
    "genre": "Rock",
    "image": ""
  },
  "Elton John": {
    "start": 1969,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Stevie Wonder": {
    "start": 1962,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Fleetwood Mac": {
    "start": 1968,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Queen": {
    "start": 1973,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "ABBA": {
    "start": 1972,
    "end": 1982,
    "genre": "Pop",
    "image": ""
  },
  "Pink Floyd": {
    "start": 1967,
    "end": 2014,
    "genre": "Rock",
    "image": ""
  },
  "Led Zeppelin": {
    "start": 1969,
    "end": 1980,
    "genre": "Rock",
    "image": ""
  },
  "Bruce Springsteen": {
    "start": 1973,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "U2": {
    "start": 1980,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "George Michael": {
    "start": 1982,
    "end": 2016,
    "genre": "Pop",
    "image": ""
  },
  "Phil Collins": {
    "start": 1981,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Bon Jovi": {
    "start": 1984,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Guns N' Roses": {
    "start": 1987,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Janet Jackson": {
    "start": 1982,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Mariah Carey": {
    "start": 1990,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Celine Dion": {
    "start": 1990,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Spice Girls": {
    "start": 1996,
    "end": 2000,
    "genre": "Pop",
    "image": ""
  },
  "TLC": {
    "start": 1992,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Oasis": {
    "start": 1994,
    "end": 2009,
    "genre": "Rock",
    "image": ""
  },
  "Radiohead": {
    "start": 1992,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Snoop Dogg": {
    "start": 1992,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Jay-Z": {
    "start": 1996,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Destiny's Child": {
    "start": 1997,
    "end": 2006,
    "genre": "R&B",
    "image": ""
  },
  "Beyoncé": {
    "start": 2003,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Rihanna": {
    "start": 2005,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Coldplay": {
    "start": 2000,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Linkin Park": {
    "start": 2000,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Alicia Keys": {
    "start": 2001,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Usher": {
    "start": 1994,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "OutKast": {
    "start": 1994,
    "end": 2014,
    "genre": "Hip Hop",
    "image": ""
  },
  "50 Cent": {
    "start": 2003,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Green Day": {
    "start": 1994,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Lady Gaga": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Katy Perry": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Huda Mustafa": {
    "start": 2025,
    "end": 2050,
    "genre": "Pop",
    "image": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "TRIM": {
    "start": 2025,
    "end": 2050,
    "genre": "Hip Hop",
    "image": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "Sunshine Benzi": {
    "start": 2025,
    "end": 2050,
    "genre": "R&B",
    "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "Stunna Sandy": {
    "start": 2025,
    "end": 2050,
    "genre": "Hip Hop",
    "image": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "Charlie Puth": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Troye Sivan": {
    "start": 2014,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "ZAYN": {
    "start": 2016,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Conan Gray": {
    "start": 2018,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Kesha": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Playboi Carti": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lil Uzi Vert": {
    "start": 2015,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Young Thug": {
    "start": 2014,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "A$AP Rocky": {
    "start": 2011,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lil Yachty": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Pop Smoke": {
    "start": 2019,
    "end": 2020,
    "genre": "Hip Hop",
    "image": ""
  },
  "Juice WRLD": {
    "start": 2018,
    "end": 2019,
    "genre": "Hip Hop",
    "image": ""
  },
  "Gunna": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lil Baby": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  }
});



// Eras extra additions
Object.assign(NPC_ERAS, {
  "Aretha Franklin": {
    "start": 1961,
    "end": 2018,
    "genre": "R&B",
    "image": ""
  },
  "Diana Ross": {
    "start": 1970,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Bee Gees": {
    "start": 1965,
    "end": 2003,
    "genre": "Pop",
    "image": ""
  },
  "The Rolling Stones": {
    "start": 1962,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Eagles": {
    "start": 1971,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Donna Summer": {
    "start": 1974,
    "end": 2012,
    "genre": "Pop",
    "image": ""
  },
  "Tina Turner": {
    "start": 1984,
    "end": 2023,
    "genre": "Rock",
    "image": ""
  },
  "Cyndi Lauper": {
    "start": 1983,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Cher": {
    "start": 1965,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Def Leppard": {
    "start": 1980,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "AC/DC": {
    "start": 1973,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Shania Twain": {
    "start": 1993,
    "end": 2050,
    "genre": "Country",
    "image": ""
  },
  "No Doubt": {
    "start": 1992,
    "end": 2012,
    "genre": "Pop",
    "image": ""
  },
  "Aaliyah": {
    "start": 1994,
    "end": 2001,
    "genre": "R&B",
    "image": ""
  },
  "Lauryn Hill": {
    "start": 1998,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Pearl Jam": {
    "start": 1991,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Red Hot Chili Peppers": {
    "start": 1984,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Eminem": {
    "start": 1999,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Christina Aguilera": {
    "start": 1999,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Kelly Clarkson": {
    "start": 2002,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Avril Lavigne": {
    "start": 2002,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "P!nk": {
    "start": 2000,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Justin Timberlake": {
    "start": 2002,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Missy Elliott": {
    "start": 1997,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  }
});



// Patching 2025 artists

Object.assign(NPC_ERAS, {
  "Huda Mustafa": { ...NPC_ERAS["Huda Mustafa"], start: 2025 },
  "Stunna Sandy": { ...NPC_ERAS["Stunna Sandy"], start: 2025 },
  "Sunshine Benzi": { ...NPC_ERAS["Sunshine Benzi"], start: 2025 },
  "TRIM": { ...NPC_ERAS["TRIM"], start: 2025 },
});



// More era additions
Object.assign(NPC_ERAS, {
  "The Beatles": {
    "start": 1962,
    "end": 1970,
    "genre": "Rock",
    "image": ""
  },
  "The Beach Boys": {
    "start": 1961,
    "end": 2012,
    "genre": "Pop",
    "image": ""
  },
  "The Supremes": {
    "start": 1959,
    "end": 1977,
    "genre": "R&B",
    "image": ""
  },
  "Jimi Hendrix": {
    "start": 1963,
    "end": 1970,
    "genre": "Rock",
    "image": ""
  },
  "Bob Dylan": {
    "start": 1961,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "The Jackson 5": {
    "start": 1969,
    "end": 1989,
    "genre": "Pop",
    "image": ""
  },
  "Aerosmith": {
    "start": 1970,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "The Clash": {
    "start": 1976,
    "end": 1986,
    "genre": "Rock",
    "image": ""
  },
  "Ramones": {
    "start": 1974,
    "end": 1996,
    "genre": "Rock",
    "image": ""
  },
  "Blondie": {
    "start": 1974,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Duran Duran": {
    "start": 1978,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "The Cure": {
    "start": 1978,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Depeche Mode": {
    "start": 1980,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "The Smiths": {
    "start": 1982,
    "end": 1987,
    "genre": "Rock",
    "image": ""
  },
  "INXS": {
    "start": 1977,
    "end": 2012,
    "genre": "Rock",
    "image": ""
  },
  "TLC": {
    "start": 1991,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Spice Girls": {
    "start": 1994,
    "end": 2000,
    "genre": "Pop",
    "image": ""
  },
  "Backstreet Boys": {
    "start": 1993,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "NSYNC": {
    "start": 1995,
    "end": 2002,
    "genre": "Pop",
    "image": ""
  },
  "The Notorious B.I.G.": {
    "start": 1992,
    "end": 1997,
    "genre": "Hip Hop",
    "image": ""
  },
  "Black Eyed Peas": {
    "start": 1995,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Nelly": {
    "start": 1993,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  }
});

// Merging Eras data into standard lists
Object.entries(NPC_ERAS).forEach(([name, data]) => {
  if (!NPC_ARTIST_NAMES.includes(name)) {
    NPC_ARTIST_NAMES.push(name);
  }
  if (!NPC_ARTIST_GENRES[name]) {
    NPC_ARTIST_GENRES[name] = data.genre;
  }
});

export const MUSIC_COVER_FALLBACKS = [
  makeSolidColorDataUrl('#EF4444'),
  makeSolidColorDataUrl('#3B82F6'),
  makeSolidColorDataUrl('#10B981'),
  makeSolidColorDataUrl('#F59E0B'),
  makeSolidColorDataUrl('#8B5CF6'),
  makeSolidColorDataUrl('#EC4899'),
  makeSolidColorDataUrl('#06B6D4'),
  makeSolidColorDataUrl('#F97316'),
  makeSolidColorDataUrl('#84CC16'),
  makeSolidColorDataUrl('#6366F1'),
  makeSolidColorDataUrl('#14B8A6'),
  makeSolidColorDataUrl('#E11D48'),
  makeSolidColorDataUrl('#A855F7'),
  makeSolidColorDataUrl('#0EA5E9'),
  makeSolidColorDataUrl('#D97706'),
  makeSolidColorDataUrl('#22C55E'),
  makeSolidColorDataUrl('#DB2777'),
  makeSolidColorDataUrl('#0891B2'),
  makeSolidColorDataUrl('#7C3AED'),
  makeSolidColorDataUrl('#BE123C')
];

export const ARTIST_NAME_ALIASES: Record<string, string> = {
  "kesha": "Kesha",
  "ke$ha": "Kesha",
  "keha": "Kesha",
  "ac/dc": "AC/DC",
  "acdc": "AC/DC",
  "ac dc": "AC/DC",
  "ac-dc": "AC/DC",
  "missy elliot": "Missy Elliott",
  "missy elliott": "Missy Elliott",
  "missy": "Missy Elliott",
  "missyelliot": "Missy Elliott",
  "missyelliott": "Missy Elliott",
  "christina aguilera": "Christina Aguilera",
  "xtina": "Christina Aguilera",
  "christina": "Christina Aguilera",
  "zack bryan": "Zach Bryan",
  "zach bryan": "Zach Bryan",
  "zac bryan": "Zach Bryan",
  "zachary bryan": "Zach Bryan",
  "lil baby": "Lil Baby",
  "lilbaby": "Lil Baby",
  "playboi carti": "Playboi Carti",
  "playboy carti": "Playboi Carti",
  "carti": "Playboi Carti",
  "playboicarti": "Playboi Carti",
  "snoop dog": "Snoop Dogg",
  "snoop dogg": "Snoop Dogg",
  "snoop lion": "Snoop Dogg",
  "snoop": "Snoop Dogg",
  "mariah carey": "Mariah Carey",
  "mariah": "Mariah Carey",
  "charlie puth": "Charlie Puth",
  "charlie": "Charlie Puth",
  "young thug": "Young Thug",
  "youngthug": "Young Thug",
  "thugger": "Young Thug",
  "jeffery": "Young Thug",
};

export const KNOWN_BROKEN_IMAGE_HASHES: string[] = [
  "11cc7c5a08bd2f7fa7fb2930eb5a6e25",
  "08ff5f3e956e12e752945a0b74da17e0",
  "b2fa8bc635583b27b3e839e9fc1f912a",
  "bdab4cc8dbad3a9dae88ff39ccb36ce9",
  "3ff402daee9c78d5ce8084a77b75ecb0",
  "99f187a7d4a234b6b6ec86eb58eefdd3",
  "845115c5bd4a22c5e53be126742512f4",
  "488d01115de62a742880099516639c00",
  "c17b8f0417934c9f131a4fa62baac816",
  "fbcdfa1a7a00f2e0be5b84d436a5f782",
  "05175971939ecb0dc0e2eb4bcbb03960",
  "f56641e7d23d8c1995a329d675bb2f69",
  "9f38f83196c81faeab5a59f518e9cff2",
  "19eb2e0cfcd08534125b29b63486b72d",
  "ef8c5b058095da9d10eefcd6ec800201",
];

const LEGACY_GENERIC_UNSPLASH_IDS: string[] = [
  "photo-1511671782779-c97d3d27a1d4",
  "photo-1514525253161-7a46d19cd819",
  "photo-1470225620780-dba8ba36b745",
  "photo-1511379938547-c1f69419868d",
  "photo-1493225457124-a1a2a5fa51cc",
  "photo-1501386761578-eac5c94b800a",
  "photo-1459749411175-04bf5292ceea",
  "photo-1508700115892-45ecd05ae2ad",
  "photo-1514320291840-2e0a9bf2a9ae",
  "photo-1487180144351-b8472da7d491",
  "photo-1520523839897-bd0b52f945a0",
  "photo-1516450360452-9312f5e86fc7",
  "photo-1506157786151-b8491531f063",
  "photo-1465847899084-d164df4dedc6",
  "photo-1526478806334-5fd488fcaabc",
  "photo-1509198397868-475647b2a1e5",
  "photo-1511735111819-9a3f7709049c",
  "photo-1518609878373-06d740f60d8b",
  "photo-1498038432885-c6f3f1b912ee",
  "photo-1534528741775-53994a69daeb",
];

export function isBrokenOrGenericCover(url?: string): boolean {
  if (!url || typeof url !== "string") return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.includes("ui-avatars.com")) return true;
  if (trimmed.includes("dzcdn.net")) return true;
  if (trimmed.includes("pravatar.cc")) return true;
  if (MUSIC_COVER_FALLBACKS.includes(trimmed)) return true;
  for (const id of LEGACY_GENERIC_UNSPLASH_IDS) {
    if (trimmed.includes(id)) return true;
  }
  for (const hash of KNOWN_BROKEN_IMAGE_HASHES) {
    if (trimmed.includes(hash)) return true;
  }
  return false;
}

// Explicit mappings for requested artists and common variants
const EXPLICIT_NPC_ARTIST_IMAGE_MAPPINGS: Record<string, string> = {
  "Kesha": "",
  "kesha": "",
  "Ke$ha": "",
  "ke$ha": "",
  "AC/DC": "",
  "ac/dc": "",
  "ACDC": "",
  "acdc": "",
  "Missy Elliott": "",
  "Missy Elliot": "",
  "missy elliot": "",
  "missy Elliot": "",
  "missy elliott": "",
  "Christina Aguilera": "",
  "christina aguilera": "",
  "Zach Bryan": "",
  "Zack Bryan": "",
  "zack bryan": "",
  "zach bryan": "",
  "Lil Baby": "",
  "lil baby": "",
  "Lil baby": "",
  "Playboi Carti": "",
  "playboi carti": "",
  "Snoop Dogg": "",
  "snoop dogg": "",
  "Snoop Dog": "",
  "snoop dog": "",
  "Mariah Carey": "",
  "mariah carey": "",
  "Charlie Puth": "",
  "charlie puth": "",
  "Young Thug": "",
  "young thug": "",
};

Object.assign(NPC_ARTIST_IMAGES, EXPLICIT_NPC_ARTIST_IMAGE_MAPPINGS);

// Populate distinct color swatches for all NPC artists & eras
Object.keys(NPC_ARTIST_IMAGES).forEach((k) => {
  const colorUrl = getArtistColorAvatar(k);
  NPC_ARTIST_IMAGES[k] = colorUrl;
  const lk = k.toLowerCase().trim();
  if (!NPC_ARTIST_IMAGES[lk]) {
    NPC_ARTIST_IMAGES[lk] = colorUrl;
  }
});

Object.entries(NPC_ERAS).forEach(([name, data]) => {
  const colorUrl = getArtistColorAvatar(name);
  data.image = colorUrl;
  NPC_ARTIST_IMAGES[name] = colorUrl;
  const lk = name.toLowerCase().trim();
  if (!NPC_ARTIST_IMAGES[lk]) {
    NPC_ARTIST_IMAGES[lk] = colorUrl;
  }
});

function resolveSingleArtistImage(name: string): string | undefined {
  if (!name) return undefined;
  const trimmed = name.trim();
  if (!trimmed) return undefined;

  // Check alias dictionary
  const normalizedKey = trimmed.toLowerCase();
  const aliasedName = ARTIST_NAME_ALIASES[normalizedKey] || trimmed;

  // Direct match with alias or original
  if (NPC_ARTIST_IMAGES[aliasedName] && !isBrokenOrGenericCover(NPC_ARTIST_IMAGES[aliasedName])) {
    return NPC_ARTIST_IMAGES[aliasedName];
  }
  if (NPC_ERAS[aliasedName]?.image && !isBrokenOrGenericCover(NPC_ERAS[aliasedName].image)) {
    return NPC_ERAS[aliasedName].image;
  }
  if (NPC_ARTIST_IMAGES[trimmed] && !isBrokenOrGenericCover(NPC_ARTIST_IMAGES[trimmed])) {
    return NPC_ARTIST_IMAGES[trimmed];
  }
  if (NPC_ERAS[trimmed]?.image && !isBrokenOrGenericCover(NPC_ERAS[trimmed].image)) {
    return NPC_ERAS[trimmed].image;
  }

  // Case-insensitive lookup in NPC_ARTIST_IMAGES
  const lowerAliased = aliasedName.toLowerCase();
  for (const [key, url] of Object.entries(NPC_ARTIST_IMAGES)) {
    if ((key.toLowerCase() === normalizedKey || key.toLowerCase() === lowerAliased) && url && !isBrokenOrGenericCover(url)) {
      return url;
    }
  }

  // Case-insensitive lookup in NPC_ERAS
  for (const [key, era] of Object.entries(NPC_ERAS)) {
    if ((key.toLowerCase() === normalizedKey || key.toLowerCase() === lowerAliased) && era.image && !isBrokenOrGenericCover(era.image)) {
      return era.image;
    }
  }

  return undefined;
}

export function getArtistImage(artistName?: string, coverArtFallback?: string, isPlayer?: boolean): string {
  const hasValidFallback = coverArtFallback && !isBrokenOrGenericCover(coverArtFallback);

  // 1. If a valid custom cover art or profile picture was provided, ALWAYS prioritize it!
  if (hasValidFallback) {
    return coverArtFallback;
  }

  if (!artistName || !artistName.trim()) {
    if (coverArtFallback && coverArtFallback.trim() !== "" && !isBrokenOrGenericCover(coverArtFallback)) return coverArtFallback;
    return MUSIC_COVER_FALLBACKS[0];
  }

  const rawName = artistName.trim();

  // 2. If this is explicitly a player artist / song, do NOT resolve to an NPC artist image
  if (isPlayer) {
    if (coverArtFallback && coverArtFallback.trim() !== "" && !isBrokenOrGenericCover(coverArtFallback)) {
      return coverArtFallback;
    }
    return getArtistColorAvatar(rawName);
  }

  // 3. For NPC artists (when isPlayer is false or undefined): Try resolving direct artist name or alias
  const directMatch = resolveSingleArtistImage(rawName);
  if (directMatch) return directMatch;

  // 4. Collab / feature split: "Artist A, Artist B", "Artist A feat. Artist B", etc.
  const parts = rawName.split(/\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*/i).map(p => p.trim()).filter(Boolean);
  for (const part of parts) {
    const partMatch = resolveSingleArtistImage(part);
    if (partMatch) return partMatch;
  }

  // 5. If coverArtFallback was provided and not totally empty and not broken, return it
  if (coverArtFallback && coverArtFallback.trim() !== "" && !isBrokenOrGenericCover(coverArtFallback)) {
    return coverArtFallback;
  }

  // 6. Deterministic color swatch based on artist name hash
  return getArtistColorAvatar(rawName);
}


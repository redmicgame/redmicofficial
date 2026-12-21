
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
        packages.song.push({ name: 'OurSpace Profile Blast', weeklyCost: 2500, boost: 1.8, description: 'Message blast local scene kids to put your song on their profile.', requiredTier: 'Low' });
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
        packages.video.push({ name: 'TV TRL Manipulation', weeklyCost: 20000, boost: 3.0, description: 'Pay kids to call in to request the video hourly.' });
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
    'Zarah Larsun', 'Taelure Swif', 'Areana Granday', 'Bilee Eylish', 'Da Weeknd', 'Drayke', 
    'Justen Beiber', 'Edd Sheerin', 'Beyonsay', 'Rihana', 'Adell', 
    'Poast Maloan', 'Duah Leepa', 'Oliveeya Rodreego', 'Haree Stylz', 'Badd Bunee',
    'Kendrik Lamarr', 'J. Koal', 'Traviss Skot', 'Dojah Kat', 'SIZZA',
    'Lanah Del Rei', 'Franck Oshun', 'Tylor, da Kreator', 'Lill Naz X', 'Kardi B',
    'Nikki Minaje', 'Megun Da Stalyun', 'Kanyay Wes', 'Jey-Z', 'Emynem',
    'Laydee Gahgah', 'Brunno Marz', 'Mylee Syrus', 'Seleena Gomezz', 'Demee Luvato',
    'Shaun Mendez', 'Kameela Cabeyo', 'Halzee', 'Lorrde', 'Charlee XCX',
    'Koldplay', 'Imajine Dragonz', 'Marune 5', 'WunRepublik', 'Arktik Monkees',
    'Da 1975', 'Tayme Impalah', 'Glas Anemals', 'FINEAS', 'Jak Harlo',
    'Sabreena Carpentur', 'Tayt McRae', 'Chapel Rone', 'Ise Spyce', '21 Savij',
    'Fyoochur', 'Metrow Boomen',
    // Country Artists
    'Elah Langlee', 'Rylee Grene', 'Morgen Walen', 'Luuk Koombs', 'Zak Bryen',
    'Kasee Musgravez', 'Kris Stapilton', 'Laney Wilsen', 'Jelee Rohl', 'Baylee Zimmermin',
    'Shaboozy', 'Tylor Childurs', 'Kodee Jonson', 'Megun Moronee', 'Kaine Broun',
    'Karee Underwud', 'Dolee Partin', 'Jony Kash', 'Shanaya Twayne',
    'Pesso Plooma', 'Karoll G', 'Shakeera', 'Raww Alehandro', 'Aneeta',
    // Added for more collaboration options
    // Female Rappers
    'Lattow', 'GloRilah', 'Sexee Redd', 'Koi Lerai', 'Floh Mili',
    'Charlee Pooth', 'Katee Perri', 'Troy Sivann', 'ZAYNE', 'Konan Grey', 'Keshah',
    'Playboy Kartee', 'Lill Oozie Vert', 'Yung Thugg', 'A$AP Rockee', 'Lill Yotty', 
    'Popp Smoak', 'Joose WRLD', 'Gunnah', 'Lill Baybee',
    // K-Pop Artists
    'B.T.Z', 'BLAKPYNK', 'NuJeanz', 'Strei Kidz', 'TWYCE', 'SEVENTENE', 'LE SERAFEEM', '(J)I-DULL', 'Jungcook', 'Jenee', 'Leesah', 'ayspa',
    // Latin Artists
    'J Balven', 'Malumah', 'Rosaleea', 'Feyd', 'Myke Towerz', 'Yung Meeko', 'Ozunah', 'Bizarap',
    // Electronic Artists
    'Kalvin Haris', 'Dayvid Getta', 'Skrilex', 'Diplow', 'Zed', 'Marten Garix',
    // Reggae Artists
    'Bobb Marlee', 'Shawn Pawl', 'Kofee', 'Shagee', 'Popkaan',
    // Afrobeats Artists
    'Burnah Boi', 'Wizkyd', 'Daveedo', 'Remah', 'Temz', 'Asakay', 'Omah Lai',
    // Indie Artists
    
    // Additional Hall of Fame & Core Pop/Hip-Hop/Rock NPCs
    'AC/DZ', 'Misee Eliott', 'Kristina Agulera', 'Snoope Dog', 'Mariyah Karey',
];

export const NPC_ARTIST_GENRES: Record<string, string> = {
    'AC/DZ': 'Rock', 'Misee Eliott': 'Hip Hop', 'Kristina Agulera': 'Pop', 'Snoope Dog': 'Hip Hop', 'Mariyah Karey': 'R&B',
    'Zarah Larsun': 'Pop', 'Taelure Swif': 'Pop', 'Areana Granday': 'Pop', 'Bilee Eylish': 'Pop', 'Da Weeknd': 'Pop', 'Drayke': 'Hip Hop', 
    'Justen Beiber': 'Pop', 'Edd Sheerin': 'Pop', 'Beyonsay': 'R&B', 'Rihana': 'Pop', 'Adell': 'Pop', 
    'Poast Maloan': 'Hip Hop', 'Duah Leepa': 'Pop', 'Oliveeya Rodreego': 'Pop', 'Haree Stylz': 'Pop', 'Badd Bunee': 'Latin',
    'Kendrik Lamarr': 'Hip Hop', 'J. Koal': 'Hip Hop', 'Traviss Skot': 'Hip Hop', 'Dojah Kat': 'Hip Hop', 'SIZZA': 'R&B',
    'Lanah Del Rei': 'Indie', 'Franck Oshun': 'R&B', 'Tylor, da Kreator': 'Hip Hop', 'Lill Naz X': 'Hip Hop', 'Kardi B': 'Hip Hop',
    'Nikki Minaje': 'Hip Hop', 'Megun Da Stalyun': 'Hip Hop', 'Kanyay Wes': 'Hip Hop', 'Jey-Z': 'Hip Hop', 'Emynem': 'Hip Hop',
    'Laydee Gahgah': 'Pop', 'Brunno Marz': 'Pop', 'Mylee Syrus': 'Pop', 'Seleena Gomezz': 'Pop', 'Demee Luvato': 'Pop',
    'Shaun Mendez': 'Pop', 'Kameela Cabeyo': 'Pop', 'Halzee': 'Pop', 'Lorrde': 'Indie', 'Charlee XCX': 'Pop',
    'Koldplay': 'Rock', 'Imajine Dragonz': 'Rock', 'Marune 5': 'Pop', 'WunRepublik': 'Pop', 'Arktik Monkees': 'Rock',
    'Da 1975': 'Rock', 'Tayme Impalah': 'Indie', 'Glas Anemals': 'Indie', 'FINEAS': 'Indie', 'Jak Harlo': 'Hip Hop',
    'Sabreena Carpentur': 'Pop', 'Tayt McRae': 'Pop', 'Chapel Rone': 'Pop', 'Ise Spyce': 'Hip Hop', '21 Savij': 'Hip Hop',
    'Fyoochur': 'Hip Hop', 'Metrow Boomen': 'Hip Hop',
    'Elah Langlee': 'Country', 'Rylee Grene': 'Country', 'Morgen Walen': 'Country', 'Luuk Koombs': 'Country', 'Zak Bryen': 'Country',
    'Kasee Musgravez': 'Country', 'Kris Stapilton': 'Country', 'Laney Wilsen': 'Country', 'Jelee Rohl': 'Country',
    'Baylee Zimmermin': 'Country', 'Shaboozy': 'Country', 'Tylor Childurs': 'Country', 'Kodee Jonson': 'Country',
    'Megun Moronee': 'Country', 'Kaine Broun': 'Country', 'Karee Underwud': 'Country', 'Dolee Partin': 'Country',
    'Jony Kash': 'Country', 'Shanaya Twayne': 'Country',
    'Pesso Plooma': 'Latin', 'Karoll G': 'Latin', 'Shakeera': 'Latin', 'Raww Alehandro': 'Latin', 'Aneeta': 'Latin',
    'Lattow': 'Hip Hop', 'GloRilah': 'Hip Hop', 'Sexee Redd': 'Hip Hop', 'Koi Lerai': 'Hip Hop', 'Floh Mili': 'Hip Hop',
    'Charlee Pooth': 'Pop', 'Katee Perri': 'Pop', 'Troy Sivann': 'Pop', 'ZAYNE': 'Pop', 'Konan Grey': 'Pop', 'Keshah': 'Pop',
    'Playboy Kartee': 'Hip Hop', 'Lill Oozie Vert': 'Hip Hop', 'Yung Thugg': 'Hip Hop', 'A$AP Rockee': 'Hip Hop', 'Lill Yotty': 'Hip Hop',
    'Popp Smoak': 'Hip Hop', 'Joose WRLD': 'Hip Hop', 'Gunnah': 'Hip Hop', 'Lill Baybee': 'Hip Hop',
    'B.T.Z': 'K-Pop', 'BLAKPYNK': 'K-Pop', 'NuJeanz': 'K-Pop', 'Strei Kidz': 'K-Pop', 'TWYCE': 'K-Pop', 'SEVENTENE': 'K-Pop', 'LE SERAFEEM': 'K-Pop', '(J)I-DULL': 'K-Pop', 'Jungcook': 'K-Pop', 'Jenee': 'K-Pop', 'Leesah': 'K-Pop', 'ayspa': 'K-Pop',
    'J Balven': 'Latin', 'Malumah': 'Latin', 'Rosaleea': 'Latin', 'Feyd': 'Latin', 'Myke Towerz': 'Latin', 'Yung Meeko': 'Latin', 'Ozunah': 'Latin', 'Bizarap': 'Latin',
    'Kalvin Haris': 'Electronic', 'Dayvid Getta': 'Electronic', 'Skrilex': 'Electronic', 'Diplow': 'Electronic', 'Zed': 'Electronic', 'Marten Garix': 'Electronic',
    'Bobb Marlee': 'Reggae', 'Shawn Pawl': 'Reggae', 'Kofee': 'Reggae', 'Shagee': 'Reggae', 'Popkaan': 'Reggae',
    'Burnah Boi': 'Afrobeats', 'Wizkyd': 'Afrobeats', 'Daveedo': 'Afrobeats', 'Remah': 'Afrobeats', 'Temz': 'Afrobeats', 'Asakay': 'Afrobeats', 'Omah Lai': 'Afrobeats',
    
};
export const NPC_SONG_ADJECTIVES = ['Golden', 'Ordinary', 'What I', 'Your', 'Midnight', 'Electric', 'Fading', 'Broken', 'Summer', 'Winter', 'Lost', 'Found', 'Starlight', 'City', 'Velvet', 'Crystal', 'Silent', 'Cosmic', 'Wild', 'Sweet', 'Bitter'];
export const NPC_SONG_NOUNS = ['Idol', 'Want', 'Dreams', 'Rain', 'Lights', 'Hearts', 'Echoes', 'Sky', 'Moon', 'Sun', 'Stars', 'Ocean', 'River', 'Memories', 'Secrets', 'Lies', 'Truth', 'Flames', 'Sparks', 'Ghosts'];
export const NPC_COVER_ART = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMCUiIHkyPSIxMDAlIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3R5bGU9InN0b3AtY29sb3I6I2NjY2NjYztzdG9wLW9wYWNpdHk6MSIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojOTk5OTk5O3N0b3Atb3BhY2l0eToxIiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9InVybCgjZykiIC8+CiAgPHRleHQgeD0iNTAlIiB5PSI1NCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0iIzAwMCI+YmlsbGJvYXJkPC90ZXh0Pgo8L3N2Zz4=';


const makeLabelTextLogo = (text: string): string => {
    const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const words = escaped.split(' ');
    let svgContent = '';
    if (words.length >= 2 && escaped.length > 12) {
        const mid = Math.ceil(words.length / 2);
        const line1 = words.slice(0, mid).join(' ');
        const line2 = words.slice(mid).join(' ');
        const maxLen = Math.max(line1.length, line2.length);
        const fontSize = maxLen > 14 ? 11 : maxLen > 10 ? 13 : 15;
        svgContent = `<text x="70" y="35" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="${fontSize}" fill="#111111">${line1}</text><text x="70" y="53" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="${fontSize}" fill="#111111">${line2}</text>`;
    } else {
        const fontSize = escaped.length > 10 ? 14 : 18;
        svgContent = `<text x="70" y="46" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="${fontSize}" fill="#111111">${escaped}</text>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="80" viewBox="0 0 140 80"><rect width="140" height="80" rx="8" fill="#ffffff"/>${svgContent}</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Record Label Constants
export const LABELS: Label[] = [
    {
        "id": "umg",
        "name": "YouMG",
        "tier": "Top",
        "logo": makeLabelTextLogo("YouMG"),
        "promotionMultiplier": 2,
        "creativeControl": 80,
        "minQuality": 68,
        "streamRequirement": 1000000000,
        "youtubeChannel": {
            "name": "Univursal Music Group",
            "handle": "@univursalmusicgroup",
            "subscribers": 58000000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "interscope",
        "name": "Inturscope Records",
        "tier": "Mid-high",
        "logo": makeLabelTextLogo("Inturscope Records"),
        "promotionMultiplier": 1.7,
        "creativeControl": 70,
        "minQuality": 60,
        "streamRequirement": 750000000
    },
    {
        "id": "republic",
        "name": "Rep Records",
        "tier": "Mid-high",
        "logo": makeLabelTextLogo("Rep Records"),
        "promotionMultiplier": 1.5,
        "creativeControl": 60,
        "minQuality": 50,
        "streamRequirement": 500000000
    },
    {
        "id": "columbia",
        "name": "Kolumbia Records",
        "tier": "Mid-Low",
        "logo": makeLabelTextLogo("Kolumbia Records"),
        "promotionMultiplier": 1.4,
        "creativeControl": 50,
        "minQuality": 45,
        "streamRequirement": 275000000,
        "youtubeChannel": {
            "name": "Kolumbia Records",
            "handle": "@kolumbiarecords",
            "subscribers": 12500000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "rca",
        "name": "Arcay Records",
        "tier": "Mid-Low",
        "logo": makeLabelTextLogo("Arcay Records"),
        "promotionMultiplier": 1.2,
        "creativeControl": 40,
        "minQuality": 40,
        "streamRequirement": 200000000
    },
    {
        "id": "atlantic",
        "name": "Atlantik Records",
        "tier": "Mid-Low",
        "logo": makeLabelTextLogo("Atlantik Records"),
        "promotionMultiplier": 1.15,
        "creativeControl": 30,
        "minQuality": 30,
        "streamRequirement": 50000000
    },
    {
        "id": "epic",
        "name": "Epik Records",
        "tier": "Low",
        "logo": makeLabelTextLogo("Epik Records"),
        "promotionMultiplier": 1.12,
        "creativeControl": 25,
        "minQuality": 20,
        "streamRequirement": 10000000,
        "youtubeChannel": {
            "name": "Epik Records",
            "handle": "@epikrecords",
            "subscribers": 9200000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "island",
        "name": "Iland Records",
        "tier": "Low",
        "logo": makeLabelTextLogo("Iland Records"),
        "promotionMultiplier": 1.1,
        "creativeControl": 20,
        "minQuality": 0,
        "streamRequirement": 1000000,
        "youtubeChannel": {
            "name": "Iland Records",
            "handle": "@ilandrecords",
            "subscribers": 5100000,
            "banner": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        }
    },
    {
        "id": "quality_control",
        "name": "Kwality Kontrol Music",
        "tier": "Mid-high",
        "logo": makeLabelTextLogo("Kwality Kontrol Music"),
        "promotionMultiplier": 1.6,
        "creativeControl": 65,
        "minQuality": 70,
        "streamRequirement": 0,
        "contractType": "petty"
    },
    {
        "id": "tde",
        "name": "Topp Dog Entertainment",
        "tier": "Top",
        "logo": makeLabelTextLogo("Topp Dog Entertainment"),
        "promotionMultiplier": 1.8,
        "creativeControl": 85,
        "minQuality": 70,
        "streamRequirement": 0,
        "contractType": "petty"
    },
    {
        "id": "roc_nation",
        "name": "Rock Out Nation",
        "tier": "Top",
        "logo": makeLabelTextLogo("Rock Out Nation"),
        "promotionMultiplier": 1.9,
        "creativeControl": 80,
        "minQuality": 70,
        "streamRequirement": 0,
        "contractType": "petty"
    },
    {
        "id": "def_jam",
        "name": "Deff Jamm Recordings",
        "tier": "Mid-high",
        "logo": makeLabelTextLogo("Deff Jamm Recordings"),
        "promotionMultiplier": 1.6,
        "creativeControl": 65,
        "minQuality": 50,
        "streamRequirement": 350000000
    },
    {
        "id": "bad_boy",
        "name": "Badd Boi Records",
        "tier": "Mid-Low",
        "logo": makeLabelTextLogo("Badd Boi Records"),
        "promotionMultiplier": 1.3,
        "creativeControl": 60,
        "minQuality": 40,
        "streamRequirement": 10000,
        "activeFromYear": 1998,
        "activeUntilYear": 2013
    },
    {
        "id": "polydor",
        "name": "Polidore Records",
        "tier": "Mid-Low",
        "logo": makeLabelTextLogo("Polidore Records"),
        "promotionMultiplier": 1.2,
        "creativeControl": 50,
        "minQuality": 40,
        "streamRequirement": 0,
        "activeFromYear": 2013
    },
    {
        "id": "nice_life",
        "name": "Nyce Lyfe",
        "tier": "Low",
        "logo": makeLabelTextLogo("Nyce Lyfe"),
        "promotionMultiplier": 1.1,
        "creativeControl": 80,
        "minQuality": 30,
        "streamRequirement": 0,
        "activeFromYear": 2018,
        "isDistributionOnly": true
    },
    {
        "id": "sony",
        "name": "Soney Music",
        "tier": "Top",
        "logo": makeLabelTextLogo("Soney Music"),
        "promotionMultiplier": 2,
        "creativeControl": 75,
        "minQuality": 65,
        "streamRequirement": 5000000000
    },
    {
        "id": "capitol",
        "name": "Kapital Records",
        "tier": "Mid-Low",
        "logo": makeLabelTextLogo("Kapital Records"),
        "promotionMultiplier": 1.3,
        "creativeControl": 55,
        "minQuality": 45,
        "streamRequirement": 1000000
    },
    {
        "id": "motown",
        "name": "Motowne Records",
        "tier": "Low",
        "logo": makeLabelTextLogo("Motowne Records"),
        "promotionMultiplier": 1.1,
        "creativeControl": 40,
        "minQuality": 30,
        "streamRequirement": 0
    },
    {
        "id": "geffen",
        "name": "Gefen Records",
        "tier": "Mid-Low",
        "logo": makeLabelTextLogo("Gefen Records"),
        "promotionMultiplier": 1.4,
        "creativeControl": 60,
        "minQuality": 40,
        "streamRequirement": 3000000
    },
    {
        "id": "empire",
        "name": "EMPYRE",
        "tier": "Low",
        "logo": makeLabelTextLogo("EMPYRE"),
        "promotionMultiplier": 1.15,
        "creativeControl": 90,
        "minQuality": 25,
        "streamRequirement": 0,
        "isDistributionOnly": true
    },
    {
        "id": "virgin",
        "name": "Vurgin Music Group",
        "tier": "Low",
        "logo": makeLabelTextLogo("Vurgin Music Group"),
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
        { name: 'Soweto Theatre', city: 'Johannesburg', capacity: 450, region: 'Africa' }, { name: 'Falling Rocks', city: 'Seoul', capacity: 800, region: 'Asia' }, { name: 'Anghami Lab', city: 'Riyadh', capacity: 400, region: 'Middle East' }
    ],
    'Large Halls': [
        { name: 'Holywood Paladium', city: 'Los Angeles', capacity: 3700, region: 'North America' }, { name: 'Hammerstein Ballroom', city: 'New York', capacity: 3500, region: 'North America' }, { name: 'Aragon Ballroom', city: 'Chicago', capacity: 5000, region: 'North America' }, { name: 'The Anthem', city: 'Washington D.C.', capacity: 6000, region: 'North America' }, { name: 'Ryman Auditorium', city: 'Nashville', capacity: 2362, region: 'North America' },
        { name: 'Radio City Music Hall', city: 'New York', capacity: 6015, region: 'North America' }, { name: 'Greek Theatre', city: 'Los Angeles', capacity: 5870, region: 'North America' }, { name: 'Red Rocks Amphitheatre', city: 'Morrison', capacity: 9525, region: 'North America' }, { name: 'Bill Graham Civic Auditorium', city: 'San Francisco', capacity: 8500, region: 'North America' }, { name: 'The Met', city: 'Philadelphia', capacity: 3500, region: 'North America' },
        { name: 'O-Two Academy Brixton', city: 'London', capacity: 4921, region: 'Europe' }, { name: 'Eventim Apollo', city: 'London', capacity: 5300, region: 'Europe' }, { name: "L'Olympia", city: 'Paris', capacity: 2000, region: 'Europe' }, { name: 'Massey Hall', city: 'Toronto', capacity: 2752, region: 'North America' }, { name: 'Foks Theater', city: 'Oakland', capacity: 2800, region: 'North America' },
        { name: 'The Chicago Theatre', city: 'Chicago', capacity: 3600, region: 'North America' }, { name: 'The Armory', city: 'Minneapolis', capacity: 8400, region: 'North America' }, { name: 'ACL Live at The Moody Theater', city: 'Austin', capacity: 2750, region: 'North America' }, { name: 'WaMu Theater', city: 'Seattle', capacity: 7000, region: 'North America' }, { name: 'The Fillmore', city: 'Detroit', capacity: 2900, region: 'North America' },
        { name: 'Dubai Opera', city: 'Dubai', capacity: 2000, region: 'Middle East' }, { name: 'Zepp DiverCity', city: 'Tokyo', capacity: 2500, region: 'Asia' }, { name: 'Grand Arena', city: 'Cape Town', capacity: 5000, region: 'Africa' }
    ],
    'Arenas': [

{ name: "Madisun Square Gardin", city: "New York", capacity: 19500, region: "North America" },
{ name: "Stapuls Center", city: "Los Angeles", capacity: 20000, region: "North America" },
{ name: "United Center", city: "Chicago", capacity: 23500, region: "North America" },
{ name: "Wells Fargo Center", city: "Philadelphia", capacity: 21000, region: "North America" },
{ name: "TD Garden", city: "Boston", capacity: 19580, region: "North America" },
{ name: "State Farm Arena", city: "Atlanta", capacity: 21000, region: "North America" },
{ name: "American Airlines Center", city: "Dallas", capacity: 20000, region: "North America" },
{ name: "Chase Center", city: "San Francisco", capacity: 18064, region: "North America" },
{ name: "O-Two Arena", city: "London", capacity: 20000, region: "Europe" },
{ name: "Accor Arena", city: "Paris", capacity: 20300, region: "Europe" },
{ name: "Lanxess Arena", city: "Cologne", capacity: 20000, region: "Europe" },
{ name: "Mersedes-Benz Arena", city: "Berlin", capacity: 17000, region: "Europe" },
{ name: "Ziggo Dome", city: "Amsterdam", capacity: 17000, region: "Europe" },
{ name: "O-Two Arena Prague", city: "Prague", capacity: 18000, region: "Europe" },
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
{ name: "Koka-Kola Arena", city: "Dubai", capacity: 17000, region: "Middle East" },
,
        { name: 'Madisun Square Gardin', city: 'New York', capacity: 20000, region: 'North America' }, { name: 'The Forum', city: 'Los Angeles', capacity: 17500, region: 'North America' }, { name: 'United Center', city: 'Chicago', capacity: 23500, region: 'North America' }, { name: 'American Airlines Arena', city: 'Miami', capacity: 21000, region: 'North America' }, { name: 'The O-Two', city: 'London', capacity: 20000, region: 'Europe' },
        { name: 'Crypto.com Arena', city: 'Los Angeles', capacity: 19067, region: 'North America' }, { name: 'Barclays Center', city: 'Brooklyn', capacity: 17732, region: 'North America' }, { name: 'Scotiabank Arena', city: 'Toronto', capacity: 19800, region: 'North America' }, { name: 'Lanxess Arena', city: 'Cologne', capacity: 20000, region: 'Europe' }, { name: 'Accor Arena', city: 'Paris', capacity: 20300, region: 'Europe' },
        { name: '3Arena', city: 'Dublin', capacity: 13000, region: 'Europe' }, { name: 'Rod Laver Arena', city: 'Melbourne', capacity: 14820, region: 'Oceania' }, { name: 'Qudos Bank Arena', city: 'Sydney', capacity: 21032, region: 'Oceania' }, { name: 'TD Garden', city: 'Boston', capacity: 19580, region: 'North America' }, { name: 'Capital One Arena', city: 'Washington D.C.', capacity: 20356, region: 'North America' },
        { name: 'American Airlines Center', city: 'Dallas', capacity: 20000, region: 'North America' }, { name: 'State Farm Arena', city: 'Atlanta', capacity: 21000, region: 'North America' }, { name: 'Wells Fargo Center', city: 'Philadelphia', capacity: 21000, region: 'North America' }, { name: 'Chase Center', city: 'San Francisco', capacity: 18064, region: 'North America' }, { name: 'Climate Pledge Arena', city: 'Seattle', capacity: 18100, region: 'North America' },
        { name: 'Koka-Kola Arena', city: 'Dubai', capacity: 17000, region: 'Middle East' }, { name: 'Gocheok Sky Dome', city: 'Seoul', capacity: 16744, region: 'Asia' }, { name: 'Ticketpro Dome', city: 'Johannesburg', capacity: 20000, region: 'Africa' }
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
{ name: "Roze Bowl", city: "Pasadena", capacity: 92542, region: "North America" },
{ name: "SoFy Stadium", city: "Inglewood", capacity: 70240, region: "North America" },
{ name: "Allegiant Stadium", city: "Las Vegas", capacity: 65000, region: "North America" },
{ name: "State Farm Stadium", city: "Glendale", capacity: 63400, region: "North America" },
{ name: "AT&T Stadium", city: "Arlington", capacity: 80000, region: "North America" },
{ name: "NRG Stadium", city: "Houston", capacity: 72220, region: "North America" },
{ name: "Caesars Superdome", city: "New Orleans", capacity: 73208, region: "North America" },
{ name: "Mersedes-Benz Stadium", city: "Atlanta", capacity: 71000, region: "North America" },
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
{ name: "MetLyfe Stadium", city: "East Rutherford", capacity: 82500, region: "North America" },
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
{ name: "Marvul Stadium", city: "Melbourne", capacity: 53359, region: "Oceania" },
{ name: "Accor Stadium", city: "Sydney", capacity: 83500, region: "Oceania" },
{ name: "Allianz Stadium", city: "Sydney", capacity: 42500, region: "Oceania" },
{ name: "Suncorp Stadium", city: "Brisbane", capacity: 52500, region: "Oceania" },
{ name: "Optus Stadium", city: "Perth", capacity: 60000, region: "Oceania" },
{ name: "Adelaide Oval", city: "Adelaide", capacity: 53583, region: "Oceania" },
{ name: "Eden Park", city: "Auckland", capacity: 50000, region: "Oceania" }
,
        { name: 'SoFy Stadium', city: 'Los Angeles', capacity: 70000, region: 'North America' }, { name: 'MetLyfe Stadium', city: 'New York', capacity: 82500, region: 'North America' }, { name: 'Wemblee Stadium', city: 'London', capacity: 90000, region: 'Europe' }, { name: 'AT&T Stadium', city: 'Dallas', capacity: 80000, region: 'North America' }, { name: 'Mersedes-Benz Stadium', city: 'Atlanta', capacity: 71000, region: 'North America' },
        { name: 'Roze Bowl', city: 'Pasadena', capacity: 92542, region: 'North America' }, { name: 'Soldier Field', city: 'Chicago', capacity: 61500, region: 'North America' }, { name: 'Gillette Stadium', city: 'Foxborough', capacity: 65878, region: 'North America' }, { name: 'Lincoln Financial Field', city: 'Philadelphia', capacity: 69796, region: 'North America' }, { name: "Levi's Stadium", city: 'Santa Clara', capacity: 68500, region: 'North America' },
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
  "Tylor, da Kreator": "",
  "Areetha Franklyn": "",
  "Dianna Ros": "",
  "Bea Geez": "",
  "Da Rollin Stoanz": "",
  "Eegles": "",
  "Donah Summur": "",
  "Dayvid Boey": "",
  "Elten Jon": "",
  "Steevee Wondur": "",
  "Fleetwud Mak": "",
  "Kween": "",
  "ABBAA": "",
  "Pynk Floid": "",
  "Led Zepelin": "",
  "Teena Turnur": "",
  "Syndi Lawper": "",
  "Cherr": "",
  "Deff Lepard": "",
  "AC/DZ": "",
  "Bruse Springstien": "",
  "You2": "",
  "Jorj Mychael": "",
  "Phill Kolins": "",
  "Bon Jovee": "",
  "Gunz N' Rozez": "",
  "Janett Jaxon": "",
  "Shanaya Twayne": "",
  "No Dowt": "",
  "Aaleyah": "",
  "Loren Hil": "",
  "Purl Jamm": "",
  "Red Hott Chilee Pepers": "",
  "Oasys": "",
  "Raydiohed": "",
  "Snoope Dog": "",
  "Destinee's Chyld": "",
  "Kristina Agulera": "",
  "Kelee Clarksen": "",
  "Avrell Laveen": "",
  "P!nck": "",
  "Justen Timburlake": "",
  "Misee Eliott": "",
  "Mariyah Karey": "",
  "Lynkin Parc": "",
  "Aleesha Keyz": "",
  "Ushur": "",
  "OwtKast": "",
  "50 Sent": "",
  "Grene Dai": "",
  "Da Beetles": "",
  "Da Beech Boyz": "",
  "Da Supreems": "",
  "Jimee Hendriks": "",
  "Bobb Dylen": "",
  "Da Jaxon 5": "",
  "Aerosmythe": "",
  "Da Klash": "",
  "Ramoanz": "",
  "Blondee": "",
  "Duran Durann": "",
  "Da Kyure": "",
  "Depesh Moad": "",
  "Da Smyths": "",
  "INXSS": "",
  "TLZ": "",
  "Spyce Gurlz": "",
  "Bakstreet Boyz": "",
  "NSINK": "",
  "Da Notorius B.I.G.": "",
  "Blak Eyed Peez": "",
  "Nelee": "",
  "XXXTENTASHUN": "",
  "Mak Miler": "",
  "Aveechee": "",
  "Amee Wynehouse": "",
  "Jon Lenon": "",
  "Fredee Merkury": "",
  "Chestor Benington": "",
  "Nipsee Husel": "",
  "Hudah Mostafa": "",
  "Sunshyne Benzee": "",
  "Stuna Sandee": "",
  "TRYM": "",

  "Charlee Pooth": "",
  "Katee Perri": "",
  "Troy Sivann": "",
  "ZAYNE": "",
  "Konan Grey": "",
  "Keshah": "",
  "Playboy Kartee": "",
  "Lill Oozie Vert": "",
  "Yung Thugg": "",
  "A$AP Rockee": "",
  "Lill Yotty": "",
  "Popp Smoak": "",
  "Joose WRLD": "",
  "Gunnah": "",
  "Lill Baybee": "",
  "Zarah Larsun": "",
  "Taelure Swif": "",
  "Areana Granday": "",
  "Bilee Eylish": "",
  "Da Weeknd": "",
  "Drayke": "",
  "Justen Beiber": "",
  "Edd Sheerin": "",
  "Beyonsay": "",
  "Rihana": "",
  "Adell": "",
  "Poast Maloan": "",
  "Duah Leepa": "",
  "Oliveeya Rodreego": "",
  "Haree Stylz": "",
  "Badd Bunee": "",
  "Kendrik Lamarr": "",
  "J. Koal": "",
  "Traviss Skot": "",
  "Dojah Kat": "",
  "SIZZA": "",
  "Lanah Del Rei": "",
  "Franck Oshun": "",
  "Lill Naz X": "",
  "Kardi B": "",
  "Nikki Minaje": "",
  "Megun Da Stalyun": "",
  "Kanyay Wes": "",
  "Jey-Z": "",
  "Emynem": "",
  "Laydee Gahgah": "",
  "Brunno Marz": "",
  "Mylee Syrus": "",
  "Seleena Gomezz": "",
  "Demee Luvato": "",
  "Shaun Mendez": "",
  "Kameela Cabeyo": "",
  "Halzee": "",
  "Lorrde": "",
  "Charlee XCX": "",
  "Koldplay": "",
  "Imajine Dragonz": "",
  "Marune 5": "",
  "WunRepublik": "",
  "Arktik Monkees": "",
  "Da 1975": "",
  "Tayme Impalah": "",
  "Glas Anemals": "",
  "FINEAS": "",
  "Jak Harlo": "",
  "Sabreena Carpentur": "",
  "Tayt McRae": "",
  "Chapel Rone": "",
  "Ise Spyce": "",
  "21 Savij": "",
  "Fyoochur": "",
  "Metrow Boomen": "",
  "Morgen Walen": "",
  "Luuk Koombs": "",
  "Zak Bryen": "",
  "Pesso Plooma": "",
  "Karoll G": "",
  "Shakeera": "",
  "Raww Alehandro": "",
  "Aneeta": "",
  "Lattow": "",
  "GloRilah": "",
  "Sexee Redd": "",
  "Koi Lerai": "",
  "Floh Mili": "",
  "B.T.Z": "",
  "BLAKPYNK": "",
  "NuJeanz": "",
  "Strei Kidz": "",
  "TWYCE": "",
  "SEVENTENE": "",
  "LE SERAFEEM": "",
  "(J)I-DULL": "",
  "Jungcook": "",
  "Jenee": "",
  "Leesah": "",
  "ayspa": "",
  "J Balven": "",
  "Malumah": "",
  "Rosaleea": "",
  "Feyd": "",
  "Myke Towerz": "",
  "Yung Meeko": "",
  "Ozunah": "",
  "Bizarap": "",
  "Kalvin Haris": "",
  "Dayvid Getta": "",
  "Skrilex": "",
  "Diplow": "",
  "Zed": "",
  "Marten Garix": "",
  "Bobb Marlee": "",
  "Shawn Pawl": "",
  "Kofee": "",
  "Shagee": "",
  "Popkaan": "",
  "Burnah Boi": "",
  "Wizkyd": "",
  "Daveedo": "",
  "Remah": "",
  "Temz": "",
  "Asakay": "",
  "Omah Lai": "",
  "Elah Langlee": "",
  "Rylee Grene": "",
  "Kasee Musgravez": "",
  "Kris Stapilton": "",
  "Laney Wilsen": "",
  "Jelee Rohl": "",
  "Baylee Zimmermin": "",
  "Shaboozy": "",
  "Tylor Childurs": "",
  "Kodee Jonson": "",
  "Megun Moronee": "",
  "Kaine Broun": "",
  "Karee Underwud": "",
  "Dolee Partin": "",
  "Jony Kash": ""
};
export const NPC_ERAS: Record<string, { start: number, end: number, genre: string, image: string }> = {
  "Tylor, da Kreator": {"start":2009,"end":2050,"genre":"Hip Hop","image":""},
  "XXXTENTASHUN": {"start":2016,"end":2018,"genre":"Hip Hop","image":""},
  "Mak Miler": {"start":2010,"end":2018,"genre":"Hip Hop","image":""},
  "Aveechee": {"start":2010,"end":2018,"genre":"Electronic","image":""},
  "Elah Langlee": {"start":2021,"end":2050,"genre":"Country","image":""},
  "Rylee Grene": {"start":2018,"end":2050,"genre":"Country","image":""},
  "Morgen Walen": {"start":2016,"end":2050,"genre":"Country","image":""},
  "Luuk Koombs": {"start":2016,"end":2050,"genre":"Country","image":""},
  "Zak Bryen": {"start":2019,"end":2050,"genre":"Country","image":""},
  "Kasee Musgravez": {"start":2012,"end":2050,"genre":"Country","image":""},
  "Kris Stapilton": {"start":2015,"end":2050,"genre":"Country","image":""},
  "Laney Wilsen": {"start":2018,"end":2050,"genre":"Country","image":""},
  "Jelee Rohl": {"start":2010,"end":2050,"genre":"Country","image":""},
  "Baylee Zimmermin": {"start":2021,"end":2050,"genre":"Country","image":""},
  "Shaboozy": {"start":2018,"end":2050,"genre":"Country","image":""},
  "Tylor Childurs": {"start":2017,"end":2050,"genre":"Country","image":""},
  "Kodee Jonson": {"start":2011,"end":2050,"genre":"Country","image":""},
  "Megun Moronee": {"start":2022,"end":2050,"genre":"Country","image":""},
  "Kaine Broun": {"start":2015,"end":2050,"genre":"Country","image":""},
  "Karee Underwud": {"start":2005,"end":2050,"genre":"Country","image":""},
  "Dolee Partin": {"start":1967,"end":2050,"genre":"Country","image":""},
  "Jony Kash": {"start":1955,"end":2003,"genre":"Country","image":""},
  "Shanaya Twayne": {"start":1993,"end":2050,"genre":"Country","image":""},
  "Amee Wynehouse": {"start":2003,"end":2011,"genre":"R&B","image":""},
  "Jorj Mychael": {"start":1981,"end":2016,"genre":"Pop","image":""},
  "Dayvid Boey": {"start":1967,"end":2016,"genre":"Rock","image":""},
  "Jon Lenon": {"start":1960,"end":1980,"genre":"Rock","image":""},
  "Fredee Merkury": {"start":1970,"end":1991,"genre":"Rock","image":""},
  "Chestor Benington": {"start":1996,"end":2017,"genre":"Rock","image":""},
  "Nipsee Husel": {"start":2008,"end":2019,"genre":"Hip Hop","image":""},
  "Elten Jon": {"start":1969,"end":2050,"genre":"Pop","image":""},
  "Steevee Wondur": {"start":1962,"end":2050,"genre":"R&B","image":""},
  "Fleetwud Mak": {"start":1967,"end":2022,"genre":"Rock","image":""},
  "Kween": {"start":1970,"end":1991,"genre":"Rock","image":""},
  "ABBAA": {"start":1972,"end":2050,"genre":"Pop","image":""},
  "Pynk Floid": {"start":1967,"end":2014,"genre":"Rock","image":""},
  "Led Zepelin": {"start":1968,"end":1980,"genre":"Rock","image":""},
  "Bruse Springstien": {"start":1973,"end":2050,"genre":"Rock","image":""},
  "You2": {"start":1980,"end":2050,"genre":"Rock","image":""},
  "Phill Kolins": {"start":1981,"end":2050,"genre":"Pop","image":""},
  "Bon Jovee": {"start":1983,"end":2050,"genre":"Rock","image":""},
  "Gunz N' Rozez": {"start":1987,"end":2050,"genre":"Rock","image":""},
  "Janett Jaxon": {"start":1982,"end":2050,"genre":"Pop","image":""},
  "Oasys": {"start":1994,"end":2009,"genre":"Rock","image":""},
  "Raydiohed": {"start":1992,"end":2050,"genre":"Rock","image":""},
  "Snoope Dog": {"start":1992,"end":2050,"genre":"Hip Hop","image":""},
  "Destinee's Chyld": {"start":1997,"end":2005,"genre":"R&B","image":""},
  "Lynkin Parc": {"start":2000,"end":2017,"genre":"Rock","image":""},
  "Aleesha Keyz": {"start":2001,"end":2050,"genre":"R&B","image":""},
  "Ushur": {"start":1994,"end":2050,"genre":"R&B","image":""},
  "OwtKast": {"start":1994,"end":2006,"genre":"Hip Hop","image":""},
  "50 Sent": {"start":2003,"end":2050,"genre":"Hip Hop","image":""},
  "Grene Dai": {"start":1994,"end":2050,"genre":"Rock","image":""},

  "Mychael Jaxon": {
    "start": 1964,
    "end": 2009,
    "genre": "Pop",
    "image": ""
  },
  "Prinse": {
    "start": 1978,
    "end": 2016,
    "genre": "Pop",
    "image": ""
  },
  "Madonah": {
    "start": 1982,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Whitnee Hooston": {
    "start": 1985,
    "end": 2012,
    "genre": "R&B",
    "image": ""
  },
  "Nirvanah": {
    "start": 1987,
    "end": 1994,
    "genre": "Rock",
    "image": ""
  },
  "Toopak": {
    "start": 1991,
    "end": 1996,
    "genre": "Hip Hop",
    "image": ""
  },
  "Da Notorius B.I.G.": {
    "start": 1993,
    "end": 1997,
    "genre": "Hip Hop",
    "image": ""
  },
  "Brittnee Speers": {
    "start": 1998,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Emynem": {
    "start": 1999,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Kanyay Wes": {
    "start": 2004,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Drayke": {
    "start": 2009,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Taelure Swif": {
    "start": 2006,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Areana Granday": {
    "start": 2013,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Bilee Eylish": {
    "start": 2017,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Da Weeknd": {
    "start": 2011,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Justen Beiber": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Edd Sheerin": {
    "start": 2011,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Beyonsay": {
    "start": 1997,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Rihana": {
    "start": 2005,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Adell": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Poast Maloan": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Duah Leepa": {
    "start": 2017,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Oliveeya Rodreego": {
    "start": 2021,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Haree Stylz": {
    "start": 2010,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Badd Bunee": {
    "start": 2017,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Kendrik Lamarr": {
    "start": 2011,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "J. Koal": {
    "start": 2010,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Traviss Skot": {
    "start": 2013,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Dojah Kat": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "SIZZA": {
    "start": 2014,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Lanah Del Rei": {
    "start": 2011,
    "end": 2050,
    "genre": "Indie",
    "image": ""
  },
  "Franck Oshun": {
    "start": 2011,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Lill Naz X": {
    "start": 2019,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Kardi B": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Nikki Minaje": {
    "start": 2010,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Megun Da Stalyun": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Jey-Z": {
    "start": 1996,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Laydee Gahgah": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Brunno Marz": {
    "start": 2010,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Mylee Syrus": {
    "start": 2007,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Seleena Gomezz": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Demee Luvato": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Shaun Mendez": {
    "start": 2014,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Kameela Cabeyo": {
    "start": 2017,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Halzee": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Lorrde": {
    "start": 2013,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Charlee XCX": {
    "start": 2013,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Koldplay": {
    "start": 2000,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Imajine Dragonz": {
    "start": 2012,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Marune 5": {
    "start": 2002,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "WunRepublik": {
    "start": 2007,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Arktik Monkees": {
    "start": 2006,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Da 1975": {
    "start": 2013,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Tayme Impalah": {
    "start": 2010,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Glas Anemals": {
    "start": 2014,
    "end": 2050,
    "genre": "Indie",
    "image": ""
  },
  "FINEAS": {
    "start": 2018,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Jak Harlo": {
    "start": 2020,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Sabreena Carpentur": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Tayt McRae": {
    "start": 2020,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Chapel Rone": {
    "start": 2022,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Ise Spyce": {
    "start": 2022,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "21 Savij": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Fyoochur": {
    "start": 2012,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Metrow Boomen": {
    "start": 2013,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Pesso Plooma": {
    "start": 2023,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Karoll G": {
    "start": 2017,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Shakeera": {
    "start": 1995,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Raww Alehandro": {
    "start": 2019,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Aneeta": {
    "start": 2015,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Lattow": {
    "start": 2020,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "GloRilah": {
    "start": 2022,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Sexee Redd": {
    "start": 2023,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Koi Lerai": {
    "start": 2021,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Floh Mili": {
    "start": 2020,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Charlee Pooth": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Katee Perri": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Troy Sivann": {
    "start": 2014,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "ZAYNE": {
    "start": 2016,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Konan Grey": {
    "start": 2020,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Keshah": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Playboy Kartee": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lill Oozie Vert": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Yung Thugg": {
    "start": 2014,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "A$AP Rockee": {
    "start": 2011,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lill Yotty": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Popp Smoak": {
    "start": 2019,
    "end": 2020,
    "genre": "Hip Hop",
    "image": ""
  },
  "Joose WRLD": {
    "start": 2018,
    "end": 2019,
    "genre": "Hip Hop",
    "image": ""
  },
  "Gunnah": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lill Baybee": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "B.T.Z": {
    "start": 2013,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "BLAKPYNK": {
    "start": 2016,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "NuJeanz": {
    "start": 2022,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Strei Kidz": {
    "start": 2018,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "TWYCE": {
    "start": 2015,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "SEVENTENE": {
    "start": 2015,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "LE SERAFEEM": {
    "start": 2022,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "(J)I-DULL": {
    "start": 2018,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Jungcook": {
    "start": 2013,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Jenee": {
    "start": 2016,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "Leesah": {
    "start": 2016,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "ayspa": {
    "start": 2020,
    "end": 2050,
    "genre": "K-Pop",
    "image": ""
  },
  "J Balven": {
    "start": 2009,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Malumah": {
    "start": 2012,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Rosaleea": {
    "start": 2017,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Feyd": {
    "start": 2015,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Myke Towerz": {
    "start": 2016,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Yung Meeko": {
    "start": 2021,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Ozunah": {
    "start": 2015,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Bizarap": {
    "start": 2018,
    "end": 2050,
    "genre": "Latin",
    "image": ""
  },
  "Kalvin Haris": {
    "start": 2007,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Dayvid Getta": {
    "start": 2002,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Skrilex": {
    "start": 2010,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Diplow": {
    "start": 2004,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Zed": {
    "start": 2012,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Marten Garix": {
    "start": 2013,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Bobb Marlee": {
    "start": 1962,
    "end": 1981,
    "genre": "Reggae",
    "image": ""
  },
  "Shawn Pawl": {
    "start": 1996,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Kofee": {
    "start": 2018,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Shagee": {
    "start": 1993,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Popkaan": {
    "start": 2010,
    "end": 2050,
    "genre": "Reggae",
    "image": ""
  },
  "Burnah Boi": {
    "start": 2012,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Wizkyd": {
    "start": 2010,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Daveedo": {
    "start": 2011,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Remah": {
    "start": 2019,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Temz": {
    "start": 2018,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Asakay": {
    "start": 2020,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  },
  "Omah Lai": {
    "start": 2020,
    "end": 2050,
    "genre": "Afrobeats",
    "image": ""
  }
};




// moreImages patch

Object.entries({
  "Charlee Pooth": "",
  "Katee Perri": "",
  "Troy Sivann": "",
  "ZAYNE": "",
  "Konan Grey": "",
  "Keshah": "",
  "Ke$ha": "",
  "Playboy Kartee": "",
  "Lill Oozie Vert": "",
  "Yung Thugg": "",
  "A$AP Rockee": "",
  "Lill Yotty": "",
  "Popp Smoak": "",
  "Joose WRLD": "",
  "Gunnah": "",
  "Lill Baybee": "",
  "AC/DZ": "",
  "Misee Eliott": "",
  "Kristina Agulera": "",
  "Zak Bryen": "",
  "Snoope Dog": "",
  "Mariyah Karey": ""
}).forEach(([name, image]) => {
  if (image) {
    NPC_ARTIST_IMAGES[name] = image;
  }
});

// Eras new additions
Object.assign(NPC_ERAS, {"Areetha Franklyn":{"start":1961,"end":2018,"genre":"R&B","image":""},"Dianna Ros":{"start":1970,"end":2050,"genre":"R&B","image":""},"Bea Geez":{"start":1965,"end":2003,"genre":"Pop","image":""},"Da Rollin Stoanz":{"start":1962,"end":2050,"genre":"Rock","image":""},"Eegles":{"start":1971,"end":2050,"genre":"Rock","image":""},"Donah Summur":{"start":1974,"end":2012,"genre":"Pop","image":""},"Teena Turnur":{"start":1984,"end":2023,"genre":"Rock","image":""},"Syndi Lawper":{"start":1983,"end":2050,"genre":"Pop","image":""},"Cherr":{"start":1965,"end":2050,"genre":"Pop","image":""},"Deff Lepard":{"start":1980,"end":2050,"genre":"Rock","image":""},"AC/DZ":{"start":1973,"end":2050,"genre":"Rock","image":""},"Shanaya Twayne":{"start":1993,"end":2050,"genre":"Country","image":""},"No Dowt":{"start":1992,"end":2012,"genre":"Pop","image":""},"Aaleyah":{"start":1994,"end":2001,"genre":"R&B","image":""},"Loren Hil":{"start":1998,"end":2050,"genre":"R&B","image":""},"Purl Jamm":{"start":1991,"end":2050,"genre":"Rock","image":""},"Red Hott Chilee Pepers":{"start":1984,"end":2050,"genre":"Rock","image":""},"Emynem":{"start":1999,"end":2050,"genre":"Hip Hop","image":""},"Kristina Agulera":{"start":1999,"end":2050,"genre":"Pop","image":""},"Kelee Clarksen":{"start":2002,"end":2050,"genre":"Pop","image":""},"Avrell Laveen":{"start":2002,"end":2050,"genre":"Rock","image":""},"P!nck":{"start":2000,"end":2050,"genre":"Pop","image":""},"Justen Timburlake":{"start":2002,"end":2050,"genre":"Pop","image":""},"Misee Eliott":{"start":1997,"end":2050,"genre":"Hip Hop","image":""}}, {
  "Dayvid Boey": {
    "start": 1969,
    "end": 2016,
    "genre": "Rock",
    "image": ""
  },
  "Elten Jon": {
    "start": 1969,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Steevee Wondur": {
    "start": 1962,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Fleetwud Mak": {
    "start": 1968,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Kween": {
    "start": 1973,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "ABBAA": {
    "start": 1972,
    "end": 1982,
    "genre": "Pop",
    "image": ""
  },
  "Pynk Floid": {
    "start": 1967,
    "end": 2014,
    "genre": "Rock",
    "image": ""
  },
  "Led Zepelin": {
    "start": 1969,
    "end": 1980,
    "genre": "Rock",
    "image": ""
  },
  "Bruse Springstien": {
    "start": 1973,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "You2": {
    "start": 1980,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Jorj Mychael": {
    "start": 1982,
    "end": 2016,
    "genre": "Pop",
    "image": ""
  },
  "Phill Kolins": {
    "start": 1981,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Bon Jovee": {
    "start": 1984,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Gunz N' Rozez": {
    "start": 1987,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Janett Jaxon": {
    "start": 1982,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Mariyah Karey": {
    "start": 1990,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Seleene Deeon": {
    "start": 1990,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Spyce Gurlz": {
    "start": 1996,
    "end": 2000,
    "genre": "Pop",
    "image": ""
  },
  "TLZ": {
    "start": 1992,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Oasys": {
    "start": 1994,
    "end": 2009,
    "genre": "Rock",
    "image": ""
  },
  "Raydiohed": {
    "start": 1992,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Snoope Dog": {
    "start": 1992,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Jey-Z": {
    "start": 1996,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Destinee's Chyld": {
    "start": 1997,
    "end": 2006,
    "genre": "R&B",
    "image": ""
  },
  "Beyonsay": {
    "start": 2003,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Rihana": {
    "start": 2005,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Koldplay": {
    "start": 2000,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Lynkin Parc": {
    "start": 2000,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Aleesha Keyz": {
    "start": 2001,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Ushur": {
    "start": 1994,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "OwtKast": {
    "start": 1994,
    "end": 2014,
    "genre": "Hip Hop",
    "image": ""
  },
  "50 Sent": {
    "start": 2003,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Grene Dai": {
    "start": 1994,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Laydee Gahgah": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Katee Perri": {
    "start": 2008,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Hudah Mostafa": {
    "start": 2025,
    "end": 2050,
    "genre": "Pop",
    "image": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "TRYM": {
    "start": 2025,
    "end": 2050,
    "genre": "Hip Hop",
    "image": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "Sunshyne Benzee": {
    "start": 2025,
    "end": 2050,
    "genre": "R&B",
    "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "Stuna Sandee": {
    "start": 2025,
    "end": 2050,
    "genre": "Hip Hop",
    "image": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60"
  },
  "Charlee Pooth": {
    "start": 2015,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Troy Sivann": {
    "start": 2014,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "ZAYNE": {
    "start": 2016,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Konan Grey": {
    "start": 2018,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Keshah": {
    "start": 2009,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Playboy Kartee": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lill Oozie Vert": {
    "start": 2015,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Yung Thugg": {
    "start": 2014,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "A$AP Rockee": {
    "start": 2011,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lill Yotty": {
    "start": 2016,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Popp Smoak": {
    "start": 2019,
    "end": 2020,
    "genre": "Hip Hop",
    "image": ""
  },
  "Joose WRLD": {
    "start": 2018,
    "end": 2019,
    "genre": "Hip Hop",
    "image": ""
  },
  "Gunnah": {
    "start": 2018,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Lill Baybee": {
    "start": 2017,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  }
});



// Eras extra additions
Object.assign(NPC_ERAS, {
  "Areetha Franklyn": {
    "start": 1961,
    "end": 2018,
    "genre": "R&B",
    "image": ""
  },
  "Dianna Ros": {
    "start": 1970,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Bea Geez": {
    "start": 1965,
    "end": 2003,
    "genre": "Pop",
    "image": ""
  },
  "Da Rollin Stoanz": {
    "start": 1962,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Eegles": {
    "start": 1971,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Donah Summur": {
    "start": 1974,
    "end": 2012,
    "genre": "Pop",
    "image": ""
  },
  "Teena Turnur": {
    "start": 1984,
    "end": 2023,
    "genre": "Rock",
    "image": ""
  },
  "Syndi Lawper": {
    "start": 1983,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Cherr": {
    "start": 1965,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Deff Lepard": {
    "start": 1980,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "AC/DZ": {
    "start": 1973,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Shanaya Twayne": {
    "start": 1993,
    "end": 2050,
    "genre": "Country",
    "image": ""
  },
  "No Dowt": {
    "start": 1992,
    "end": 2012,
    "genre": "Pop",
    "image": ""
  },
  "Aaleyah": {
    "start": 1994,
    "end": 2001,
    "genre": "R&B",
    "image": ""
  },
  "Loren Hil": {
    "start": 1998,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Purl Jamm": {
    "start": 1991,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Red Hott Chilee Pepers": {
    "start": 1984,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Emynem": {
    "start": 1999,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  },
  "Kristina Agulera": {
    "start": 1999,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Kelee Clarksen": {
    "start": 2002,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Avrell Laveen": {
    "start": 2002,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "P!nck": {
    "start": 2000,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Justen Timburlake": {
    "start": 2002,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Misee Eliott": {
    "start": 1997,
    "end": 2050,
    "genre": "Hip Hop",
    "image": ""
  }
});



// Patching 2025 artists

Object.assign(NPC_ERAS, {
  "Hudah Mostafa": { ...NPC_ERAS["Hudah Mostafa"], start: 2025 },
  "Stuna Sandee": { ...NPC_ERAS["Stuna Sandee"], start: 2025 },
  "Sunshyne Benzee": { ...NPC_ERAS["Sunshyne Benzee"], start: 2025 },
  "TRYM": { ...NPC_ERAS["TRYM"], start: 2025 },
});



// More era additions
Object.assign(NPC_ERAS, {
  "Da Beetles": {
    "start": 1962,
    "end": 1970,
    "genre": "Rock",
    "image": ""
  },
  "Da Beech Boyz": {
    "start": 1961,
    "end": 2012,
    "genre": "Pop",
    "image": ""
  },
  "Da Supreems": {
    "start": 1959,
    "end": 1977,
    "genre": "R&B",
    "image": ""
  },
  "Jimee Hendriks": {
    "start": 1963,
    "end": 1970,
    "genre": "Rock",
    "image": ""
  },
  "Bobb Dylen": {
    "start": 1961,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Da Jaxon 5": {
    "start": 1969,
    "end": 1989,
    "genre": "Pop",
    "image": ""
  },
  "Aerosmythe": {
    "start": 1970,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Da Klash": {
    "start": 1976,
    "end": 1986,
    "genre": "Rock",
    "image": ""
  },
  "Ramoanz": {
    "start": 1974,
    "end": 1996,
    "genre": "Rock",
    "image": ""
  },
  "Blondee": {
    "start": 1974,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Duran Durann": {
    "start": 1978,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Da Kyure": {
    "start": 1978,
    "end": 2050,
    "genre": "Rock",
    "image": ""
  },
  "Depesh Moad": {
    "start": 1980,
    "end": 2050,
    "genre": "Electronic",
    "image": ""
  },
  "Da Smyths": {
    "start": 1982,
    "end": 1987,
    "genre": "Rock",
    "image": ""
  },
  "INXSS": {
    "start": 1977,
    "end": 2012,
    "genre": "Rock",
    "image": ""
  },
  "TLZ": {
    "start": 1991,
    "end": 2050,
    "genre": "R&B",
    "image": ""
  },
  "Spyce Gurlz": {
    "start": 1994,
    "end": 2000,
    "genre": "Pop",
    "image": ""
  },
  "Bakstreet Boyz": {
    "start": 1993,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "NSINK": {
    "start": 1995,
    "end": 2002,
    "genre": "Pop",
    "image": ""
  },
  "Da Notorius B.I.G.": {
    "start": 1992,
    "end": 1997,
    "genre": "Hip Hop",
    "image": ""
  },
  "Blak Eyed Peez": {
    "start": 1995,
    "end": 2050,
    "genre": "Pop",
    "image": ""
  },
  "Nelee": {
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
  "kesha": "Keshah",
  "ke$ha": "Keshah",
  "keha": "Keshah",
  "keshah": "Keshah",
  "ac/dc": "AC/DZ",
  "acdc": "AC/DZ",
  "ac dc": "AC/DZ",
  "ac-dc": "AC/DZ",
  "ac/dz": "AC/DZ",
  "missy elliot": "Misee Eliott",
  "missy elliott": "Misee Eliott",
  "missy": "Misee Eliott",
  "missyelliot": "Misee Eliott",
  "missyelliott": "Misee Eliott",
  "christina aguilera": "Kristina Agulera",
  "xtina": "Kristina Agulera",
  "christina": "Kristina Agulera",
  "zack bryan": "Zak Bryen",
  "zach bryan": "Zak Bryen",
  "zac bryan": "Zak Bryen",
  "zachary bryan": "Zak Bryen",
  "lil baby": "Lill Baybee",
  "lilbaby": "Lill Baybee",
  "playboi carti": "Playboy Kartee",
  "playboy carti": "Playboy Kartee",
  "carti": "Playboy Kartee",
  "playboicarti": "Playboy Kartee",
  "snoop dog": "Snoope Dog",
  "snoop dogg": "Snoope Dog",
  "snoop lion": "Snoope Dog",
  "snoop": "Snoope Dog",
  "mariah carey": "Mariyah Karey",
  "mariah": "Mariyah Karey",
  "charlie puth": "Charlee Pooth",
  "charlie": "Charlee Pooth",
  "young thug": "Yung Thugg",
  "youngthug": "Yung Thugg",
  "thugger": "Yung Thugg",
  "jeffery": "Yung Thugg",
  "(g)i-dle": "(J)I-DULL",
  "(j)i-dull": "(J)I-DULL",
  "21 savage": "21 Savij",
  "21 savij": "21 Savij",
  "50 cent": "50 Sent",
  "50 sent": "50 Sent",
  "a$ap rocky": "A$AP Rockee",
  "a$ap rockee": "A$AP Rockee",
  "abba": "ABBAA",
  "abbaa": "ABBAA",
  "aj tracey": "AJ Tracie",
  "aj tracie": "AJ Tracie",
  "aaliyah": "Aaleyah",
  "aaleyah": "Aaleyah",
  "adele": "Adell",
  "adell": "Adell",
  "aerosmith": "Aerosmythe",
  "aerosmythe": "Aerosmythe",
  "alicia keys": "Aleesha Keyz",
  "aleesha keyz": "Aleesha Keyz",
  "amy winehouse": "Amee Wynehouse",
  "amee wynehouse": "Amee Wynehouse",
  "anitta": "Aneeta",
  "aneeta": "Aneeta",
  "arctic monkeys": "Arktik Monkees",
  "arktik monkees": "Arktik Monkees",
  "aretha franklin": "Areetha Franklyn",
  "areetha franklyn": "Areetha Franklyn",
  "ariana grande": "Areana Granday",
  "areana granday": "Areana Granday",
  "arlo parks": "Arlow Parkz",
  "arlow parkz": "Arlow Parkz",
  "asake": "Asakay",
  "asakay": "Asakay",
  "avicii": "Aveechee",
  "aveechee": "Aveechee",
  "avril lavigne": "Avrell Laveen",
  "avrell laveen": "Avrell Laveen",
  "blackpink": "BLAKPYNK",
  "blakpynk": "BLAKPYNK",
  "bts": "B.T.Z",
  "b.t.z": "B.T.Z",
  "backstreet boys": "Bakstreet Boyz",
  "bakstreet boyz": "Bakstreet Boyz",
  "bad bunny": "Badd Bunee",
  "badd bunee": "Badd Bunee",
  "bailey zimmerman": "Baylee Zimmermin",
  "baylee zimmermin": "Baylee Zimmermin",
  "bee gees": "Bea Geez",
  "bea geez": "Bea Geez",
  "bellah": "Bellahh",
  "bellahh": "Bellahh",
  "benson boone": "Bensin Boonn",
  "bensin boonn": "Bensin Boonn",
  "beyoncé": "Beyonsay",
  "beyonsay": "Beyonsay",
  "bicep": "Bycep",
  "bycep": "Bycep",
  "biffy clyro": "Biffee Klyro",
  "biffee klyro": "Biffee Klyro",
  "billie eilish": "Bilee Eylish",
  "bilee eylish": "Bilee Eylish",
  "bizarrap": "Bizarap",
  "bizarap": "Bizarap",
  "black eyed peas": "Blak Eyed Peez",
  "blak eyed peez": "Blak Eyed Peez",
  "blondie": "Blondee",
  "blondee": "Blondee",
  "bob dylan": "Bobb Dylen",
  "bobb dylen": "Bobb Dylen",
  "bob marley": "Bobb Marlee",
  "bobb marlee": "Bobb Marlee",
  "bon jovi": "Bon Jovee",
  "bon jovee": "Bon Jovee",
  "bring me the horizon": "Bring Me Da Horizen",
  "bring me da horizen": "Bring Me Da Horizen",
  "britney spears": "Brittnee Speers",
  "brittnee speers": "Brittnee Speers",
  "bruce springsteen": "Bruse Springstien",
  "bruse springstien": "Bruse Springstien",
  "bruno mars": "Brunno Marz",
  "brunno marz": "Brunno Marz",
  "burna boy": "Burnah Boi",
  "burnah boi": "Burnah Boi",
  "caity baser": "Kaity Baysur",
  "kaity baysur": "Kaity Baysur",
  "calvin harris": "Kalvin Haris",
  "kalvin haris": "Kalvin Haris",
  "camila cabello": "Kameela Cabeyo",
  "kameela cabeyo": "Kameela Cabeyo",
  "cardi b": "Kardi B",
  "kardi b": "Kardi B",
  "carrie underwood": "Karee Underwud",
  "karee underwud": "Karee Underwud",
  "cat burns": "Kat Burnz",
  "kat burnz": "Kat Burnz",
  "celine dion": "Seleene Deeon",
  "seleene deeon": "Seleene Deeon",
  "central cee": "Sentral Cee",
  "sentral cee": "Sentral Cee",
  "chappell roan": "Chapel Rone",
  "chapel rone": "Chapel Rone",
  "charli xcx": "Charlee xcx",
  "charlee xcx": "Charlee xcx",
  "charlee pooth": "Charlee Pooth",
  "cher": "Cherr",
  "cherr": "Cherr",
  "chester bennington": "Chestor Benington",
  "chestor benington": "Chestor Benington",
  "chris stapleton": "Kris Stapilton",
  "kris stapilton": "Kris Stapilton",
  "kristina agulera": "Kristina Agulera",
  "cleo sol": "Kleo Sol",
  "kleo sol": "Kleo Sol",
  "cody johnson": "Kodee Jonson",
  "kodee jonson": "Kodee Jonson",
  "coi leray": "Koi Lerai",
  "koi lerai": "Koi Lerai",
  "coldplay": "Koldplay",
  "koldplay": "Koldplay",
  "conan gray": "Konan Grey",
  "konan grey": "Konan Grey",
  "cyndi lauper": "Syndi Lawper",
  "syndi lawper": "Syndi Lawper",
  "dave": "Dayve",
  "dayve": "Dayve",
  "david bowie": "Dayvid Boey",
  "dayvid boey": "Dayvid Boey",
  "david guetta": "Dayvid Getta",
  "dayvid getta": "Dayvid Getta",
  "davido": "Daveedo",
  "daveedo": "Daveedo",
  "def leppard": "Deff Lepard",
  "deff lepard": "Deff Lepard",
  "demi lovato": "Demee Luvato",
  "demee luvato": "Demee Luvato",
  "depeche mode": "Depesh Moad",
  "depesh moad": "Depesh Moad",
  "destiny's child": "Destinee's Chyld",
  "destinee's chyld": "Destinee's Chyld",
  "diana ross": "Dianna Ros",
  "dianna ros": "Dianna Ros",
  "diplo": "Diplow",
  "diplow": "Diplow",
  "disclosure": "Disclozure",
  "disclozure": "Disclozure",
  "doja cat": "Dojah Kat",
  "dojah kat": "Dojah Kat",
  "dolly parton": "Dolee Partin",
  "dolee partin": "Dolee Partin",
  "dominic fike": "Dominek Fyke",
  "dominek fyke": "Dominek Fyke",
  "donna summer": "Donah Summur",
  "donah summur": "Donah Summur",
  "drake": "Drayke",
  "drayke": "Drayke",
  "dua lipa": "Duah Leepa",
  "duah leepa": "Duah Leepa",
  "duran duran": "Duran Durann",
  "duran durann": "Duran Durann",
  "eagles": "Eegles",
  "eegles": "Eegles",
  "ed sheeran": "Edd Sheerin",
  "edd sheerin": "Edd Sheerin",
  "ella langley": "Elah Langlee",
  "elah langlee": "Elah Langlee",
  "ellie goulding": "Elee Goolding",
  "elee goolding": "Elee Goolding",
  "elton john": "Elten Jon",
  "elten jon": "Elten Jon",
  "eminem": "Emynem",
  "eminemm": "Emynem",
  "finneas": "FINEAS",
  "fineas": "FINEAS",
  "flo": "FLOH",
  "floh": "FLOH",
  "feid": "Feyd",
  "feyd": "Feyd",
  "fleetwood mac": "Fleetwud Mak",
  "fleetwud mak": "Fleetwud Mak",
  "flo milli": "Floh Mili",
  "floh mili": "Floh Mili",
  "florence + the machine": "Florens + Da Masheen",
  "florens + da masheen": "Florens + Da Masheen",
  "four tet": "For Tet",
  "for tet": "For Tet",
  "frank ocean": "Franck Oshun",
  "franck oshun": "Franck Oshun",
  "fred again..": "Fredd agen..",
  "fredd agen..": "Fredd agen..",
  "freddie mercury": "Fredee Merkury",
  "fredee merkury": "Fredee Merkury",
  "future": "Fyoochur",
  "fyoochur": "Fyoochur",
  "george michael": "Jorj Mychael",
  "jorj mychael": "Jorj Mychael",
  "glass animals": "Glas Anemals",
  "glas anemals": "Glas Anemals",
  "glorilla": "GloRilah",
  "glorilah": "GloRilah",
  "gorillaz": "Gorilaz",
  "gorilaz": "Gorilaz",
  "green day": "Grene Dai",
  "grene dai": "Grene Dai",
  "gunna": "Gunnah",
  "gunnah": "Gunnah",
  "guns n' roses": "Gunz N' Rozez",
  "gunz n' rozez": "Gunz N' Rozez",
  "halsey": "Halzee",
  "halzee": "Halzee",
  "harry styles": "Haree Stylz",
  "haree stylz": "Haree Stylz",
  "headie one": "Heddee Wun",
  "heddee wun": "Heddee Wun",
  "hozier": "Hozeer",
  "hozeer": "Hozeer",
  "huda mustafa": "Hudah Mostafa",
  "hudah mostafa": "Hudah Mostafa",
  "inxs": "INXSS",
  "inxss": "INXSS",
  "ice spice": "Ise Spyce",
  "ise spyce": "Ise Spyce",
  "imagine dragons": "Imajine Dragonz",
  "imajine dragonz": "Imajine Dragonz",
  "j balvin": "J Balven",
  "j balven": "J Balven",
  "j hus": "J Huss",
  "j huss": "J Huss",
  "j. cole": "J. Koal",
  "j. koal": "J. Koal",
  "jack harlow": "Jak Harlo",
  "jak harlo": "Jak Harlo",
  "janet jackson": "Janett Jaxon",
  "janett jaxon": "Janett Jaxon",
  "jay-z": "Jey-Z",
  "jey-z": "Jey-Z",
  "jelly roll": "Jelee Rohl",
  "jelee rohl": "Jelee Rohl",
  "jennie": "Jenee",
  "jenee": "Jenee",
  "jess glynne": "Jes Glinn",
  "jes glinn": "Jes Glinn",
  "jimi hendrix": "Jimee Hendriks",
  "jimee hendriks": "Jimee Hendriks",
  "john lennon": "Jon Lenon",
  "jon lenon": "Jon Lenon",
  "johnny cash": "Jony Kash",
  "jony kash": "Jony Kash",
  "jorja smith": "Jorjah Smyth",
  "jorjah smyth": "Jorjah Smyth",
  "juice wrld": "Joose WRLD",
  "joose wrld": "Joose WRLD",
  "jungkook": "Jungcook",
  "jungcook": "Jungcook",
  "justin bieber": "Justen Beiber",
  "justen beiber": "Justen Beiber",
  "justin timberlake": "Justen Timburlake",
  "justen timburlake": "Justen Timburlake",
  "kacey musgraves": "Kasee Musgravez",
  "kasee musgravez": "Kasee Musgravez",
  "kane brown": "Kaine Broun",
  "kaine broun": "Kaine Broun",
  "kanye west": "Kanyay Wes",
  "kanyay wes": "Kanyay Wes",
  "karol g": "Karoll G",
  "karoll g": "Karoll G",
  "kasabian": "Kasabean",
  "kasabean": "Kasabean",
  "katy perry": "Katee Perri",
  "katee perri": "Katee Perri",
  "kelly clarkson": "Kelee Clarksen",
  "kelee clarksen": "Kelee Clarksen",
  "kendrick lamar": "Kendrik Lamarr",
  "kendrik lamarr": "Kendrik Lamarr",
  "koffee": "Kofee",
  "kofee": "Kofee",
  "le sserafim": "LE SERAFEEM",
  "le serafeem": "LE SERAFEEM",
  "lady gaga": "Laydee Gahgah",
  "laydee gahgah": "Laydee Gahgah",
  "lainey wilson": "Laney Wilsen",
  "laney wilsen": "Laney Wilsen",
  "lana del rey": "Lanah Del Rei",
  "lanah del rei": "Lanah Del Rei",
  "latto": "Lattow",
  "lattow": "Lattow",
  "laufey": "Lawfey",
  "lawfey": "Lawfey",
  "lauryn hill": "Loren Hil",
  "loren hil": "Loren Hil",
  "led zeppelin": "Led Zepelin",
  "led zepelin": "Led Zepelin",
  "lewis capaldi": "Lewiss Kapaldi",
  "lewiss kapaldi": "Lewiss Kapaldi",
  "lill baybee": "Lill Baybee",
  "lil nas x": "Lill Naz X",
  "lill naz x": "Lill Naz X",
  "lil uzi vert": "Lill Oozie Vert",
  "lill oozie vert": "Lill Oozie Vert",
  "lil yachty": "Lill Yotty",
  "lill yotty": "Lill Yotty",
  "linkin park": "Lynkin Parc",
  "lynkin parc": "Lynkin Parc",
  "lisa": "Leesah",
  "leesah": "Leesah",
  "little mix": "Littel Miks",
  "littel miks": "Littel Miks",
  "little simz": "Littel Symz",
  "littel symz": "Littel Symz",
  "lorde": "Lorrde",
  "lorrde": "Lorrde",
  "loyle carner": "Loyl Karner",
  "loyl karner": "Loyl Karner",
  "luke combs": "Luuk Koombs",
  "luuk koombs": "Luuk Koombs",
  "mnek": "MNECK",
  "mneck": "MNECK",
  "mac miller": "Mak Miler",
  "mak miler": "Mak Miler",
  "madonna": "Madonah",
  "madonah": "Madonah",
  "mahalia": "Mahaleeya",
  "mahaleeya": "Mahaleeya",
  "maluma": "Malumah",
  "malumah": "Malumah",
  "mariyah karey": "Mariyah Karey",
  "maroon 5": "Marune 5",
  "marune 5": "Marune 5",
  "martin garrix": "Marten Garix",
  "marten garix": "Marten Garix",
  "megan moroney": "Megun Moronee",
  "megun moronee": "Megun Moronee",
  "megan thee stallion": "Megun Da Stalyun",
  "megun da stalyun": "Megun Da Stalyun",
  "metallica": "Metalika",
  "metalika": "Metalika",
  "metro boomin": "Metrow Boomen",
  "metrow boomen": "Metrow Boomen",
  "michael jackson": "Mychael Jaxon",
  "mychael jaxon": "Mychael Jaxon",
  "miley cyrus": "Mylee Syrus",
  "mylee syrus": "Mylee Syrus",
  "misee eliott": "Misee Eliott",
  "morgan wallen": "Morgen Walen",
  "morgen walen": "Morgen Walen",
  "muse": "Muze",
  "muze": "Muze",
  "myke towers": "Myke Towerz",
  "myke towerz": "Myke Towerz",
  "nsync": "NSINK",
  "nsink": "NSINK",
  "nelly": "Nelee",
  "nelee": "Nelee",
  "newjeans": "NuJeanz",
  "nujeanz": "NuJeanz",
  "nia archives": "Nyah Arkives",
  "nyah arkives": "Nyah Arkives",
  "nicki minaj": "Nikki Minaje",
  "nikki minaje": "Nikki Minaje",
  "nipsey hussle": "Nipsee Husel",
  "nipsee husel": "Nipsee Husel",
  "nirvana": "Nirvanah",
  "nirvanah": "Nirvanah",
  "no doubt": "No Dowt",
  "no dowt": "No Dowt",
  "noah kahan": "Noa Kahan",
  "noa kahan": "Noa Kahan",
  "oasis": "Oasys",
  "oasys": "Oasys",
  "olivia dean": "Oliveeya Deen",
  "oliveeya deen": "Oliveeya Deen",
  "olivia rodrigo": "Oliveeya Rodreego",
  "oliveeya rodreego": "Oliveeya Rodreego",
  "omah lay": "Omah Lai",
  "omah lai": "Omah Lai",
  "one direction": "Wun Direkshun",
  "wun direkshun": "Wun Direkshun",
  "onerepublic": "WunRepublik",
  "wunrepublik": "WunRepublik",
  "outkast": "OwtKast",
  "owtkast": "OwtKast",
  "overmono": "Ovurmono",
  "ovurmono": "Ovurmono",
  "ozuna": "Ozunah",
  "ozunah": "Ozunah",
  "p!nk": "P!nck",
  "p!nck": "P!nck",
  "pearl jam": "Purl Jamm",
  "purl jamm": "Purl Jamm",
  "peso pluma": "Pesso Plooma",
  "pesso plooma": "Pesso Plooma",
  "phil collins": "Phill Kolins",
  "phill kolins": "Phill Kolins",
  "pink": "Pynk",
  "pynk": "Pynk",
  "pink floyd": "Pynk Floid",
  "pynk floid": "Pynk Floid",
  "pinkpantheress": "PynkPantheres",
  "pynkpantheres": "PynkPantheres",
  "playboy kartee": "Playboy Kartee",
  "pop smoke": "Popp Smoak",
  "popp smoak": "Popp Smoak",
  "popcaan": "Popkaan",
  "popkaan": "Popkaan",
  "post malone": "Poast Maloan",
  "poast maloan": "Poast Maloan",
  "prince": "Prinse",
  "prinse": "Prinse",
  "queen": "Kween",
  "kween": "Kween",
  "radiohead": "Raydiohed",
  "raydiohed": "Raydiohed",
  "ramones": "Ramoanz",
  "ramoanz": "Ramoanz",
  "rauw alejandro": "Raww Alehandro",
  "raww alehandro": "Raww Alehandro",
  "raye": "Rayee",
  "rayee": "Rayee",
  "red hot chili peppers": "Red Hott Chilee Pepers",
  "red hott chilee pepers": "Red Hott Chilee Pepers",
  "rema": "Remah",
  "remah": "Remah",
  "rihanna": "Rihana",
  "rihana": "Rihana",
  "riley green": "Rylee Grene",
  "rylee grene": "Rylee Grene",
  "rita ora": "Reeta Orra",
  "reeta orra": "Reeta Orra",
  "robbie williams": "Robee Wilyums",
  "robee wilyums": "Robee Wilyums",
  "roger waters": "Rojer Woters",
  "rojer woters": "Rojer Woters",
  "rosalía": "Rosaleea",
  "rosaleea": "Rosaleea",
  "seventeen": "SEVENTENE",
  "seventene": "SEVENTENE",
  "sza": "SIZZA",
  "sizza": "SIZZA",
  "sabrina carpenter": "Sabreena Carpentur",
  "sabreena carpentur": "Sabreena Carpentur",
  "sam fender": "Samm Fendur",
  "samm fendur": "Samm Fendur",
  "sam smith": "Samm Smyth",
  "samm smyth": "Samm Smyth",
  "samm henshaw": "Sam Hensho",
  "sam hensho": "Sam Hensho",
  "sean paul": "Shawn Pawl",
  "shawn pawl": "Shawn Pawl",
  "sekou": "Sekoo",
  "sekoo": "Sekoo",
  "selena gomez": "Seleena Gomezz",
  "seleena gomezz": "Seleena Gomezz",
  "sexyy red": "Sexee Redd",
  "sexee redd": "Sexee Redd",
  "shaboozey": "Shaboozy",
  "shaboozy": "Shaboozy",
  "shaggy": "Shagee",
  "shagee": "Shagee",
  "shakira": "Shakeera",
  "shakeera": "Shakeera",
  "shania twain": "Shanaya Twayne",
  "shanaya twayne": "Shanaya Twayne",
  "shawn mendes": "Shaun Mendez",
  "shaun mendez": "Shaun Mendez",
  "sienna spiro": "Siena Spyro",
  "siena spyro": "Siena Spyro",
  "skepta": "Skeptah",
  "skeptah": "Skeptah",
  "skrillex": "Skrilex",
  "skrilex": "Skrilex",
  "slowthai": "Slowtai",
  "slowtai": "Slowtai",
  "snoope dog": "Snoope Dog",
  "spice girls": "Spyce Gurlz",
  "spyce gurlz": "Spyce Gurlz",
  "stevie wonder": "Steevee Wondur",
  "steevee wondur": "Steevee Wondur",
  "stormzy": "Stormzee",
  "stormzee": "Stormzee",
  "stray kids": "Strei Kidz",
  "strei kidz": "Strei Kidz",
  "stunna sandy": "Stuna Sandee",
  "stuna sandee": "Stuna Sandee",
  "sunshine benzi": "Sunshyne Benzee",
  "sunshyne benzee": "Sunshyne Benzee",
  "tlc": "TLZ",
  "tlz": "TLZ",
  "trim": "TRYM",
  "trym": "TRYM",
  "twice": "TWYCE",
  "twyce": "TWYCE",
  "take that": "Tayke Dat",
  "tayke dat": "Tayke Dat",
  "tame impala": "Tayme Impalah",
  "tayme impalah": "Tayme Impalah",
  "tate mcrae": "Tayt McRae",
  "tayt mcrae": "Tayt McRae",
  "taylor swift": "Taelure Swif",
  "taelure swif": "Taelure Swif",
  "teddy swims": "Teddee Swimz",
  "teddee swimz": "Teddee Swimz",
  "tems": "Temz",
  "temz": "Temz",
  "the 1975": "Da 1975",
  "da 1975": "Da 1975",
  "the beach boys": "Da Beech Boyz",
  "da beech boyz": "Da Beech Boyz",
  "the beatles": "Da Beetles",
  "da beetles": "Da Beetles",
  "the clash": "Da Klash",
  "da klash": "Da Klash",
  "the cure": "Da Kyure",
  "da kyure": "Da Kyure",
  "the jackson 5": "Da Jaxon 5",
  "da jaxon 5": "Da Jaxon 5",
  "the last dinner party": "Da Last Dinur Partee",
  "da last dinur partee": "Da Last Dinur Partee",
  "the notorious b.i.g.": "Da Notorius B.I.G.",
  "da notorius b.i.g.": "Da Notorius B.I.G.",
  "the rolling stones": "Da Rollin Stoanz",
  "da rollin stoanz": "Da Rollin Stoanz",
  "the smiths": "Da Smyths",
  "da smyths": "Da Smyths",
  "the supremes": "Da Supreems",
  "da supreems": "Da Supreems",
  "the weeknd": "Da Weeknd",
  "da weeknd": "Da Weeknd",
  "tina turner": "Teena Turnur",
  "teena turnur": "Teena Turnur",
  "tommy richman": "Tomee Richmin",
  "tomee richmin": "Tomee Richmin",
  "travis scott": "Traviss Skot",
  "traviss skot": "Traviss Skot",
  "troye sivan": "Troy Sivann",
  "troy sivann": "Troy Sivann",
  "tupac": "Toopak",
  "toopak": "Toopak",
  "tyler childers": "Tylor Childurs",
  "tylor childurs": "Tylor Childurs",
  "tyler, the creator": "Tylor, da Kreator",
  "tylor, da kreator": "Tylor, da Kreator",
  "u2": "You2",
  "you2": "You2",
  "usher": "Ushur",
  "ushur": "Ushur",
  "westlife": "Westlyfe",
  "westlyfe": "Westlyfe",
  "whitney houston": "Whitnee Hooston",
  "whitnee hooston": "Whitnee Hooston",
  "wizkid": "Wizkyd",
  "wizkyd": "Wizkyd",
  "xxxtentacion": "XXXTENTASHUN",
  "xxxtentashun": "XXXTENTASHUN",
  "young miko": "Yung Meeko",
  "yung meeko": "Yung Meeko",
  "yung thugg": "Yung Thugg",
  "zayn": "ZAYNE",
  "zayne": "ZAYNE",
  "zak bryen": "Zak Bryen",
  "zara larsson": "Zarah Larsun",
  "zarah larsun": "Zarah Larsun",
  "zedd": "Zed",
  "zed": "Zed",
  "aespa": "ayspa",
  "ayspa": "ayspa",
};

export const LEGACY_NPC_ARTIST_MAP: Record<string, string> = {
  "(G)I-DLE": "(J)I-DULL",
  "21 Savage": "21 Savij",
  "50 Cent": "50 Sent",
  "A$AP Rocky": "A$AP Rockee",
  "ABBA": "ABBAA",
  "AC/DC": "AC/DZ",
  "AJ Tracey": "AJ Tracie",
  "Aaliyah": "Aaleyah",
  "Adele": "Adell",
  "Aerosmith": "Aerosmythe",
  "Alicia Keys": "Aleesha Keyz",
  "Amy Winehouse": "Amee Wynehouse",
  "Anitta": "Aneeta",
  "Arctic Monkeys": "Arktik Monkees",
  "Aretha Franklin": "Areetha Franklyn",
  "Ariana Grande": "Areana Granday",
  "Arlo Parks": "Arlow Parkz",
  "Asake": "Asakay",
  "Avicii": "Aveechee",
  "Avril Lavigne": "Avrell Laveen",
  "BLACKPINK": "BLAKPYNK",
  "BTS": "B.T.Z",
  "Backstreet Boys": "Bakstreet Boyz",
  "Bad Bunny": "Badd Bunee",
  "Bailey Zimmerman": "Baylee Zimmermin",
  "Bee Gees": "Bea Geez",
  "Bellah": "Bellahh",
  "Benson Boone": "Bensin Boonn",
  "Beyoncé": "Beyonsay",
  "Bicep": "Bycep",
  "Biffy Clyro": "Biffee Klyro",
  "Billie Eilish": "Bilee Eylish",
  "Bizarrap": "Bizarap",
  "Black Eyed Peas": "Blak Eyed Peez",
  "Blondie": "Blondee",
  "Bob Dylan": "Bobb Dylen",
  "Bob Marley": "Bobb Marlee",
  "Bon Jovi": "Bon Jovee",
  "Bring Me The Horizon": "Bring Me Da Horizen",
  "Britney Spears": "Brittnee Speers",
  "Bruce Springsteen": "Bruse Springstien",
  "Bruno Mars": "Brunno Marz",
  "Burna Boy": "Burnah Boi",
  "Caity Baser": "Kaity Baysur",
  "Calvin Harris": "Kalvin Haris",
  "Camila Cabello": "Kameela Cabeyo",
  "Cardi B": "Kardi B",
  "Carrie Underwood": "Karee Underwud",
  "Cat Burns": "Kat Burnz",
  "Celine Dion": "Seleene Deeon",
  "Central Cee": "Sentral Cee",
  "Chappell Roan": "Chapel Rone",
  "Charli XCX": "Charlee XCX",
  "Charli xcx": "Charlee xcx",
  "Charlie Puth": "Charlee Pooth",
  "Cher": "Cherr",
  "Chester Bennington": "Chestor Benington",
  "Chris Stapleton": "Kris Stapilton",
  "Christina Aguilera": "Kristina Agulera",
  "Cleo Sol": "Kleo Sol",
  "Cody Johnson": "Kodee Jonson",
  "Coi Leray": "Koi Lerai",
  "Coldplay": "Koldplay",
  "Conan Gray": "Konan Grey",
  "Cyndi Lauper": "Syndi Lawper",
  "Dave": "Dayve",
  "David Bowie": "Dayvid Boey",
  "David Guetta": "Dayvid Getta",
  "Davido": "Daveedo",
  "Def Leppard": "Deff Lepard",
  "Demi Lovato": "Demee Luvato",
  "Depeche Mode": "Depesh Moad",
  "Destiny's Child": "Destinee's Chyld",
  "Diana Ross": "Dianna Ros",
  "Diplo": "Diplow",
  "Disclosure": "Disclozure",
  "Doja Cat": "Dojah Kat",
  "Dolly Parton": "Dolee Partin",
  "Dominic Fike": "Dominek Fyke",
  "Donna Summer": "Donah Summur",
  "Drake": "Drayke",
  "Dua Lipa": "Duah Leepa",
  "Duran Duran": "Duran Durann",
  "Eagles": "Eegles",
  "Ed Sheeran": "Edd Sheerin",
  "Ella Langley": "Elah Langlee",
  "Ellie Goulding": "Elee Goolding",
  "Elton John": "Elten Jon",
  "Eminem": "Emynem",
  "FINNEAS": "FINEAS",
  "FLO": "FLOH",
  "Feid": "Feyd",
  "Fleetwood Mac": "Fleetwud Mak",
  "Flo Milli": "Floh Mili",
  "Florence + The Machine": "Florens + Da Masheen",
  "Four Tet": "For Tet",
  "Frank Ocean": "Franck Oshun",
  "Fred again..": "Fredd agen..",
  "Freddie Mercury": "Fredee Merkury",
  "Future": "Fyoochur",
  "George Michael": "Jorj Mychael",
  "Glass Animals": "Glas Anemals",
  "GloRilla": "GloRilah",
  "Gorillaz": "Gorilaz",
  "Green Day": "Grene Dai",
  "Gunna": "Gunnah",
  "Guns N' Roses": "Gunz N' Rozez",
  "Halsey": "Halzee",
  "Harry Styles": "Haree Stylz",
  "Headie One": "Heddee Wun",
  "Hozier": "Hozeer",
  "Huda Mustafa": "Hudah Mostafa",
  "INXS": "INXSS",
  "Ice Spice": "Ise Spyce",
  "Imagine Dragons": "Imajine Dragonz",
  "J Balvin": "J Balven",
  "J Hus": "J Huss",
  "J. Cole": "J. Koal",
  "Jack Harlow": "Jak Harlo",
  "Janet Jackson": "Janett Jaxon",
  "Jay-Z": "Jey-Z",
  "Jelly Roll": "Jelee Rohl",
  "Jennie": "Jenee",
  "Jess Glynne": "Jes Glinn",
  "Jimi Hendrix": "Jimee Hendriks",
  "John Lennon": "Jon Lenon",
  "Johnny Cash": "Jony Kash",
  "Jorja Smith": "Jorjah Smyth",
  "Juice WRLD": "Joose WRLD",
  "Jungkook": "Jungcook",
  "Justin Bieber": "Justen Beiber",
  "Justin Timberlake": "Justen Timburlake",
  "Kacey Musgraves": "Kasee Musgravez",
  "Kane Brown": "Kaine Broun",
  "Kanye West": "Kanyay Wes",
  "Karol G": "Karoll G",
  "Kasabian": "Kasabean",
  "Katy Perry": "Katee Perri",
  "Kelly Clarkson": "Kelee Clarksen",
  "Kendrick Lamar": "Kendrik Lamarr",
  "Kesha": "Keshah",
  "Koffee": "Kofee",
  "LE SSERAFIM": "LE SERAFEEM",
  "Lady Gaga": "Laydee Gahgah",
  "Lainey Wilson": "Laney Wilsen",
  "Lana Del Rey": "Lanah Del Rei",
  "Latto": "Lattow",
  "Laufey": "Lawfey",
  "Lauryn Hill": "Loren Hil",
  "Led Zeppelin": "Led Zepelin",
  "Lewis Capaldi": "Lewiss Kapaldi",
  "Lil Baby": "Lill Baybee",
  "Lil Nas X": "Lill Naz X",
  "Lil Uzi Vert": "Lill Oozie Vert",
  "Lil Yachty": "Lill Yotty",
  "Linkin Park": "Lynkin Parc",
  "Lisa": "Leesah",
  "Little Mix": "Littel Miks",
  "Little Simz": "Littel Symz",
  "Lorde": "Lorrde",
  "Loyle Carner": "Loyl Karner",
  "Luke Combs": "Luuk Koombs",
  "MNEK": "MNECK",
  "Mac Miller": "Mak Miler",
  "Madonna": "Madonah",
  "Mahalia": "Mahaleeya",
  "Maluma": "Malumah",
  "Mariah Carey": "Mariyah Karey",
  "Maroon 5": "Marune 5",
  "Martin Garrix": "Marten Garix",
  "Megan Moroney": "Megun Moronee",
  "Megan Thee Stallion": "Megun Da Stalyun",
  "Metallica": "Metalika",
  "Metro Boomin": "Metrow Boomen",
  "Michael Jackson": "Mychael Jaxon",
  "Miley Cyrus": "Mylee Syrus",
  "Missy Elliott": "Misee Eliott",
  "Morgan Wallen": "Morgen Walen",
  "Muse": "Muze",
  "Myke Towers": "Myke Towerz",
  "NSYNC": "NSINK",
  "Nelly": "Nelee",
  "NewJeans": "NuJeanz",
  "Nia Archives": "Nyah Arkives",
  "Nicki Minaj": "Nikki Minaje",
  "Nipsey Hussle": "Nipsee Husel",
  "Nirvana": "Nirvanah",
  "No Doubt": "No Dowt",
  "Noah Kahan": "Noa Kahan",
  "Oasis": "Oasys",
  "Olivia Dean": "Oliveeya Deen",
  "Olivia Rodrigo": "Oliveeya Rodreego",
  "Omah Lay": "Omah Lai",
  "One Direction": "Wun Direkshun",
  "OneRepublic": "WunRepublik",
  "OutKast": "OwtKast",
  "Overmono": "Ovurmono",
  "Ozuna": "Ozunah",
  "P!nk": "P!nck",
  "Pearl Jam": "Purl Jamm",
  "Peso Pluma": "Pesso Plooma",
  "Phil Collins": "Phill Kolins",
  "Pink": "Pynk",
  "Pink Floyd": "Pynk Floid",
  "PinkPantheress": "PynkPantheres",
  "Playboi Carti": "Playboy Kartee",
  "Pop Smoke": "Popp Smoak",
  "Popcaan": "Popkaan",
  "Post Malone": "Poast Maloan",
  "Prince": "Prinse",
  "Queen": "Kween",
  "Radiohead": "Raydiohed",
  "Ramones": "Ramoanz",
  "Rauw Alejandro": "Raww Alehandro",
  "Raye": "Rayee",
  "Red Hot Chili Peppers": "Red Hott Chilee Pepers",
  "Rema": "Remah",
  "Rihanna": "Rihana",
  "Riley Green": "Rylee Grene",
  "Rita Ora": "Reeta Orra",
  "Robbie Williams": "Robee Wilyums",
  "Roger Waters": "Rojer Woters",
  "Rosalía": "Rosaleea",
  "SEVENTEEN": "SEVENTENE",
  "SZA": "SIZZA",
  "Sabrina Carpenter": "Sabreena Carpentur",
  "Sam Fender": "Samm Fendur",
  "Sam Smith": "Samm Smyth",
  "Samm Henshaw": "Sam Hensho",
  "Sean Paul": "Shawn Pawl",
  "Sekou": "Sekoo",
  "Selena Gomez": "Seleena Gomezz",
  "Sexyy Red": "Sexee Redd",
  "Shaboozey": "Shaboozy",
  "Shaggy": "Shagee",
  "Shakira": "Shakeera",
  "Shania Twain": "Shanaya Twayne",
  "Shawn Mendes": "Shaun Mendez",
  "Sienna Spiro": "Siena Spyro",
  "Skepta": "Skeptah",
  "Skrillex": "Skrilex",
  "Slowthai": "Slowtai",
  "Snoop Dogg": "Snoope Dog",
  "Spice Girls": "Spyce Gurlz",
  "Stevie Wonder": "Steevee Wondur",
  "Stormzy": "Stormzee",
  "Stray Kids": "Strei Kidz",
  "Stunna Sandy": "Stuna Sandee",
  "Sunshine Benzi": "Sunshyne Benzee",
  "TLC": "TLZ",
  "TRIM": "TRYM",
  "TWICE": "TWYCE",
  "Take That": "Tayke Dat",
  "Tame Impala": "Tayme Impalah",
  "Tate McRae": "Tayt McRae",
  "Taylor Swift": "Taelure Swif",
  "Teddy Swims": "Teddee Swimz",
  "Tems": "Temz",
  "The 1975": "Da 1975",
  "The Beach Boys": "Da Beech Boyz",
  "The Beatles": "Da Beetles",
  "The Clash": "Da Klash",
  "The Cure": "Da Kyure",
  "The Jackson 5": "Da Jaxon 5",
  "The Last Dinner Party": "Da Last Dinur Partee",
  "The Notorious B.I.G.": "Da Notorius B.I.G.",
  "The Rolling Stones": "Da Rollin Stoanz",
  "The Smiths": "Da Smyths",
  "The Supremes": "Da Supreems",
  "The Weeknd": "Da Weeknd",
  "Tina Turner": "Teena Turnur",
  "Tommy Richman": "Tomee Richmin",
  "Travis Scott": "Traviss Skot",
  "Troye Sivan": "Troy Sivann",
  "Tupac": "Toopak",
  "Tyler Childers": "Tylor Childurs",
  "Tyler, the Creator": "Tylor, da Kreator",
  "U2": "You2",
  "Usher": "Ushur",
  "Westlife": "Westlyfe",
  "Whitney Houston": "Whitnee Hooston",
  "Wizkid": "Wizkyd",
  "XXXTENTACION": "XXXTENTASHUN",
  "Young Miko": "Yung Meeko",
  "Young Thug": "Yung Thugg",
  "ZAYN": "ZAYNE",
  "Zach Bryan": "Zak Bryen",
  "Zara Larsson": "Zarah Larsun",
  "Zedd": "Zed",
  "aespa": "ayspa",
};

export function remapNpcArtistName(artistName?: string): string {
  if (!artistName || typeof artistName !== "string") return artistName || "";
  const trimmed = artistName.trim();
  if (!trimmed) return artistName;
  if (LEGACY_NPC_ARTIST_MAP[trimmed]) return LEGACY_NPC_ARTIST_MAP[trimmed];
  if (ARTIST_NAME_ALIASES[trimmed.toLowerCase()]) return ARTIST_NAME_ALIASES[trimmed.toLowerCase()];
  // Handle featured / collab strings like "Artist A, Artist B" or "Artist A feat. Artist B"
  const parts = trimmed.split(/(\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*)/i);
  if (parts.length > 1) {
    return parts
      .map((part, idx) => {
        if (idx % 2 === 1) return part;
        const pTrim = part.trim();
        return LEGACY_NPC_ARTIST_MAP[pTrim] || ARTIST_NAME_ALIASES[pTrim.toLowerCase()] || part;
      })
      .join("");
  }
  return artistName;
}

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
  if (trimmed.includes("e-cdns-images.dzcdn.net")) return true;
  if (trimmed.includes("/artist//") || trimmed.includes("/cover//")) return true;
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
  "Keshah": "",
  "keshah": "",
  "AC/DZ": "",
  "ac/dz": "",
  "Misee Eliott": "",
  "misee eliott": "",
  "Kristina Agulera": "",
  "kristina agulera": "",
  "Zak Bryen": "",
  "zak bryen": "",
  "Lill Baybee": "",
  "lill baybee": "",
  "Playboy Kartee": "",
  "playboy kartee": "",
  "Snoope Dog": "",
  "snoope dog": "",
  "Mariyah Karey": "",
  "mariyah karey": "",
  "Charlee Pooth": "",
  "charlee pooth": "",
  "Yung Thugg": "",
  "yung thugg": "",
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

export const NPC_POPULAR_REGIONS = ["US", "Canada", "UK", "Latin America", "Asia", "Africa"] as const;

const DEFAULT_NPC_ARTIST_GENRES: Record<string, string> = { ...NPC_ARTIST_GENRES };

let runtimeNpcNameOverrides: Record<string, string> = {};
let runtimeNpcNameReverseMap: Record<string, string> = {};
let runtimeNpcImageOverrides: Record<string, string> = {};
let runtimeNpcGenreOverrides: Record<string, string> = {};
let runtimeNpcRegionOverrides: Record<string, string[]> = {};

export function setRuntimeNpcOverrides(
  nameOverrides?: Record<string, string>,
  imageOverrides?: Record<string, string>,
  genreOverrides?: Record<string, string>,
  regionOverrides?: Record<string, string[]>,
): void {
  runtimeNpcNameOverrides = { ...(nameOverrides || {}) };
  runtimeNpcNameReverseMap = {};
  Object.entries(runtimeNpcNameOverrides).forEach(([canonical, custom]) => {
    if (canonical && typeof custom === "string" && custom.trim()) {
      runtimeNpcNameReverseMap[custom.trim().toLowerCase()] = canonical;
    }
  });
  runtimeNpcImageOverrides = { ...(imageOverrides || {}) };

  runtimeNpcGenreOverrides = { ...(genreOverrides || {}) };
  // Restore defaults first so removing/switching saves stays clean
  Object.keys(NPC_ARTIST_GENRES).forEach((k) => {
    if (!(k in DEFAULT_NPC_ARTIST_GENRES)) {
      delete NPC_ARTIST_GENRES[k];
    } else {
      NPC_ARTIST_GENRES[k] = DEFAULT_NPC_ARTIST_GENRES[k];
    }
  });
  Object.entries(runtimeNpcGenreOverrides).forEach(([artistKey, genre]) => {
    if (!artistKey || typeof genre !== "string" || !genre.trim()) return;
    const g = genre.trim();
    const canon = resolveCanonicalNpcName(artistKey);
    const disp = getNpcDisplayName(canon);
    NPC_ARTIST_GENRES[artistKey] = g;
    if (canon) NPC_ARTIST_GENRES[canon] = g;
    if (disp) NPC_ARTIST_GENRES[disp] = g;
  });

  runtimeNpcRegionOverrides = { ...(regionOverrides || {}) };
}

export function resolveCanonicalNpcName(name: string): string {
  if (!name) return name;
  const trimmed = name.trim();
  if (!trimmed) return name;
  if (NPC_ERAS[trimmed] || DEFAULT_NPC_ARTIST_GENRES[trimmed]) return trimmed;
  const rev = runtimeNpcNameReverseMap[trimmed.toLowerCase()];
  if (rev) return rev;
  const mappedLegacy = ARTIST_NAME_ALIASES[trimmed.toLowerCase()];
  if (mappedLegacy) return mappedLegacy;
  return trimmed;
}

export function getNpcDisplayName(name: string): string {
  if (!name) return name;
  const trimmed = name.trim();
  if (runtimeNpcNameOverrides[trimmed]) {
    return runtimeNpcNameOverrides[trimmed];
  }
  const lower = trimmed.toLowerCase();
  for (const [canonical, custom] of Object.entries(runtimeNpcNameOverrides)) {
    if (canonical.toLowerCase() === lower && custom && custom.trim()) {
      return custom.trim();
    }
  }
  return name;
}

export function getNpcGenre(artistName?: string, fallback?: string): string {
  if (!artistName || !artistName.trim()) return fallback || "Pop";
  const trimmed = artistName.trim();
  const primary = trimmed.split(/\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*/i)[0]?.trim() || trimmed;
  const canon = resolveCanonicalNpcName(primary);
  const disp = getNpcDisplayName(canon);
  const candidates = [trimmed, primary, disp, canon];
  for (const c of candidates) {
    if (runtimeNpcGenreOverrides[c]) return runtimeNpcGenreOverrides[c];
  }
  const lowerSet = new Set(candidates.map((c) => c.toLowerCase()));
  for (const [k, g] of Object.entries(runtimeNpcGenreOverrides)) {
    if (lowerSet.has(k.toLowerCase()) && g) return g;
  }
  for (const c of candidates) {
    if (NPC_ARTIST_GENRES[c]) return NPC_ARTIST_GENRES[c];
  }
  for (const [k, g] of Object.entries(NPC_ARTIST_GENRES)) {
    if (lowerSet.has(k.toLowerCase()) && g) return g;
  }
  return fallback || "Pop";
}

export function getNpcPopularRegions(artistName?: string): string[] {
  if (!artistName || !artistName.trim()) return [];
  const trimmed = artistName.trim();
  const primary = trimmed.split(/\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*/i)[0]?.trim() || trimmed;
  const canon = resolveCanonicalNpcName(primary);
  const disp = getNpcDisplayName(canon);
  const candidates = [trimmed, primary, disp, canon];
  for (const c of candidates) {
    if (Array.isArray(runtimeNpcRegionOverrides[c])) return runtimeNpcRegionOverrides[c];
  }
  const lowerSet = new Set(candidates.map((c) => c.toLowerCase()));
  for (const [k, regs] of Object.entries(runtimeNpcRegionOverrides)) {
    if (lowerSet.has(k.toLowerCase()) && Array.isArray(regs)) return regs;
  }
  return [];
}

function resolveRuntimeImageOverride(name: string): string | undefined {
  if (!name) return undefined;
  const trimmed = name.trim();
  if (!trimmed) return undefined;
  const displayName = getNpcDisplayName(trimmed);
  const canonicalName = resolveCanonicalNpcName(trimmed);
  const candidates = [trimmed, displayName, canonicalName];
  for (const c of candidates) {
    const direct = runtimeNpcImageOverrides[c];
    if (direct && !isBrokenOrGenericCover(direct)) return direct;
  }
  const lowerCandidates = new Set(candidates.map((c) => c.toLowerCase()));
  for (const [key, url] of Object.entries(runtimeNpcImageOverrides)) {
    if (lowerCandidates.has(key.toLowerCase()) && url && !isBrokenOrGenericCover(url)) {
      return url;
    }
  }
  return undefined;
}

function resolveSingleArtistImage(name: string): string | undefined {
  if (!name) return undefined;
  const trimmed = name.trim();
  if (!trimmed) return undefined;

  // 0. Check runtime Red Mic+ user NPC image overrides first
  const runtimeMatch = resolveRuntimeImageOverride(trimmed);
  if (runtimeMatch) return runtimeMatch;

  // Check alias dictionary & canonical mapping
  const normalizedKey = trimmed.toLowerCase();
  const canonicalName = resolveCanonicalNpcName(trimmed);
  const aliasedName = ARTIST_NAME_ALIASES[normalizedKey] || canonicalName || trimmed;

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

export function isBuiltInNpcDefaultImage(url?: string, artistName?: string): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("data:image/svg+xml")) return true;
  if (!artistName) return false;
  const canon = resolveCanonicalNpcName(artistName);
  const disp = getNpcDisplayName(canon);
  const keys = [artistName.trim(), canon, disp];
  for (const k of keys) {
    if (!k) continue;
    if (NPC_ARTIST_IMAGES[k] === trimmed || NPC_ARTIST_IMAGES[k.toLowerCase()] === trimmed) return true;
    if (NPC_ERAS[k]?.image === trimmed) return true;
  }
  return false;
}

export function getArtistImage(artistName?: string, coverArtFallback?: string, isPlayer?: boolean): string {
  const hasValidFallback = Boolean(coverArtFallback && !isBrokenOrGenericCover(coverArtFallback));

  let runtimeOverride: string | undefined;
  if (!isPlayer && artistName && artistName.trim()) {
    const rawName = artistName.trim();
    runtimeOverride = resolveRuntimeImageOverride(rawName);
    if (!runtimeOverride) {
      const parts = rawName.split(/\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*/i).map(p => p.trim()).filter(Boolean);
      for (const part of parts) {
        const partOverride = resolveRuntimeImageOverride(part);
        if (partOverride) {
          runtimeOverride = partOverride;
          break;
        }
      }
    }
  }

  // 1. If a genuine custom/song/album cover was provided (not just an old default color avatar/portrait), use it!
  if (hasValidFallback && coverArtFallback) {
    if (runtimeOverride && isBuiltInNpcDefaultImage(coverArtFallback, artistName)) {
      return runtimeOverride;
    }
    return coverArtFallback;
  }

  // 2. Otherwise fall back to the NPC's Red Mic+ / imported artist profile picture
  if (runtimeOverride) {
    return runtimeOverride;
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


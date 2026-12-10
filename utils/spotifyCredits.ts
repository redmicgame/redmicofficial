import { ChartEntry, GameDate, Song } from '../types';
import { LABELS, NPC_ARTIST_GENRES } from '../constants';

export interface SpotifySongDetails {
  title: string;
  artist: string;
  coverArt: string;
  rank: number;
  lastRank: number | null;
  peak: number;
  streak: number; // days in daily, weeks in weekly
  streams: number;
  producers: string[];
  songwriters: string[];
  source: string; // Record label
  releaseDate: string; // e.g. "Aug 23, 2024"
  firstEntryDate: string; // e.g. "Apr 12, 2024"
}

// Convert GameDate to formatted "MMM D, YYYY" (e.g. "Aug 23, 2024")
export const formatGameDateToChartDate = (
  d?: { week: number; year: number; day?: number },
  fallbackYear = 2024,
  fallbackWeek = 1
): string => {
  const year = d?.year ?? fallbackYear;
  const week = d?.week ?? fallbackWeek;
  const day = d?.day !== undefined ? (d.day - 1) : 0;
  
  const dayIndex = Math.max(1, (week - 1) * 7 + 1 + day);
  const dateObj = new Date(year, 0, dayIndex);
  
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

// Known real-world credits for iconic tracks
const KNOWN_TRACK_CREDITS: Record<string, {
  producers?: string[];
  songwriters?: string[];
  source?: string;
  releaseDate?: { week: number; year: number };
}> = {
  // Sabreena Carpentur
  "espresso": {
    producers: ["Juliyan Buneta"],
    songwriters: ["Aimee Alen", "Juliyan Buneta", "Stef Jonz", "Sabreena Carpentur"],
    source: "Iland Records",
    releaseDate: { week: 15, year: 2024 }
  },
  "please please please": {
    producers: ["Jak Antonof"],
    songwriters: ["Aimee Alen", "Jak Antonof", "Sabreena Carpentur"],
    source: "Iland Records",
    releaseDate: { week: 23, year: 2024 }
  },
  "taste": {
    producers: ["Juliyan Buneta", "Jon Rian", "Eyan Kirkpatrik"],
    songwriters: ["Sabreena Carpentur", "Aimee Alen", "Julie Mykels", "Jon Rian", "Eyan Kirkpatrik"],
    source: "Iland Records",
    releaseDate: { week: 34, year: 2024 }
  },
  "feather": {
    producers: ["Juliyan Buneta"],
    songwriters: ["Sabreena Carpentur", "Aimee Alen", "Juliyan Buneta"],
    source: "Iland Records",
    releaseDate: { week: 31, year: 2023 }
  },
  "nonsense": {
    producers: ["Juliyan Buneta"],
    songwriters: ["Sabreena Carpentur", "Stef Jonz", "Juliyan Buneta"],
    source: "Iland Records",
    releaseDate: { week: 46, year: 2022 }
  },

  // Bilee Eylish
  "birds of a feather": {
    producers: ["FINNEAZ"],
    songwriters: ["Bilee Eylish O'Konel", "Fineez O'Konel"],
    source: "Darkrume / Inturscope Records",
    releaseDate: { week: 20, year: 2024 }
  },
  "lunch": {
    producers: ["FINNEAZ"],
    songwriters: ["Bilee Eylish O'Konel", "Fineez O'Konel"],
    source: "Darkrume / Inturscope Records",
    releaseDate: { week: 20, year: 2024 }
  },
  "chihiro": {
    producers: ["FINNEAZ"],
    songwriters: ["Bilee Eylish O'Konel", "Fineez O'Konel"],
    source: "Darkrume / Inturscope Records",
    releaseDate: { week: 20, year: 2024 }
  },
  "what was i made for?": {
    producers: ["FINNEAZ", "Andru Wyat", "Marc Ronsun"],
    songwriters: ["Bilee Eylish O'Konel", "Fineez O'Konel"],
    source: "Darkrume / Inturscope Records",
    releaseDate: { week: 28, year: 2023 }
  },
  "bad guy": {
    producers: ["FINNEAZ"],
    songwriters: ["Bilee Eylish O'Konel", "Fineez O'Konel"],
    source: "Darkrume / Inturscope Records",
    releaseDate: { week: 13, year: 2019 }
  },

  // Chapel Rone
  "good luck, babe!": {
    producers: ["Dan Neegro"],
    songwriters: ["Kaylee Rose Amstuts", "Dan Neegro", "Justen Trantur"],
    source: "Amuzmint / Iland Records",
    releaseDate: { week: 14, year: 2024 }
  },
  "hot to go!": {
    producers: ["Dan Neegro"],
    songwriters: ["Kaylee Rose Amstuts", "Dan Neegro"],
    source: "Amuzmint / Iland Records",
    releaseDate: { week: 33, year: 2023 }
  },
  "pink pony club": {
    producers: ["Dan Neegro"],
    songwriters: ["Kaylee Rose Amstuts", "Dan Neegro"],
    source: "Amuzmint / Iland Records",
    releaseDate: { week: 14, year: 2020 }
  },
  "casual": {
    producers: ["Dan Neegro", "Rian Linvil"],
    songwriters: ["Kaylee Rose Amstuts", "Dan Neegro", "Morgun St. Jeen"],
    source: "Amuzmint / Iland Records",
    releaseDate: { week: 43, year: 2022 }
  },

  // Taelure Swif
  "fortnight": {
    producers: ["Jak Antonof", "Louie Bel", "Taelure Swif"],
    songwriters: ["Taelure Swif", "Jak Antonof", "Awstin Poast"],
    source: "Rep Records",
    releaseDate: { week: 16, year: 2024 }
  },
  "i can do it with a broken heart": {
    producers: ["Jak Antonof", "Taelure Swif"],
    songwriters: ["Taelure Swif", "Jak Antonof"],
    source: "Rep Records",
    releaseDate: { week: 16, year: 2024 }
  },
  "cruel summer": {
    producers: ["Jak Antonof", "Taelure Swif"],
    songwriters: ["Taelure Swif", "Jak Antonof", "St. Vinsent"],
    source: "Rep Records",
    releaseDate: { week: 34, year: 2019 }
  },
  "anti-hero": {
    producers: ["Jak Antonof", "Taelure Swif"],
    songwriters: ["Taelure Swif", "Jak Antonof"],
    source: "Rep Records",
    releaseDate: { week: 42, year: 2022 }
  },
  "blank space": {
    producers: ["Maks Marten", "Shelbak"],
    songwriters: ["Taelure Swif", "Maks Marten", "Shelbak"],
    source: "Bigt Mashine Records",
    releaseDate: { week: 44, year: 2014 }
  },

  // Poast Maloan & Morgen Walen
  "i had some help": {
    producers: ["Louie Bel", "Charlee Handsum", "Hoskinz"],
    songwriters: ["Awstin Poast", "Morgen Walen", "Louie Bel", "Rian Vojtesak", "Ashlee Gorlee", "Ernist Smythe", "Chandlur Paul Walturs", "Hoskinz"],
    source: "Merkury / Rep Records",
    releaseDate: { week: 19, year: 2024 }
  },

  // Kendrik Lamarr
  "not like us": {
    producers: ["Musturd", "Shaun Mombergur"],
    songwriters: ["Kendrik Lamarr", "Dijon McFarlan", "Shaun Mombergur"],
    source: "peeGeeLang / Inturscope Records",
    releaseDate: { week: 18, year: 2024 }
  },
  "euphoria": {
    producers: ["Kardo", "Kyuro", "Jony Juliano", "Soundwayv"],
    songwriters: ["Kendrik Lamarr", "Ronuld LaToor", "Mathew Samuels"],
    source: "peeGeeLang / Inturscope Records",
    releaseDate: { week: 18, year: 2024 }
  },

  // Charlee XCX
  "360": {
    producers: ["Sirkut", "A. G. Kuk"],
    songwriters: ["Sharlot Aychison", "Alexandur Guy Kuk", "Henree Waltur", "Blayk Slatken", "Omar Fedee"],
    source: "Atlantik Records",
    releaseDate: { week: 19, year: 2024 }
  },
  "apple": {
    producers: ["Jorj Danyel", "Lynus Wiklund"],
    songwriters: ["Sharlot Aychison", "Jorj Danyel", "Lynus Wiklund", "Noonee Bao"],
    source: "Atlantik Records",
    releaseDate: { week: 23, year: 2024 }
  },
  "guess": {
    producers: ["Da Dair"],
    songwriters: ["Sharlot Aychison", "Harisun Patrik Smythe", "Dilan Braydee"],
    source: "Atlantik Records",
    releaseDate: { week: 23, year: 2024 }
  },

  // Oliveeya Rodreego
  "vampire": {
    producers: ["Dan Neegro"],
    songwriters: ["Oliveeya Rodreego", "Dan Neegro"],
    source: "Gefen Records",
    releaseDate: { week: 26, year: 2023 }
  },
  "bad idea right?": {
    producers: ["Dan Neegro"],
    songwriters: ["Oliveeya Rodreego", "Dan Neegro"],
    source: "Gefen Records",
    releaseDate: { week: 32, year: 2023 }
  },
  "drivers license": {
    producers: ["Dan Neegro"],
    songwriters: ["Oliveeya Rodreego", "Dan Neegro"],
    source: "Gefen Records",
    releaseDate: { week: 1, year: 2021 }
  },
  "good 4 u": {
    producers: ["Dan Neegro", "Alexandur 23"],
    songwriters: ["Oliveeya Rodreego", "Dan Neegro", "Hailee Wiliams", "Jash Farro"],
    source: "Gefen Records",
    releaseDate: { week: 20, year: 2021 }
  },

  // Tomee Richmin
  "million dollar baby": {
    producers: ["Tomee Richmin", "Maks Vosburg", "Jona Roy"],
    songwriters: ["Tomee Richmin"],
    source: "ISO Supreemacy / Pulz Records",
    releaseDate: { week: 17, year: 2024 }
  },

  // Shaboozy
  "a bar song (tipsy)": {
    producers: ["Nevyn Sastree", "Shaun Kuk"],
    songwriters: ["Kolins Chibweze", "Shaun Kuk", "Jerel Jonz", "Jo Kent", "Nevyn Sastree", "Marc Wiliams"],
    source: "Amerikan Dogwud / EMPYRE",
    releaseDate: { week: 15, year: 2024 }
  },

  // Bensin Boonn
  "beautiful things": {
    producers: ["Evun Blair"],
    songwriters: ["Bensin Boonn", "Evun Blair", "Jak LaFrants"],
    source: "Nyte Street / Warnur Records",
    releaseDate: { week: 3, year: 2024 }
  },

  // Teddee Swimz
  "lose control": {
    producers: ["Juliyan Buneta"],
    songwriters: ["Jayten Dimsdail", "Juliyan Buneta", "Marko Rodrigez-Diaz", "Jon Sudduth", "Jashua Kolman"],
    source: "Warnur Records",
    releaseDate: { week: 25, year: 2023 }
  },

  // Tayt McRae
  "greedy": {
    producers: ["Rian Tedur", "Aimee Alen", "Grannt Boutin"],
    songwriters: ["Tayt McRae", "Rian Tedur", "Aimee Alen", "Jaspur Haris"],
    source: "Arcay Records",
    releaseDate: { week: 37, year: 2023 }
  },
  "exes": {
    producers: ["Rian Tedur", "Sprye"],
    songwriters: ["Tayt McRae", "Rian Tedur", "Tylur Sprye"],
    source: "Arcay Records",
    releaseDate: { week: 46, year: 2023 }
  },

  // Areana Granday
  "we can't be friends (wait for your love)": {
    producers: ["Maks Marten", "ILYAA", "Areana Granday"],
    songwriters: ["Areana Granday", "Maks Marten", "Ilya Salmanzade"],
    source: "Rep Records",
    releaseDate: { week: 10, year: 2024 }
  },
  "yes, and?": {
    producers: ["Maks Marten", "ILYAA", "Areana Granday"],
    songwriters: ["Areana Granday", "Maks Marten", "Ilya Salmanzade"],
    source: "Rep Records",
    releaseDate: { week: 2, year: 2024 }
  },

  // SIZZA
  "kill bill": {
    producers: ["Robb Bysel", "Kartur Lang"],
    songwriters: ["Solanaa Ro", "Robb Bysel", "Kartur Lang"],
    source: "Topp Dog Entertainment / Arcay Records",
    releaseDate: { week: 50, year: 2022 }
  },
  "snooze": {
    producers: ["Baybeface", "Da Raskals", "BLK"],
    songwriters: ["Solanaa Ro", "Keneth Edmundz", "Leeon Tomas III", "Kristofer Ridik-Tines"],
    source: "Topp Dog Entertainment / Arcay Records",
    releaseDate: { week: 17, year: 2023 }
  },
  "saturn": {
    producers: ["Kartur Lang", "Robb Bysel", "Solanaa Ro", "Monsune"],
    songwriters: ["Solanaa Ro", "Kartur Lang", "Robb Bysel", "Jarud Solomun", "Skot Zang"],
    source: "Topp Dog Entertainment / Arcay Records",
    releaseDate: { week: 8, year: 2024 }
  },

  // Da Weeknd
  "blinding lights": {
    producers: ["Maks Marten", "Oskar Holtur", "Da Weeknd"],
    songwriters: ["Abell Tesfay", "Ahmadd Balshee", "Jaysun Quenevil", "Maks Marten", "Oskar Holtur"],
    source: "XOh / Rep Records",
    releaseDate: { week: 48, year: 2019 }
  },
  "starboy": {
    producers: ["Draft Punk", "Dok McKinee", "Sirkut", "Da Weeknd"],
    songwriters: ["Abell Tesfay", "Tomes Bangaltur", "Gee-Manuel de Kristo", "Martyn McKinee", "Henree Waltur"],
    source: "XOh / Rep Records",
    releaseDate: { week: 38, year: 2016 }
  },

  // Duah Leepa
  "houdini": {
    producers: ["Danee L Harl", "Kevun Parkur"],
    songwriters: ["Duah Leepa", "Kevun Parkur", "Danee L Harl", "Karoline Ailin", "Tobyas Jesso Jr."],
    source: "Warnur Records",
    releaseDate: { week: 45, year: 2023 }
  },
  "levitating": {
    producers: ["Kozz", "Stewrt Pryse"],
    songwriters: ["Duah Leepa", "Klarens Kofee Jr.", "Sara Hudsun", "Stefen Kozmenuk"],
    source: "Warnur Records",
    releaseDate: { week: 13, year: 2020 }
  },

  // Haree Stylz
  "as it was": {
    producers: ["Kidd Harpun", "Tylur Jonsun"],
    songwriters: ["Haree Stylz", "Tomes Hul", "Tylur Jonsun"],
    source: "Kolumbia Records",
    releaseDate: { week: 13, year: 2022 }
  },

  // Traviss Skot
  "fe!n": {
    producers: ["Traviss Skot", "Jahaan Swete"],
    songwriters: ["Jaques Webstur", "Jordun Kartur", "Jahaan Swete"],
    source: "Kaktus Jak / Epik Records",
    releaseDate: { week: 30, year: 2023 }
  }
};

// Known artist record labels
const KNOWN_ARTIST_LABELS: Record<string, string> = {
  "Sabreena Carpentur": "Iland Records",
  "Taelure Swif": "Rep Records",
  "Bilee Eylish": "Darkrume / Inturscope Records",
  "Oliveeya Rodreego": "Gefen Records",
  "Chapel Rone": "Amuzmint / Iland Records",
  "Kendrik Lamarr": "peeGeeLang / Inturscope Records",
  "Drayke": "OVOh Sound / Rep Records",
  "Areana Granday": "Rep Records",
  "SIZZA": "Topp Dog Entertainment / Arcay Records",
  "Traviss Skot": "Kaktus Jak / Epik Records",
  "Poast Maloan": "Merkury / Rep Records",
  "Morgen Walen": "Bigg Lowd / Rep Records",
  "Da Weeknd": "XOh / Rep Records",
  "Duah Leepa": "Warnur Records",
  "Charlee XCX": "Atlantik Records",
  "Tayt McRae": "Arcay Records",
  "Beyonsay": "Parkwud Entertainment / Kolumbia Records",
  "Haree Stylz": "Kolumbia Records",
  "Dojah Kat": "Kemosabee / Arcay Records",
  "Tomee Richmin": "ISO Supreemacy / Pulz Records",
  "Bensin Boonn": "Nyte Street / Warnur Records",
  "Shaboozy": "Amerikan Dogwud / EMPYRE",
  "Teddee Swimz": "Warnur Records",
  "Justen Beiber": "Deff Jamm Recordings",
  "Brunno Marz": "Atlantik Records",
  "Laydee Gahgah": "Inturscope Records",
  "Badd Bunee": "Rymaz Entertainment",
  "Mylee Syrus": "Kolumbia Records",
  "Kanyay Wes": "YeZee / Deff Jamm Recordings",
  "Emynem": "Shaydee / Afturmath / Inturscope",
  "Rihana": "Wesbury Rode / Rock Out Nation",
  "21 Savij": "Slawtur Gang / Epik Records",
  "Fyoochur": "Freebandzz / Epik Records",
  "Metrow Boomen": "Boominatee / Rep Records",
  "Ise Spyce": "10K Projektz / Kapital Records",
  "Playboy Kartee": "Opyum / Inturscope Records",
  "Lanah Del Rei": "Polidore / Inturscope Records",
  "Luuk Koombs": "Kolumbia Records",
  "Zak Bryen": "Warnur Records",
  "Franck Oshun": "Blondedd",
  "Tylor, da Kreator": "Kolumbia Records",
  "J. Koal": "Dreemville / Inturscope Records",
  "Adell": "Kolumbia Records",
  "Edd Sheerin": "Atlantik Records",
  "Koldplay": "Parlophown / Atlantik Records",
  "Katee Perri": "Kapital Records",
  "Seleena Gomezz": "Inturscope Records",
  "Kameela Cabeyo": "Gefen Records",
  "Shaun Mendez": "Iland Records",
  "Hozeer": "Kolumbia Records",
  "Noa Kahan": "Merkury / Rep Records",
  "Jak Harlo": "Generashun Now / Atlantik Records",
  "Sentral Cee": "Kolumbia Records",
  "Megun Da Stalyun": "Hott Gurl Productions",
  "Kardi B": "Atlantik Records",
  "Nikki Minaje": "Yung Muney / Rep Records"
};

// Deterministic simple string hash
const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

// Procedural generator for unknown tracks
const generateProceduralCredits = (artist: string, title: string, genre = "Pop") => {
  const hash = hashString(`${artist}__${title}`);

  const POP_PRODUCERS = ["Juliyan Buneta", "Jak Antonof", "Maks Marten", "Benny Blanko", "Dan Neegro", "Eyan Kirkpatrik", "Sirkut", "Shelbak", "Omar Fedee", "FINNEAZ"];
  const HIPHOP_PRODUCERS = ["Metrow Boomen", "Myke Deen", "Boi-Wunda", "Tae Keef", "Sauthsyde", "Musturd", "Wheezee", "Murda Beetz", "Lundun on da Trak"];
  const RNB_PRODUCERS = ["Timburlan", "Baybeface", "Dee-Mile", "Darkchyld", "Da Raskals", "Leeon Tomas III"];
  const ROCK_PRODUCERS = ["Rik Reubin", "Dan Awerbak", "Jak Antonof", "FINNEAZ", "Kidd Harpun"];
  const COUNTRY_PRODUCERS = ["Joey Moi", "Dann Huff", "Dave Cobb", "Juliyan Buneta", "Charlie Handsome"];

  let producerPool = POP_PRODUCERS;
  const lowerGenre = genre.toLowerCase();
  if (lowerGenre.includes("hip") || lowerGenre.includes("rap")) producerPool = HIPHOP_PRODUCERS;
  else if (lowerGenre.includes("r&b") || lowerGenre.includes("soul")) producerPool = RNB_PRODUCERS;
  else if (lowerGenre.includes("rock") || lowerGenre.includes("indie") || lowerGenre.includes("alt")) producerPool = ROCK_PRODUCERS;
  else if (lowerGenre.includes("country")) producerPool = COUNTRY_PRODUCERS;

  const chosenProducer1 = producerPool[hash % producerPool.length];
  const chosenProducer2 = producerPool[(hash + 3) % producerPool.length];
  const producers = (hash % 3 === 0) ? [chosenProducer1, chosenProducer2] : [chosenProducer1];

  const POP_COWRITERS = ["Aimee Alen", "Stef Jonz", "Julie Mykels", "Justen Trantur", "Alee Tamposee", "Tobyas Jesso Jr.", "Savan Koteecha", "Noonee Bao"];
  const HIPHOP_COWRITERS = ["Starah", "Nijah Charls", "Jayms Fauntleroy", "Boi-Wunda"];
  const coWriterPool = (lowerGenre.includes("hip") || lowerGenre.includes("rap")) ? HIPHOP_COWRITERS : POP_COWRITERS;
  
  const chosenWriter1 = coWriterPool[hash % coWriterPool.length];
  const chosenWriter2 = coWriterPool[(hash + 5) % coWriterPool.length];
  
  // Include artist, producers, and 1-2 co-writers
  const songwritersSet = new Set<string>();
  songwritersSet.add(artist);
  producers.forEach(p => songwritersSet.add(p));
  songwritersSet.add(chosenWriter1);
  if (hash % 2 === 0) songwritersSet.add(chosenWriter2);
  const songwriters = Array.from(songwritersSet);

  // Label pool
  const MAJOR_LABELS = [
    "Iland Records",
    "Rep Records",
    "Inturscope Records",
    "Kolumbia Records",
    "Arcay Records",
    "Atlantik Records",
    "Epik Records",
    "Warnur Records",
    "Gefen Records",
    "Kapital Records"
  ];
  const source = KNOWN_ARTIST_LABELS[artist] || MAJOR_LABELS[hash % MAJOR_LABELS.length];

  return { producers, songwriters, source };
};

export const getSpotifySongDetails = (
  entry: ChartEntry,
  gameState: any,
  isDaily: boolean
): SpotifySongDetails => {
  const cleanTitle = (entry.title || "").toLowerCase().trim();
  const known = KNOWN_TRACK_CREDITS[cleanTitle];

  // Try to find player song
  let playerSong: Song | undefined;
  let playerArtistData: any;
  let playerArtistProfile: any;

  if (entry.isPlayerSong && gameState.artistsData) {
    for (const aId in gameState.artistsData) {
      const data = gameState.artistsData[aId];
      const s = data?.songs?.find((item: any) => item.id === entry.songId || item.title === entry.title);
      if (s) {
        playerSong = s;
        playerArtistData = data;
        playerArtistProfile = gameState.artists?.[aId] || 
          (gameState.careerMode === 'solo' ? gameState.soloArtist : gameState.group);
        break;
      }
    }
  }

  // 1. PRODUCERS
  let producers: string[] = [];
  if (playerSong?.producers && playerSong.producers.length > 0) {
    producers = [...playerSong.producers];
  } else if (known?.producers) {
    producers = [...known.producers];
  } else {
    const genre = NPC_ARTIST_GENRES[entry.artist] || "Pop";
    const generated = generateProceduralCredits(entry.artist, entry.title, genre);
    producers = generated.producers;
  }

  // 2. SONGWRITERS
  let songwriters: string[] = [];
  if (playerSong?.songwriters && playerSong.songwriters.length > 0) {
    songwriters = [...playerSong.songwriters];
  } else if (known?.songwriters) {
    songwriters = [...known.songwriters];
  } else if (playerSong) {
    // Player song with no explicit songwriters: credit player & features
    const artistName = playerArtistData?.artistName || playerArtistProfile?.name || entry.artist;
    songwriters = [artistName, ...(playerSong.features || [])];
    if (producers.length > 0) {
      producers.forEach(p => {
        if (!songwriters.includes(p)) songwriters.push(p);
      });
    }
  } else {
    const genre = NPC_ARTIST_GENRES[entry.artist] || "Pop";
    const generated = generateProceduralCredits(entry.artist, entry.title, genre);
    songwriters = generated.songwriters;
  }

  // 3. SOURCE (Record Label)
  let source = "Independent";
  if (playerSong && playerArtistData) {
    // 3a. Check if the song has an explicit release with label details
    const playerRelease = playerArtistData.releases?.find((r: any) => r.songIds?.includes(playerSong.id));
    const releasingLabel = (playerSong as any).releasingLabel || playerRelease?.releasingLabel;

    if (releasingLabel?.exclusiveLicenseTo) {
      source = releasingLabel.exclusiveLicenseTo;
    } else if (releasingLabel?.dealWithMajor) {
      source = releasingLabel.dealWithMajor;
    }

    // 3b. Check active contract
    if (source === "Independent" && playerArtistData.contract) {
      const contract = playerArtistData.contract;
      // If signed to a major / indie label directly
      const labelObj = LABELS.find((l) => l.id === contract.labelId);
      if (labelObj) {
        source = labelObj.name;
      } else {
        // Custom label contract: check if custom label has an exclusive license or distribution deal with a major
        const allCustoms = [
          ...(playerArtistData.customLabels || []),
          ...(gameState.customLabels || []),
        ];
        const customLabel = allCustoms.find((cl: any) => cl.id === contract.labelId);
        if (customLabel) {
          if (customLabel.exclusiveLicenseId) {
            const exc = LABELS.find((l) => l.id === customLabel.exclusiveLicenseId);
            if (exc) source = exc.name;
          } else if (customLabel.dealWithMajorId) {
            const maj = LABELS.find((l) => l.id === customLabel.dealWithMajorId);
            if (maj) source = maj.name;
          } else {
            source = customLabel.name;
          }
        }
      }
    }

    // 3c. Check any custom label owned by the artist for distribution deals or exclusive licenses
    if (source === "Independent" && playerArtistData.customLabels && playerArtistData.customLabels.length > 0) {
      for (const cl of playerArtistData.customLabels) {
        if (cl.exclusiveLicenseId) {
          const exc = LABELS.find((l) => l.id === cl.exclusiveLicenseId);
          if (exc) {
            source = exc.name;
            break;
          }
        }
        if (cl.dealWithMajorId) {
          const maj = LABELS.find((l) => l.id === cl.dealWithMajorId);
          if (maj) {
            source = maj.name;
            break;
          }
        }
      }
      // If still independent but custom label exists, use the custom label's name
      if (source === "Independent" && playerArtistData.customLabels[0]?.name) {
        source = playerArtistData.customLabels[0].name;
      }
    }

    // 3d. Check rights owner or label submissions
    if (source === "Independent") {
      if (playerSong.rightsOwnerLabelId) {
        const owner = LABELS.find((l) => l.id === playerSong.rightsOwnerLabelId);
        if (owner) source = owner.name;
      } else if (releasingLabel?.name) {
        source = releasingLabel.name;
      } else if (playerArtistData.labelSubmissions) {
        const sub = playerArtistData.labelSubmissions.find((ls: any) => ls.itemId === playerSong.id || ls.release?.songIds?.includes(playerSong.id));
        if (sub?.release?.releasingLabel?.name) {
          source = sub.release.releasingLabel.name;
        }
      }
    }
  } else if (known?.source) {
    source = known.source;
  } else if (KNOWN_ARTIST_LABELS[entry.artist]) {
    source = KNOWN_ARTIST_LABELS[entry.artist];
  } else {
    // Check if NPC has album with label
    const npcAlbum = gameState.npcAlbums?.find((a: any) => 
      a.songIds?.includes(entry.uniqueId) || a.artist === entry.artist
    );
    if (npcAlbum?.label) {
      if (npcAlbum.label === "Island") source = "Iland Records";
      else if (npcAlbum.label === "Republic") source = "Rep Records";
      else if (npcAlbum.label === "RCA") source = "Arcay Records";
      else if (npcAlbum.label === "UMG") source = "Inturscope Records";
      else source = npcAlbum.label;
    } else {
      const genre = NPC_ARTIST_GENRES[entry.artist] || "Pop";
      source = generateProceduralCredits(entry.artist, entry.title, genre).source;
    }
  }

  // 4. PEAK
  const peak = entry.peak || entry.rank;

  // 5. PREVIOUS RANK (Prev Day or Prev Week)
  const lastRank = entry.lastWeek;

  // 6. STREAK
  // In daily charts, streak is days on chart. In weekly charts, weeks on chart.
  const streak = isDaily
    ? Math.max(1, (entry.weeksOnChart * 7) - (7 - (gameState.date?.day || 1)))
    : Math.max(1, entry.weeksOnChart);

  // 7. STREAMS
  const streams = isDaily
    ? (entry.dailyStreams || Math.round(entry.weeklyStreams / 7))
    : entry.weeklyStreams;

  // 8. FIRST ENTRY DATE & RELEASE DATE
  const history = gameState.chartHistory?.[entry.uniqueId];
  const currentDate = gameState.date || { week: 1, year: 2024 };

  // Calculate first entered date
  let firstEntryDateObj: GameDate | undefined = history?.firstEntered;
  if (!firstEntryDateObj) {
    const weeksAgo = Math.max(0, entry.weeksOnChart - 1);
    let fYear = currentDate.year;
    let fWeek = currentDate.week - weeksAgo;
    while (fWeek <= 0) {
      fYear -= 1;
      fWeek += 52;
    }
    firstEntryDateObj = { year: fYear, week: Math.max(1, fWeek), day: 1 };
  }
  const firstEntryDate = formatGameDateToChartDate(firstEntryDateObj, currentDate.year, currentDate.week);

  // Calculate release date
  let releaseDateObj: GameDate | undefined;
  if (playerSong?.releaseDate) {
    releaseDateObj = playerSong.releaseDate;
  } else if (known?.releaseDate) {
    releaseDateObj = known.releaseDate;
  } else {
    // If not known, release date is either first entered or 1 week prior
    let rYear = firstEntryDateObj.year;
    let rWeek = firstEntryDateObj.week - 1;
    if (rWeek <= 0) {
      rYear -= 1;
      rWeek = 52;
    }
    releaseDateObj = { year: rYear, week: rWeek, day: 5 }; // Friday release
  }
  const releaseDate = formatGameDateToChartDate(releaseDateObj, currentDate.year, currentDate.week);

  return {
    title: entry.title,
    artist: entry.artist,
    coverArt: entry.coverArt,
    rank: entry.rank,
    lastRank,
    peak,
    streak,
    streams,
    producers,
    songwriters,
    source,
    releaseDate,
    firstEntryDate
  };
};

import { GoogleGenAI } from '@google/genai';

let cachedClient: GoogleGenAI | null = null;

export function getServerGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export interface StanPostGenerationInput {
  artistName: string;
  genre?: string;
  year: number;
  week: number;
  popularity?: number;
  hype?: number;
  publicImage?: number;
  careerStage?: string;
  followers?: number;
  latestSongs?: Array<{
    title: string;
    streams?: number;
    chartRank?: number | null;
    peak?: number | null;
  }>;
  latestReleases?: Array<{
    title: string;
    type: string;
    score?: number | null;
  }>;
  rivalArtists?: string[];
  partnerName?: string | null;
  exName?: string | null;
  recentHeadline?: string | null;
  recentPlayerPost?: string | null;
  mode?: 'timeline' | 'drama' | 'release' | 'chart';
}

export interface GeneratedStanTweet {
  displayName: string;
  handle: string;
  archetype: 'stan' | 'hater' | 'chart_nerd' | 'meme' | 'popbase' | 'defender' | 'theorist';
  content: string;
  replies: Array<{
    displayName: string;
    handle: string;
    content: string;
  }>;
  engagementTier: 'viral' | 'big' | 'normal';
}

const STAN_POSTS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      displayName: { type: 'string' },
      handle: { type: 'string' },
      archetype: {
        type: 'string',
        enum: ['stan', 'hater', 'chart_nerd', 'meme', 'popbase', 'defender', 'theorist'],
      },
      content: { type: 'string' },
      replies: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            displayName: { type: 'string' },
            handle: { type: 'string' },
            content: { type: 'string' },
          },
          required: ['displayName', 'handle', 'content'],
        },
      },
      engagementTier: {
        type: 'string',
        enum: ['viral', 'big', 'normal'],
      },
    },
    required: ['displayName', 'handle', 'archetype', 'content', 'replies', 'engagementTier'],
  },
};

export async function generateStanTwitterPosts(
  ctx: StanPostGenerationInput
): Promise<GeneratedStanTweet[]> {
  const ai = getServerGeminiClient();

  const songsSummary = (ctx.latestSongs || [])
    .slice(0, 5)
    .map((s) => {
      const rank = s.chartRank ? `#${s.chartRank} on Heat 100` : s.peak ? `peaked #${s.peak}` : 'unranked';
      const streams = s.streams ? `${Math.round(s.streams / 1000).toLocaleString()}K streams` : '';
      return `"${s.title}" (${rank}${streams ? `, ${streams}` : ''})`;
    })
    .join('; ');

  const releasesSummary = (ctx.latestReleases || [])
    .slice(0, 4)
    .map((r) => `"${r.title}" [${r.type}${r.score ? `, Fork n' Pitch ${r.score}/10` : ''}]`)
    .join('; ');

  const rivalsSummary = (ctx.rivalArtists || []).slice(0, 5).join(', ');
  const publicImage = typeof ctx.publicImage === 'number' ? ctx.publicImage : 75;
  const vibeNote =
    publicImage <= 40
      ? 'They are in a messy/controversial era right now — more draggings, ratios, and messy quote-tweet energy.'
      : publicImage >= 80
      ? 'The timeline mostly loves them — lots of praise, viral edits, "mother/father" energy, plus a few jealous rival stans.'
      : 'Mixed stan Twitter energy — fierce defenders clashing with shady rivals and chart-obsessed nerds.';

  const modeNote =
    ctx.mode === 'drama'
      ? 'Focus heavily on messy stan wars, ratio energy, subliminals, and chaotic quote tweets.'
      : ctx.mode === 'release'
      ? 'Focus heavily on first-listen reactions, album/song hype, standout tracks, track rankings, and streaming parties.'
      : ctx.mode === 'chart'
      ? 'Focus heavily on chart numbers, Heat 100 predictions, sales arguments, "outsold", "payola", and streaming push tweets.'
      : 'Create a balanced, super realistic mix of stan Twitter culture right now.';

  const systemInstruction = `You write hyper-realistic, unhinged, funny, culturally accurate Stan Twitter (called "Y" in-game) posts reacting to a music artist's real-time career.

Rules for REALISTIC Stan Twitter voice:
- Sound like real 2024–2026 pop/hip-hop/R&B stan Twitter accounts — NOT corporate marketing copy, NOT cringe AI prose.
- Most stan/hater/meme/theorist tweets should be lowercase or chaotic mixed-case, punchy, short (1–2 sentences max), under 240 characters.
- Use natural stan Twitter slang sparingly & accurately (never cramming every slang word into one tweet): "mind you", "i fear", "oh we are so back", "outsold", "ended", "payola", "streaming party", "deluxe when", "track 2", "mother", "father", "wrap it up", "flop era", "no shade", "wake up", "this is so coded", "they could never make me hate you", "ratio", "😭", "💀", "😩", "👀", "🔥".
- NO hashtags in stan/hater/meme tweets! Real stan tweets almost never spam hashtags.
- Pop Base / chart account tweets should use clean, crisp headline tone (e.g. "POP BASE: ...", "BREAKING:", no emojis or just 1).
- NEVER write generic filler like "What an amazing musical journey!" or "I can't wait to see what's next for their career!".
- Avoid slurs, hate speech, threats, or explicit NSFW content. Keep shade strictly about music, charts, eras, outfits, and pop culture drama.
- In replies, write 1–2 short, believable stan replies per tweet (some agreeing, some shading back, some saying "real", "DELETE THIS", "source?", etc.).
- Create believable, creative display names and lowercase handles (NO "@", no spaces in handle), like "mina ☆", "chart_lurker", "reputationszn", "popbase", "localhater99".
- Use in-game platform names when mentioning them: "Y" (not Twitter/X), "Greenify" (not Spotify), "Heat 100" (not Billboard Hot 100), "Fork n' Pitch" (not Pitchfork), "GRAMAYs" (not Grammys), "TocTic" (not TikTok).`;

  const input = `Generate 7 diverse Y posts reacting to this artist's current week in the game.
Artist: ${ctx.artistName}
Genre: ${ctx.genre || 'Pop / R&B'}
Date: Year ${ctx.year}, Week ${ctx.week}
Career Stage: ${ctx.careerStage || 'Rising'}
Popularity: ${ctx.popularity ?? 50}/100 | Hype: ${ctx.hype ?? 100} | Followers: ${(ctx.followers ?? 50000).toLocaleString()}
Public Image: ${publicImage}/100 (${vibeNote})
Recent Songs: ${songsSummary || 'No released songs yet (talk about anticipation/snippets)'}
Recent Projects: ${releasesSummary || 'None yet'}
Notable Rival/NPC Artists: ${rivalsSummary || 'Other mainstream artists'}
${ctx.partnerName ? `Current Partner: ${ctx.partnerName}` : ''}
${ctx.exName ? `Famous Ex: ${ctx.exName}` : ''}
${ctx.recentHeadline ? `Recent News/Event: ${ctx.recentHeadline}` : ''}
${ctx.recentPlayerPost ? `Artist's Latest Y Post: "${ctx.recentPlayerPost}"` : ''}

Mode: ${modeNote}
Include a mix of archetypes (at least 2 stan, 1 hater/shady rival, 1 meme, 1 chart_nerd or popbase, 1 theorist or defender). Return strictly JSON matching the schema.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction: systemInstruction,
    input,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: STAN_POSTS_SCHEMA,
    },
    store: false,
  });

  const rawText = interaction.output_text?.trim() || '[]';
  const parsed = JSON.parse(rawText);
  if (!Array.isArray(parsed)) {
    throw new Error('Unexpected response format from AI.');
  }

  return parsed
    .filter((item) => item && typeof item.content === 'string' && item.content.trim().length > 0)
    .slice(0, 8)
    .map((item) => ({
      displayName: String(item.displayName || 'stan account').slice(0, 40),
      handle: String(item.handle || 'stanacc')
        .replace(/^@/, '')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '')
        .slice(0, 20) || 'stanacc',
      archetype: (['stan', 'hater', 'chart_nerd', 'meme', 'popbase', 'defender', 'theorist'].includes(
        item.archetype
      )
        ? item.archetype
        : 'stan') as GeneratedStanTweet['archetype'],
      content: String(item.content).trim().slice(0, 280),
      replies: Array.isArray(item.replies)
        ? item.replies
            .filter((r: any) => r && typeof r.content === 'string' && r.content.trim())
            .slice(0, 3)
            .map((r: any) => ({
              displayName: String(r.displayName || 'fan').slice(0, 32),
              handle:
                String(r.handle || 'fanacc')
                  .replace(/^@/, '')
                  .toLowerCase()
                  .replace(/[^a-z0-9_]/g, '')
                  .slice(0, 20) || 'fanacc',
              content: String(r.content).trim().slice(0, 220),
            }))
        : [],
      engagementTier: (['viral', 'big', 'normal'].includes(item.engagementTier)
        ? item.engagementTier
        : 'normal') as GeneratedStanTweet['engagementTier'],
    }));
}

export async function generateAiText(params: {
  prompt: string;
  systemInstruction?: string;
  jsonMode?: boolean;
}): Promise<string> {
  const ai = getServerGeminiClient();
  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: params.prompt,
    system_instruction: params.systemInstruction,
    generation_config: {
      thinking_level: 'low',
    },
    ...(params.jsonMode
      ? {
          response_format: {
            type: 'text',
            mime_type: 'application/json',
          },
        }
      : {}),
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Empty response from Gemini API.');
  }
  return text;
}

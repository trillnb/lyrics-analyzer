import { parseResponse } from '../utils/parseResponse'
import type { AnalysisResult } from '../types/analysis'

const API_KEY = import.meta.env.VITE_GROQ_API_KEY as string
const API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

interface GroqResponse {
  choices?: Array<{ message?: { content?: string } }>
  error?: { message?: string; type?: string }
}

async function callGroq(system: string, user: string): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      temperature: 0.4,
      max_tokens: 8192,
    }),
  })

  const data = await response.json() as GroqResponse

  if (!response.ok || data.error) {
    const msg = data.error?.message ?? ''
    if (msg.includes('invalid_api_key') || response.status === 401)
      throw new Error('Invalid API key. Check VITE_GROQ_API_KEY in your .env file.')
    if (response.status === 429 || msg.includes('rate_limit'))
      throw new Error('Rate limit reached. Wait a few seconds and try again.')
    throw new Error(msg || `Groq API error ${response.status}`)
  }

  const text = data.choices?.[0]?.message?.content
  if (!text) throw new Error('Empty response from Groq')
  return text
}

function buildRhymeRules(language: 'en' | 'ru'): string {
  if (language === 'ru') {
    return `
ПРАВИЛА ОПРЕДЕЛЕНИЯ РИФМ (строго соблюдать):

Рифма = фонетическое созвучие слов, начиная с УДАРНОГО гласного.

Точная рифма (perfect): звуки от ударного гласного до конца совпадают.
  ✓ кричу/молчу, ночь/прочь, молчание/звучание

Неточная рифма (slant): ударный гласный совпадает, окончания похожи.
  ✓ молод [МО-лод] / дорог [ДО-рог] — оба ударные О, похожие окончания
  ✓ скоро [СКО-ро] / дорого [ДО-рого] — ударные О

НЕ является рифмой:
  ✗ слова с разными ударными гласными: молод [О] / день [Э] — НЕ рифма
  ✗ слова, просто стоящие рядом в тексте
  ✗ слова без какого-либо фонетического сходства

ВАЖНО — номер строки ("line"):
  - строки пронумерованы в самом тексте как [0], [1], [2] ...
  - "line" в JSON должен ТОЧНО совпадать с номером в скобках перед строкой
  - перед указанием line — убедись, что слово действительно есть в этой строке`
  }

  return `
RHYME DETECTION RULES (strictly follow):

A rhyme = phonetic similarity starting from the STRESSED VOWEL.

Perfect rhyme: sounds from stressed vowel to end are identical (night/light, fire/desire).
Slant rhyme: stressed vowel matches, endings are similar (love/move, time/line).

NOT a rhyme: words with different stressed vowels or no phonetic similarity.
Do NOT mark words as rhymes just because they appear near each other.

IMPORTANT — line number ("line"):
  - Lines are numbered in the text as [0], [1], [2] ...
  - "line" in JSON must EXACTLY match the number in brackets before that line
  - Before setting a line number, verify the word actually appears on that line`
}

function numberedLyrics(lyrics: string): string {
  return lyrics.split('\n').map((line, i) => `[${i}] ${line}`).join('\n')
}

export async function analyzeLyrics(
  lyrics: string,
  title?: string,
  artist?: string,
  onStageChange?: (stage: 'analyzing' | 'rhymes') => void,
  language: 'en' | 'ru' = 'en'
): Promise<AnalysisResult> {
  const titlePart = title ? ` titled "${title}"` : ''
  const artistPart = artist ? ` by ${artist}` : ''
  const lang = language === 'ru'
    ? 'Write ALL text values (theme, mood, emotions, genre_feel, narrative, standout_line, overall, explanation, effect, type_label) in Russian. JSON keys stay in English.'
    : 'Write all text values in English.'

  onStageChange?.('analyzing')

  const rhymeRules = buildRhymeRules(language)

  const prompt = `You are an expert music critic, literary analyst and phonetics specialist.

Analyze the song lyrics below${titlePart}${artistPart}.
${lang}

Return ONLY one valid JSON object. No markdown, no backticks, no extra text before or after.

{
  "theme": "one-line core theme",
  "mood": "atmosphere in 3-5 words",
  "emotions": ["emotion1", "emotion2", "emotion3"],
  "score": 85,
  "genre_feel": "genre/style impression",
  "rhyme_scheme": "ABAB or free verse etc",
  "narrative": "narrator POV and story in 1-2 sentences",
  "standout_line": "most powerful line copied exactly from lyrics",
  "overall": "2-3 sentence poetic critical analysis",
  "structure": [
    {"type": "verse", "label": "Verse 1"},
    {"type": "chorus", "label": "Chorus"}
  ],
  "poetic_devices": [
    {"name": "Metaphor", "example": "exact quote from lyrics", "explanation": "why it works"}
  ],
  "rhyme_groups": [
    {
      "group_id": 1,
      "type": "slant",
      "type_label": "Неточная рифма",
      "words": [
        {"word": "молод", "line": 0, "position": "end"},
        {"word": "дорог", "line": 1, "position": "middle"}
      ],
      "explanation": "Ударное О в обоих словах, похожие окончания -лод/-рог",
      "effect": "...",
      "sections": ["Verse 1"]
    }
  ]
}

Rules:
- score: 0-100 lyrical quality integer
- Include 3-5 poetic devices with exact quotes from the lyrics
- structure types allowed: intro | verse | pre-chorus | chorus | bridge | outro | hook
- word: single exact word as it appears in the lyrics (no phrases, no punctuation)
- position: "start" | "middle" | "end" — where in the line the word appears
${rhymeRules}

LYRICS (each line prefixed with its 0-based index):
${numberedLyrics(lyrics)}`

  onStageChange?.('rhymes')

  const raw = await callGroq(
    'You are an expert music critic, literary analyst and phonetics specialist. Always respond with valid JSON only. No markdown, no backticks, no preamble.',
    prompt
  )

  const result = parseResponse<AnalysisResult>(raw)
  return {
    ...result,
    rhyme_groups: Array.isArray(result.rhyme_groups) ? result.rhyme_groups : [],
  }
}

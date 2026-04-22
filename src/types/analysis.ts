export type RhymeType =
  | 'perfect'
  | 'slant'
  | 'internal'
  | 'multisyllabic'
  | 'anaphora'
  | 'assonance'
  | 'alliteration'

export interface RhymeWord {
  word: string
  line: number
  charStart?: number
  charEnd?: number
  position: 'start' | 'middle' | 'end'
}

export interface RhymeGroup {
  group_id: number
  type: RhymeType
  type_label: string
  words: RhymeWord[]
  explanation: string
  effect: string
  sections: string[]
}

export interface PoeticDevice {
  name: string
  example: string
  explanation: string
}

export interface StructureBlock {
  type: 'intro' | 'verse' | 'pre-chorus' | 'chorus' | 'bridge' | 'outro' | 'hook'
  label: string
}

export interface AnalysisResult {
  theme: string
  mood: string
  emotions: string[]
  score: number
  genre_feel: string
  rhyme_scheme: string
  narrative: string
  standout_line: string
  overall: string
  structure: StructureBlock[]
  poetic_devices: PoeticDevice[]
  rhyme_groups: RhymeGroup[]
}

export interface HistoryItem {
  id: string
  title: string
  artist: string
  date: string
  score: number
  analysis: AnalysisResult
  lyrics: string
}

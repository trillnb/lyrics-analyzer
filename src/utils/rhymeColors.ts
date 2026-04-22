export const RHYME_COLORS = [
  { bg: 'rgba(200, 169, 110, 0.15)', border: '#c8a96e', text: '#c8a96e' },
  { bg: 'rgba(100, 160, 220, 0.15)', border: '#64a0dc', text: '#64a0dc' },
  { bg: 'rgba(200, 100, 140, 0.15)', border: '#c8648c', text: '#c8648c' },
  { bg: 'rgba(100, 200, 140, 0.15)', border: '#64c88c', text: '#64c88c' },
  { bg: 'rgba(180, 120, 220, 0.15)', border: '#b478dc', text: '#b478dc' },
  { bg: 'rgba(220, 140, 80,  0.15)', border: '#dc8c50', text: '#dc8c50' },
  { bg: 'rgba(80,  200, 220, 0.15)', border: '#50c8dc', text: '#50c8dc' },
]

export function getRhymeColor(groupId: number) {
  return RHYME_COLORS[groupId % RHYME_COLORS.length]
}

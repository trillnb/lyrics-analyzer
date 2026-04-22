export function parseResponse<T>(raw: string): T {
  let cleaned = raw.trim()

  // Strip markdown code blocks
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')

  // Find first { and last }
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) {
    cleaned = cleaned.slice(start, end + 1)
  }

  try {
    return JSON.parse(cleaned) as T
  } catch {
    throw new Error('Failed to parse AI response as JSON. Try again.')
  }
}

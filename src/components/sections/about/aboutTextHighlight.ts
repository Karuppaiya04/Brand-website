export interface AboutWordToken {
  word: string
  highlighted: boolean
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Splits a paragraph into words while marking words that fall inside any
 * configured highlight phrase so scroll-linked typography can transition them to lime.
 */
export function tokenizeAboutParagraph(
  text: string,
  highlightPhrases: string[],
): AboutWordToken[] {
  const cleanedPhrases = highlightPhrases
    .map((p) => p.trim())
    .filter((p) => p.length > 0)

  if (!text.trim()) return []

  const highlightedWordRanges: Array<{ start: number; end: number }> = []
  if (cleanedPhrases.length > 0) {
    const pattern = cleanedPhrases.map(escapeRegExp).join('|')
    const regex = new RegExp(pattern, 'gi')
    let match = regex.exec(text)
    while (match !== null) {
      highlightedWordRanges.push({
        start: match.index,
        end: match.index + match[0].length,
      })
      match = regex.exec(text)
    }
  }

  const tokens: AboutWordToken[] = []
  const wordRegex = /\S+/g
  let wordMatch = wordRegex.exec(text)
  while (wordMatch !== null) {
    const wordStart = wordMatch.index
    const wordEnd = wordStart + wordMatch[0].length
    const isHighlighted = highlightedWordRanges.some(
      (range) => wordStart < range.end && wordEnd > range.start,
    )
    tokens.push({
      word: wordMatch[0],
      highlighted: isHighlighted,
    })
    wordMatch = wordRegex.exec(text)
  }

  return tokens
}

export type CitationMatch = { strength: number; scroll: boolean }

/** Preserve last-match strength and first-match scroll behavior for duplicate citations. */
export function indexCitationTexts(texts: readonly string[]): Map<string, CitationMatch> {
  const index = new Map<string, CitationMatch>()
  texts.forEach((text, position) => {
    index.set(text, {
      strength: 1 - position / texts.length,
      scroll: position === 0 || index.get(text)?.scroll === true
    })
  })
  return index
}

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { indexCitationTexts } from '../src/preload/helpers/citationIndex.ts'

function legacy(texts, paragraphs) {
  return paragraphs.map(paragraph => {
    let match
    texts.forEach((text, position) => {
      if (text === paragraph.trim()) {
        match = { strength: 1 - position / texts.length, scroll: position === 0 || match?.scroll === true }
      }
    })
    return match
  })
}

test('index preserves exact text matching and rank strength', () => {
  const texts = ['alpha', 'beta', 'gamma']
  const paragraphs = [' alpha ', 'gamma', 'beta', 'missing', 'Alpha', 'alpha']
  const index = indexCitationTexts(texts)
  assert.deepEqual(paragraphs.map(p => index.get(p.trim())), legacy(texts, paragraphs))
})

test('duplicate citations preserve first scroll target and last strength', () => {
  const texts = ['alpha', 'beta', 'alpha', 'beta']
  const index = indexCitationTexts(texts)
  assert.deepEqual(index.get('alpha'), { strength: 0.5, scroll: true })
  assert.deepEqual(index.get('beta'), { strength: 0.25, scroll: false })
})

test('empty and whitespace-sensitive inputs retain legacy behavior', () => {
  assert.equal(indexCitationTexts([]).size, 0)
  const texts = ['', ' alpha ', 'alpha']
  const paragraphs = ['', '  ', ' alpha ', 'other']
  const index = indexCitationTexts(texts)
  assert.deepEqual(paragraphs.map(p => index.get(p.trim())), legacy(texts, paragraphs))
})

test('large page produces identical matches using one lookup per paragraph', () => {
  const texts = Array.from({ length: 50 }, (_, i) => `paragraph ${i * 10}`)
  const paragraphs = Array.from({ length: 2000 }, (_, i) => `paragraph ${i % 1000}`)
  const index = indexCitationTexts(texts)
  let lookups = 0
  const actual = paragraphs.map(p => { lookups++; return index.get(p.trim()) })
  assert.deepEqual(actual, legacy(texts, paragraphs))
  assert.equal(lookups, 2000)
})

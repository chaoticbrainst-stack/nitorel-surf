import assert from 'node:assert/strict'
import { test } from 'node:test'

const { isSurfVaultPath } = await import('../src/main/nitorelVaultPath.ts')
const { safeName, conflictPath, parseVaultPath } = await import(
  '../src/renderer/Core/nitorel/vaultPaths.ts'
)

test('sync proxy only reaches Markdown files in the Surf folder', () => {
  for (const ok of ['Surf/Taslaklar/Not.md', 'Surf/Ai/Alt/Başlık (2).md']) {
    assert.equal(isSurfVaultPath(ok), true, ok)
  }
  for (const bad of [
    'Notlar/gizli.md',
    'Surf/../Notlar/gizli.md',
    'Surf/./a.md',
    'Surf//a.md',
    'Surf/a.txt',
    'surf/a.md',
    'Surf/a\\b.md',
    'Surf/a\nb.md',
    `Surf/${'x'.repeat(600)}.md`,
    42,
    null
  ]) {
    assert.equal(isSurfVaultPath(bad), false, String(bad))
  }
})

test('note and notebook names become safe file names', () => {
  assert.equal(safeName('Plan: 2026/Q1?', 'x'), 'Plan- 2026-Q1-')
  assert.equal(safeName('  ..gizli  ', 'x'), 'gizli')
  assert.equal(safeName('', 'Adsız not'), 'Adsız not')
  assert.equal(safeName('...', 'Adsız not'), 'Adsız not')
  assert.equal(safeName('a'.repeat(300), 'x').length, 120)
  assert.equal(safeName('Sosyal   Medya', 'x'), 'Sosyal Medya')
})

test('conflict copies keep the folder and get a readable stamp', () => {
  const at = new Date(2026, 11, 12, 9, 5)
  assert.equal(
    conflictPath('Surf/Ai/Not.md', at),
    'Surf/Ai/Not (çakışma Surf 2026-12-12 09-05).md'
  )
})

test('vault paths map back to notebook and title', () => {
  assert.deepEqual(parseVaultPath('Surf/Ai/Not.md'), { notebook: 'Ai', title: 'Not' })
  assert.deepEqual(parseVaultPath('Surf/Taslaklar/Fikir.md'), { notebook: null, title: 'Fikir' })
  assert.deepEqual(parseVaultPath('Surf/Ai/Alt/Not.md'), { notebook: 'Ai', title: 'Alt - Not' })
  assert.equal(parseVaultPath('Surf/Not.md'), null)
  assert.equal(parseVaultPath('Notlar/Ai/Not.md'), null)
})

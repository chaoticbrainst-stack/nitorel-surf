import assert from 'node:assert/strict'
import { test } from 'node:test'

const { isMarksVaultPath } = await import('../src/main/nitorelVaultPath.ts')
const { buildClipMarkdown, clipFileName, isoDay, marksNote, numberedName, parseTags } =
  await import('../src/main/nitorelClipFormat.ts')

const clip = {
  url: 'https://ornek.com/yazi',
  title: 'Odak: "derin" çalışma',
  author: 'Ayşe',
  published: '2026-03-05T10:00:00Z',
  description: 'Kısa özet',
  site: 'Örnek',
  image: '',
  wordCount: 3,
  content: 'Bu bir **paragraf**.'
}

test('clips only go directly into the vault Marks folder', () => {
  for (const ok of ['Marks/Yazı.md', 'Marks/Başlık (2).md'])
    assert.equal(isMarksVaultPath(ok), true, ok)
  for (const bad of [
    'Surf/a.md',
    'Marks/../Notlar/a.md',
    'Marks/alt/a.md',
    'Marks/a.txt',
    'marks/a.md',
    'Marks/a\nb.md',
    'Marks/',
    null
  ]) {
    assert.equal(isMarksVaultPath(bad), false, String(bad))
  }
})

test('markdown has frontmatter, title and content', () => {
  const md = buildClipMarkdown(clip, {
    frontmatter: true,
    tags: 'clippings, #okunacak, clippings',
    created: '2026-12-12'
  })
  assert.equal(
    md,
    [
      '---',
      'title: "Odak: \\"derin\\" çalışma"',
      'source: "https://ornek.com/yazi"',
      'author: "Ayşe"',
      'published: "2026-03-05"',
      'created: "2026-12-12"',
      'description: "Kısa özet"',
      'site: "Örnek"',
      'tags:',
      '  - "clippings"',
      '  - "okunacak"',
      '---',
      '',
      '# Odak: "derin" çalışma',
      '',
      'Bu bir **paragraf**.',
      ''
    ].join('\n')
  )
})

test('without frontmatter or content it still makes a useful file', () => {
  const md = buildClipMarkdown(
    { ...clip, content: '' },
    { frontmatter: false, tags: '', created: '2026-12-12' }
  )
  assert.equal(md, '# Odak: "derin" çalışma\n\n[https://ornek.com/yazi](https://ornek.com/yazi)\n')
})

test('file names are safe and numbered', () => {
  assert.equal(clipFileName('a/b: c? <d> #e'), 'a-b- c- -d- -e')
  assert.equal(clipFileName('  ...  '), 'Web kırpıntısı')
  assert.equal(numberedName('Yazı', 1), 'Yazı.md')
  assert.equal(numberedName('Yazı', 3), 'Yazı (3).md')
})

test('helpers', () => {
  assert.deepEqual(parseTags(' a , #b c ,, a'), ['a', 'b-c'])
  assert.equal(isoDay('March 5, 2026'), '2026-03-05')
  assert.equal(isoDay('dün'), 'dün')
  const note = marksNote(clip, ['kasa/Marks/Yazı.md'])
  assert.match(note, /Kısa özet/)
  assert.match(note, /Markdown: kasa\/Marks\/Yazı.md/)
  assert.ok(marksNote({ ...clip, description: 'x'.repeat(5000) }, []).length <= 2000)
})

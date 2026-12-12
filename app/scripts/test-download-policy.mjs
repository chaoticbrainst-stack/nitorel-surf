import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isSafeDownloadName, isResourceDownloadDestination } from '../src/main/downloadPolicy.ts'

test('download names cannot act as paths', () => {
  for (const name of ['report.pdf', 'türkçe dosya.txt']) assert.equal(isSafeDownloadName(name), true)
  for (const name of ['', '.', '..', '../file', 'nested/file', 'nested\\file', 'C:file', 'file\u0000', 'file.']) assert.equal(isSafeDownloadName(name), false)
})

test('renderer destinations must stay inside the real resource directory', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'surf-download-policy-'))
  try {
    const root = join(dir, 'resources')
    const outside = join(dir, 'resources-other')
    await mkdir(root)
    await mkdir(outside)
    await writeFile(join(root, 'existing'), 'test')
    await symlink(outside, join(root, 'escape'))
    await symlink(join(outside, 'file'), join(root, 'link'))
    assert.equal(await isResourceDownloadDestination(root, join(root, 'new')), true)
    assert.equal(await isResourceDownloadDestination(root, join(root, 'existing')), true)
    for (const target of [root, 'relative', join(outside, 'file'), join(root, 'escape', 'file'), join(root, 'link')]) {
      assert.equal(await isResourceDownloadDestination(root, target), false)
    }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

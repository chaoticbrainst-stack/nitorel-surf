import { ResourceTagsBuiltInKeys, ResourceTypes } from '@deta/types'
import { SearchResourceTags, htmlToMarkdown, markdownToHtml, useLogScope } from '@deta/utils'
import type { ResourceManager, ResourceNote } from '@deta/services/resources'
import type { NotebookManager } from '@deta/services/notebooks'
import { ROOT, DRAFTS, safeName, conflictPath, parseVaultPath } from './vaultPaths'

/*
 * Nitorel Surf notes <-> the Nitorel vault (sync.nitorel.com, Nitorel Pro).
 *
 * Every note becomes `Surf/<notebook>/<title>.md` (notes outside a notebook: `Surf/Taslaklar/`),
 * so it also shows up in Nitorel's web and Linux apps. Writes are etag-checked; the sync proxy in
 * the main process only reaches the `Surf/` folder.
 *
 * Rules, per note, against what both sides looked like at the last sync:
 * - only Surf changed: upload; only the vault changed: import into the Surf note.
 * - both changed: Surf's text goes to "<title> (çakışma Surf <time>).md" in the vault, then the
 *   vault's text is imported. Nothing is lost; the copy shows up in Nitorel.
 * - deleted in the vault, unchanged in Surf: the note stays in Surf, unlinked (not re-uploaded).
 * - deleted in Surf, unchanged in the vault: the file is deleted from the vault (etag-checked).
 * - a new vault file under `Surf/` becomes a Surf note in the matching notebook.
 */

const log = useLogScope('Nitorel Sync')

const STATE_KEY = 'nitorel-sync-v1'
const MAX_BYTES = 2 * 1024 * 1024
const FIRST_RUN_DELAY_MS = 15_000
const INTERVAL_MS = 5 * 60_000

export type SyncStatus =
  | 'idle'
  | 'syncing'
  | 'ok'
  | 'signed-out'
  | 'pro-required'
  | 'conflict'
  | 'offline'
  | 'error'

export type AccountState = { signedIn: false } | { signedIn: true; email: string; name: string }

type Entry = { path: string; etag: string; hash: string }
type State = {
  account: string
  entries: Record<string, Entry>
  /** Notes whose vault file was deleted elsewhere: kept in Surf, never re-uploaded. */
  unlinked: string[]
}
type SyncAnswer = { status: number; etag: string | null; body: string }
type SyncReq = {
  method: 'GET' | 'PUT' | 'DELETE'
  endpoint: 'files' | 'file'
  path?: string
  cursor?: string
  body?: string
  ifMatch?: string
  ifNoneMatch?: '*'
}

class HttpStatusError extends Error {
  constructor(public status: number) {
    super(`sync ${status}`)
  }
}

const api = () =>
  window.api as unknown as {
    nitorelAccount: () => Promise<AccountState>
    nitorelSignIn: () => Promise<AccountState | { error: string }>
    nitorelSignOut: () => Promise<AccountState>
    nitorelSync: (req: SyncReq) => Promise<SyncAnswer>
  }

async function sha(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

export class NitorelSync {
  status = $state<SyncStatus>('idle')
  account = $state<AccountState>({ signedIn: false })
  lastSyncAt = $state<number | null>(null)
  lastError = $state<string | null>(null)
  conflicts = $state(0)

  private running = false
  private timer: ReturnType<typeof setInterval> | null = null

  constructor(
    private resources: ResourceManager,
    private notebooks: NotebookManager
  ) {}

  start() {
    this.refreshAccount()
    setTimeout(() => this.sync(), FIRST_RUN_DELAY_MS)
    this.timer = setInterval(() => this.sync(), INTERVAL_MS)
  }

  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  async refreshAccount() {
    try {
      this.account = await api().nitorelAccount()
      if (!this.account.signedIn) this.status = 'signed-out'
      else if (this.status === 'signed-out') this.status = 'idle'
    } catch (err) {
      log.warn('account check failed', err)
    }
    return this.account
  }

  async signIn() {
    const result = await api().nitorelSignIn()
    if ('error' in result) {
      if (result.error !== 'cancelled') this.lastError = result.error
      return false
    }
    this.account = result
    this.status = 'idle'
    this.sync()
    return true
  }

  async signOut() {
    this.account = await api().nitorelSignOut()
    this.status = 'signed-out'
    this.lastSyncAt = null
  }

  private loadState(account: string): State {
    try {
      const s = JSON.parse(localStorage.getItem(STATE_KEY) ?? 'null') as State | null
      if (s && s.account === account) return { ...s, unlinked: s.unlinked ?? [] }
    } catch {}
    // Another account (or none yet): start fresh, nothing from the old account is reused.
    return { account, entries: {}, unlinked: [] }
  }

  private saveState(state: State) {
    localStorage.setItem(STATE_KEY, JSON.stringify(state))
  }

  private async call(req: SyncReq, ok: number[] = [200]): Promise<SyncAnswer> {
    const answer = await api().nitorelSync(req)
    if (!ok.includes(answer.status)) throw new HttpStatusError(answer.status)
    return answer
  }

  private async remoteFiles(): Promise<Map<string, string>> {
    const files = new Map<string, string>()
    let cursor: string | undefined
    do {
      const page = await this.call({ method: 'GET', endpoint: 'files', cursor })
      const data = JSON.parse(page.body) as {
        files: { path: string; etag: string }[]
        cursor: string | null
      }
      for (const f of data.files) files.set(f.path, f.etag)
      cursor = data.cursor ?? undefined
    } while (cursor)
    return files
  }

  /** Every Surf note with the vault path it belongs to. */
  private async localNotes() {
    await this.notebooks.loadNotebooks()
    const folderOf = new Map<string, string>()
    for (const nb of this.notebooks.sortedNotebooks) {
      const notes = await this.notebooks.fetchNoteResourcesFromNotebook(nb.id)
      for (const n of notes) {
        if (!folderOf.has(n.id)) folderOf.set(n.id, safeName(nb.nameValue, 'Defter'))
      }
    }
    const notes = (await this.resources.listAllResourcesByTags([
      SearchResourceTags.ResourceType(ResourceTypes.DOCUMENT_SPACE_NOTE),
      SearchResourceTags.Deleted(false),
      SearchResourceTags.NotExists(ResourceTagsBuiltInKeys.SILENT),
      SearchResourceTags.NotExists(ResourceTagsBuiltInKeys.EMPTY_RESOURCE)
    ])) as ResourceNote[]
    return notes
      .filter((n) => n.type === ResourceTypes.DOCUMENT_SPACE_NOTE)
      .map((note) => ({
        note,
        folder: folderOf.get(note.id) ?? DRAFTS,
        title: safeName(note.metadata?.name ?? '', 'Adsız not')
      }))
  }

  private async markdownOf(note: ResourceNote): Promise<string> {
    const html = (await note.getContent(true)) as unknown as { subscribe: Function }
    let value = ''
    html.subscribe((v: string) => (value = v ?? ''))()
    return (await htmlToMarkdown(value, true)).trim() + '\n'
  }

  /** Writes vault Markdown into a Surf note; returns the hash of what Surf now holds. */
  private async importInto(note: ResourceNote, markdown: string): Promise<string> {
    await note.updateContent(await markdownToHtml(markdown))
    return sha(await this.markdownOf(note))
  }

  private async notebookIdFor(name: string): Promise<string> {
    const found = this.notebooks.sortedNotebooks.find((nb) => nb.nameValue === name)
    if (found) return found.id
    const created = await this.notebooks.createNotebook({ name, pinned: false })
    return created.id
  }

  async sync(): Promise<void> {
    if (this.running) return
    const account = await this.refreshAccount()
    if (!account.signedIn) return
    this.running = true
    this.status = 'syncing'
    let conflicts = 0
    try {
      const state = this.loadState(account.email || account.name)
      const remote = await this.remoteFiles()
      const locals = await this.localNotes()
      const localIds = new Set(locals.map((l) => l.note.id))
      const taken = new Set<string>(Object.values(state.entries).map((e) => e.path))
      const now = new Date()

      const freePath = (folder: string, title: string) => {
        let i = 1
        let p = `${ROOT}/${folder}/${title}.md`
        while (taken.has(p) || remote.has(p)) p = `${ROOT}/${folder}/${title} (${++i}).md`
        taken.add(p)
        return p
      }

      // 1. Notes deleted in Surf.
      for (const [id, entry] of Object.entries(state.entries)) {
        if (localIds.has(id)) continue
        // Missing from the listing is not proof (a note emptied by the user is filtered out):
        // only a note the store no longer holds, or holds as deleted, counts as deleted.
        const stored = await this.resources.getResource(id).catch(() => null)
        if (stored && !stored.deleted) continue
        const etag = remote.get(entry.path)
        if (etag && etag === entry.etag) {
          await this.call(
            { method: 'DELETE', endpoint: 'file', path: entry.path, ifMatch: etag },
            [200, 204, 404, 412]
          )
          remote.delete(entry.path)
        }
        // Edited in the vault meanwhile: the file stays and is imported again below.
        delete state.entries[id]
        taken.delete(entry.path)
      }

      // 2. Surf notes.
      for (const { note, folder, title } of locals) {
        if (state.unlinked.includes(note.id)) continue
        const md = await this.markdownOf(note)
        if (new TextEncoder().encode(md).length > MAX_BYTES) {
          log.warn('note too large for sync, skipped', note.id)
          continue
        }
        const hash = await sha(md)
        const entry = state.entries[note.id]

        if (!entry) {
          const path = freePath(folder, title)
          const put = await this.call(
            { method: 'PUT', endpoint: 'file', path, body: md, ifNoneMatch: '*' },
            [200, 201, 412]
          )
          if (put.status === 412 || !put.etag) continue
          state.entries[note.id] = { path, etag: put.etag, hash }
          remote.set(path, put.etag)
          continue
        }

        const remoteEtag = remote.get(entry.path)
        const localChanged = hash !== entry.hash

        if (!remoteEtag) {
          if (!localChanged) {
            state.unlinked.push(note.id)
            delete state.entries[note.id]
            taken.delete(entry.path)
            continue
          }
          const put = await this.call(
            { method: 'PUT', endpoint: 'file', path: entry.path, body: md, ifNoneMatch: '*' },
            [200, 201, 412]
          )
          if (put.etag) state.entries[note.id] = { ...entry, etag: put.etag, hash }
          continue
        }

        const remoteChanged = remoteEtag !== entry.etag

        if (localChanged && !remoteChanged) {
          const put = await this.call(
            { method: 'PUT', endpoint: 'file', path: entry.path, body: md, ifMatch: entry.etag },
            [200, 201, 412]
          )
          if (put.status === 412 || !put.etag) continue // changed meanwhile: next run decides
          state.entries[note.id] = { ...entry, etag: put.etag, hash }
          remote.set(entry.path, put.etag)
        } else if (remoteChanged) {
          if (localChanged) {
            conflicts++
            await this.call(
              {
                method: 'PUT',
                endpoint: 'file',
                path: conflictPath(entry.path, now),
                body: md,
                ifNoneMatch: '*'
              },
              [200, 201, 412]
            )
          }
          const got = await this.call({ method: 'GET', endpoint: 'file', path: entry.path }, [
            200,
            404
          ])
          if (got.status === 404 || !got.etag) continue
          const newHash = await this.importInto(note, got.body)
          state.entries[note.id] = { ...entry, etag: got.etag, hash: newHash }
        }

        // Renamed or moved in Surf: move the vault file once both sides agree.
        const wanted = `${ROOT}/${folder}/${title}.md`
        const current = state.entries[note.id]
        const base = current.path.replace(/ \(\d+\)\.md$/, '.md')
        if (base !== wanted && remote.get(current.path) === current.etag) {
          const path = freePath(folder, title)
          const put = await this.call(
            { method: 'PUT', endpoint: 'file', path, body: md, ifNoneMatch: '*' },
            [200, 201, 412]
          )
          if (put.etag) {
            await this.call(
              { method: 'DELETE', endpoint: 'file', path: current.path, ifMatch: current.etag },
              [200, 204, 404, 412]
            )
            taken.delete(current.path)
            remote.delete(current.path)
            remote.set(path, put.etag)
            state.entries[note.id] = { path, etag: put.etag, hash: current.hash }
          }
        }
      }

      // 3. New vault files under Surf/.
      const known = new Set(Object.values(state.entries).map((e) => e.path))
      for (const [path, etag] of remote) {
        if (known.has(path) || path.includes(' (çakışma Surf ')) continue
        const parsed = parseVaultPath(path)
        if (!parsed) continue
        const got = await this.call({ method: 'GET', endpoint: 'file', path }, [200, 404])
        if (got.status === 404) continue
        const note = await this.resources.createResourceNote(
          await markdownToHtml(got.body),
          { name: parsed.title },
          undefined,
          false
        )
        if (parsed.notebook) {
          await this.notebooks.addResourcesToNotebook(
            await this.notebookIdFor(parsed.notebook),
            [note.id]
          )
        }
        state.entries[note.id] = {
          path,
          etag: got.etag ?? etag,
          hash: await sha(await this.markdownOf(note))
        }
      }

      this.saveState(state)
      this.conflicts = conflicts
      this.lastSyncAt = Date.now()
      this.lastError = null
      this.status = conflicts > 0 ? 'conflict' : 'ok'
    } catch (err) {
      const status = err instanceof HttpStatusError ? err.status : -1
      this.status =
        status === 401
          ? 'signed-out'
          : status === 402
            ? 'pro-required'
            : status === 0 || status === 503
              ? 'offline'
              : 'error'
      if (status === 401) await this.refreshAccount()
      this.lastError = String((err as Error)?.message ?? err)
      log.warn('sync failed', err)
    } finally {
      this.running = false
    }
  }
}

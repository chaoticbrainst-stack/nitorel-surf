type DownloadProtectionState = {
  state: string
  canResume?: boolean
  isPaused?: boolean
}

/** UI visibility is irrelevant to protection, including silent downloads. */
export function hasPendingDownload(
  downloads: Iterable<DownloadProtectionState>,
  pendingInterceptors: number
): boolean {
  if (pendingInterceptors > 0) return true
  for (const download of downloads) {
    if (download.state === 'completed' || download.state === 'cancelled') continue
    // Treat idle, interrupted, paused and unknown states conservatively.
    return true
  }
  return false
}

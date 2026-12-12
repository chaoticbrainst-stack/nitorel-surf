export type PreviewReclaimState = {
  memorySaver: boolean
  hasActiveView: boolean
  isActive: boolean
  isTab: boolean
  isProtected: boolean
}

/** Reclaim only expendable UI images, never a live page or its state. */
export function canReclaimPreview(state: PreviewReclaimState): boolean {
  return state.memorySaver && state.hasActiveView && state.isTab &&
    !state.isActive && !state.isProtected
}

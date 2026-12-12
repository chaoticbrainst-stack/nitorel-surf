const editEvents = ['beforeinput', 'input', 'change'] as const

/**
 * Positive-only edit evidence. No field names, values, targets or text are read.
 * A missing event must never be interpreted as proof that a document is clean.
 */
export function observeFormActivity(target: EventTarget, report: () => void): void {
  let reported = false
  const onEdit = (event: Event) => {
    if (reported || !event.isTrusted) return
    reported = true
    for (const type of editEvents) target.removeEventListener(type, onEdit, true)
    report()
  }

  for (const type of editEvents) {
    target.addEventListener(type, onEdit, { capture: true, passive: true })
  }
}

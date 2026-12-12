type Decision = { cancel?: boolean; redirectURL?: string }
type Handler<T> = (details: T, reply: (decision: Decision) => void) => void

/** A later hook may never undo a denial. Await asynchronous callbacks too.
 * First redirect is retained unless another hook denies the request.
 */
export async function runBeforeRequestPolicy<T>(
  details: T,
  handlers: readonly Handler<T>[],
  timeoutMs = 5000
): Promise<Decision> {
  let redirectURL: string | undefined
  for (const handler of handlers) {
    const decision = await new Promise<Decision>((resolve) => {
      let settled = false
      const finish = (value: Decision) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(value)
      }
      const timer = setTimeout(() => finish({ cancel: true }), timeoutMs)
      try {
        handler(details, (value) => finish(value && typeof value === 'object' ? value : { cancel: true }))
      } catch {
        finish({ cancel: true })
      }
    })
    if (decision.cancel) return { cancel: true }
    if (!redirectURL && decision.redirectURL) redirectURL = decision.redirectURL
  }
  return redirectURL ? { redirectURL } : {}
}

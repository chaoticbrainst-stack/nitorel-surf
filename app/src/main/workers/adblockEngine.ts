import { parentPort } from 'worker_threads'
import { FiltersEngine } from '@ghostery/adblocker'

/*
 * Downloads and parses the ad filter lists off the main thread. Parsing them on the main
 * process froze it for ~0.6 s, which held back the first window on a fresh profile (and
 * on every launch that refreshed the lists). The main process only deserializes the result.
 */
FiltersEngine.fromPrebuiltAdsOnly(globalThis.fetch as any)
  .then((engine) => {
    const data = engine.serialize()
    parentPort?.postMessage({ data }, [data.buffer as ArrayBuffer])
  })
  .catch((err) => parentPort?.postMessage({ error: String(err) }))

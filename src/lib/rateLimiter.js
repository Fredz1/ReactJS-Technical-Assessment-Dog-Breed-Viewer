const RATE_MAX = 5
const RATE_PER_MS = 1000
const CONCURRENCY = 2

let running = 0
let timestamps = []
const queue = []

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function tick() {
  if (!queue.length) return

  const now = Date.now()
  const cutoff = now - RATE_PER_MS
  // prune old timestamps
  timestamps = timestamps.filter((t) => t > cutoff)

  if (running >= CONCURRENCY) return

  if (timestamps.length >= RATE_MAX) {
    // wait until a token expires
    const wait = timestamps[0] - cutoff + 1
    setTimeout(tick, wait)
    return
  }

  const job = queue.shift()

  // if aborted before starting
  if (job.signal && job.signal.aborted) {
    job.reject(new DOMException('Aborted', 'AbortError'))
    // continue scheduling
    setTimeout(tick, 0)
    return
  }

  running++
  timestamps.push(now)

  // run the job
  Promise.resolve()
    .then(job.fn)
    .then((res) => {
      running--
      setTimeout(tick, 0)
      job.resolve(res)
    })
    .catch((err) => {
      running--
      setTimeout(tick, 0)
      job.reject(err)
    })
}

function schedule(fn, { signal } = {}) {
  return new Promise((resolve, reject) => {
    queue.push({ fn, resolve, reject, signal })
    tick()
  })
}

// Core fetch with retry/backoff + 429 support
async function fetchWithRetry(url, options = {}, retry = { attempts: 3, baseMs: 300 }) {
  const attempts = retry.attempts ?? 3
  const baseMs = retry.baseMs ?? 300
  let lastErr

  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await schedule(() => fetch(url, options), { signal: options.signal })

      // Handle 429 Too Many Requests
      if (res.status === 429) {
        const retryAfter = res.headers.get('Retry-After')
        const waitMs = retryAfter ? Number(retryAfter) * 1000 : Math.pow(2, i - 1) * baseMs + Math.random() * 100
        await sleep(waitMs)
        continue
      }

      // Retry some 5xx
      if (!res.ok && res.status >= 500 && res.status <= 599) {
        const waitMs = Math.pow(2, i - 1) * baseMs + Math.random() * 100
        await sleep(waitMs)
        continue
      }

      return res
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      lastErr = err
      if (i === attempts) break
      const waitMs = Math.pow(2, i - 1) * baseMs + Math.random() * 100
      await sleep(waitMs)
    }
  }

  throw lastErr ?? new Error('Request failed after retries')
}

// public API
export async function request(url, options = {}) {
  return fetchWithRetry(url, options, { attempts: 3, baseMs: 300 })
}

// optional: tweak limits at runtime if you want
export function setRateLimits({ max = RATE_MAX, perMs = RATE_PER_MS, concurrency = CONCURRENCY } = {}) {
  if (typeof max === 'number') globalThis.__rate_max = max
  if (typeof perMs === 'number') globalThis.__rate_per_ms = perMs
  if (typeof concurrency === 'number') globalThis.__rate_concurrency = concurrency
}
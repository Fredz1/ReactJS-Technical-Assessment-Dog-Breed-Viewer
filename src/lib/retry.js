export async function retry (fn, opts) {
  const { maxAttempts = 3, baseMs = 300 } = opts
  let lastErr
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // @ts-expect-error allow Response passthrough
      const res = await fn()
      if (res && typeof res === 'object' && 'status' in (res) && (res).status === 429) {
        throw new Error('HTTP 429: Too Many Requests')
      }
      return res
    } catch (err) {
      lastErr = err
      if (attempt === maxAttempts) break
      const jitter = Math.random() * 100
      const delay = Math.pow(2, attempt - 1) * baseMs + jitter
      await new Promise((r) => setTimeout(r, delay))
    }
  }
  throw lastErr
}
export const norm = (s = '') =>
  s .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s:-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

// Levenshtein distance 
export const lev = (a = '', b = '') => {
  if (a === b) return 0
  a = norm(a); b = norm(b)
  const n = a.length, m = b.length
  if (!n || !m) return Math.max(n, m)
  // eslint-disable-next-line no-unused-vars
  const dp = Array.from({ length: n + 1 }, (_, i) => new Array(m + 1).fill(0))
  for (let i = 0; i <= n; i++) dp[i][0] = i
  for (let j = 0; j <= m; j++) dp[0][j] = j
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,      // deletion
        dp[i][j - 1] + 1,      // insertion
        dp[i - 1][j - 1] + cost // substitution
      )
    }
  }
  return dp[n][m]
}

// Suggest the best matching breeds.
export function spellSuggest(breeds = [], q = '', maxDistance = 2, limit = 5) {
  const nq = norm(q)
  if (!nq) return []

  // Score by the best distance across labels
  const scored = breeds.map(b => {
    const L = norm(b.label)
    const K = norm(b.key)
    const tokens = [...L.split(/[\s·:-]+/), ...K.split(/[\s:-]+/)].filter(Boolean)
    const d = Math.min(
      lev(L, nq),
      lev(K, nq),
      ...tokens.map(t => lev(t, nq))
    )
    return { ...b, _d: d }
  })

  return scored
    .filter(b => b._d <= maxDistance)
    .sort((a, b) => a._d - b._d || a.label.localeCompare(b.label))
    .slice(0, limit)
}
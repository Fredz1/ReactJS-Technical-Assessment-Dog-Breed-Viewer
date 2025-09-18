import { retry } from '../lib/retry'

const BASE = 'https://dog.ceo/api'

export async function fetchBreedsApi(signal) {
  const res = await retry(() => fetch(`${BASE}/breeds/list/all`, { signal }), { maxAttempts: 3 })

  if (!res.ok) throw new Error(`Failed to fetch breeds (HTTP ${res.status})`)
  
  const data = await res.json()

  if (data.status !== 'success') throw new Error('API returned non-success for breeds')

  const options = Object.entries(data.message).flatMap(([breed, subs]) => {
    if (!subs || subs.length === 0) return [{ key: breed, label: cap(breed) }]
    
    return subs.map((sub) => ({ key: `${breed}:${sub}`, label: `${cap(breed)} · ${cap(sub)}` }))
  })

  options.sort((a, b) => a.label.localeCompare(b.label))

  return options
}

export async function fetchImagesApi(key, signal) {
  const [breed, sub] = key.split(':')
  const url = sub ? `${BASE}/breed/${breed}/${sub}/images/random/3`
                  : `${BASE}/breed/${breed}/images/random/3`
  
  const res = await retry(() => fetch(url, { signal }), { maxAttempts: 3 })

  if (!res.ok) throw new Error(`Failed to fetch images (HTTP ${res.status})`)
  
  const data = await res.json()

  if (data.status !== 'success') throw new Error('API returned non-success for images')
  
  return data.message
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
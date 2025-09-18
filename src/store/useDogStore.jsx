import { create } from 'zustand'
import { request } from '../lib/rateLimiter'

const BASE = 'https://dog.ceo/api'
const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)

const flattenBreeds = (message) =>
  Object.entries(message)
    .flatMap(([breed, subs]) => (Array.isArray(subs) && subs.length
      ? subs.map((sub) => ({ key: `${breed}:${sub}`, label: `${cap(breed)} · ${cap(sub)}` }))
      : [{ key: breed, label: cap(breed) }]))
    .sort((a, b) => a.label.localeCompare(b.label))

const nice = (e) => (typeof e?.message === 'string' ? e.message : 'Something went wrong. Please try again.')

let imagesAbort = null

export const useDogStore = create((set, get) => ({
  breeds: [],
  images: [],

  loadingBreeds: false,
  breedsError: null,
  loadingImages: false,
  imagesError: null,

  selectedKey: null,

  setSelectedKey: (k) => set({ selectedKey: k, imagesError: null }),

  fetchBreeds: async () => {
    const { loadingBreeds } = get()
    if (loadingBreeds) return
    set({ loadingBreeds: true, breedsError: null })
    try {
      const res = await request(`${BASE}/breeds/list/all`)
      if (!res.ok) throw new Error(`Failed to fetch breeds (HTTP ${res.status})`)
      const data = await res.json()
      if (data.status !== 'success') throw new Error('API returned non-success for breeds')
      set({ breeds: flattenBreeds(data.message) })
    } catch (e) {
      set({ breedsError: nice(e) })
    } finally {
      set({ loadingBreeds: false })
    }
  },

  fetchImages: async (key) => {
    if (!key) return
    if (imagesAbort) imagesAbort.abort()
    imagesAbort = new AbortController()

    set({ loadingImages: true, imagesError: null })
    try {
      const [breed, sub] = String(key).split(':')
      const url = sub
        ? `${BASE}/breed/${breed}/${sub}/images/random/3`
        : `${BASE}/breed/${breed}/images/random/3`

      const res = await request(url, { signal: imagesAbort.signal })
      if (!res.ok) throw new Error(`Failed to fetch images (HTTP ${res.status})`)
      const data = await res.json()
      if (data.status !== 'success') throw new Error('API returned non-success for images')

      set({ images: data.message })
    } catch (e) {
      if (e?.name === 'AbortError') return
      set({ imagesError: nice(e), images: [] })
    } finally {
      set({ loadingImages: false })
    }
  },
}))
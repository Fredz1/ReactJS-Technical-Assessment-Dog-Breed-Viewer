import { useEffect, useMemo, useRef, useState } from 'react'
import { useDogStore } from './store/useDogStore'
import BreedPicker from './components/BreedPicker'
import ImageGallery from './components/ImageGallery'
import SpellingHint from './components/SpellingHint'
import { spellSuggest, norm } from './lib/spell'

function App() {
  const breeds         = useDogStore(s => s.breeds)
  const loadingBreeds  = useDogStore(s => s.loadingBreeds)
  const breedsError    = useDogStore(s => s.breedsError)
  const selectedKey    = useDogStore(s => s.selectedKey)
  const setSelectedKey = useDogStore(s => s.setSelectedKey)
  const fetchBreeds    = useDogStore(s => s.fetchBreeds)

  const [query, setQuery] = useState('')

  const did = useRef(false)
  useEffect(() => {
    if (did.current) return
    did.current = true
    fetchBreeds()
  }, [fetchBreeds])

  // 1) normal substring filter (fast path)
  const { filtered, suggestions } = useMemo(() => {
    const list = Array.isArray(breeds) ? breeds : []
    const q = norm(query.trim())
    if (!q) return { filtered: list, suggestions: [] }

    const sub = list.filter(b => {
      const L = norm(b.label)
      const K = norm(b.key)
      return L.includes(q) || K.includes(q)
    })
    if (sub.length) return { filtered: sub, suggestions: [] }

    // typo suggestions
    const sugg = spellSuggest(list, q, 2, 5) 
    return { filtered: [], suggestions: sugg }
  }, [breeds, query])

  const pickSuggestion = (s) => {
    setQuery(s.label)
    setSelectedKey(s.key)
  }

  return (
    <div className="max-w-4xl mx-auto p-6 text-gray-100">
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-1 text-center">Dog Breed Viewer</h1>
        <p className="text-gray-400 text-center">Browse breeds and view random photos.</p>
      </header>

      <section className="bg-gray-800 rounded-xl p-4 mb-6">
        <div className="mb-2">
          <label htmlFor="breedSearch" className="text-sm text-gray-400">Search breeds</label>
          <input
            id="breedSearch"
            placeholder={`Type to filter (e.g. "bulldog" — typos are ok)`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full mt-1 p-2 rounded-lg bg-gray-900 border border-gray-700 text-gray-100"
          />
          {/* Show suggestions when nothing matches */}
          {query.trim() && filtered.length === 0 && (
            <SpellingHint suggestions={suggestions} onPick={pickSuggestion} />
          )}
        </div>

        {loadingBreeds && <div className="text-blue-400">Loading breed list…</div>}
        {breedsError && (
          <div className="bg-red-900/40 border border-red-700 p-2 rounded text-red-300">
            {breedsError}
          </div>
        )}

        <BreedPicker
          disabled={loadingBreeds || !!breedsError}
          options={filtered.length ? filtered : breeds}
          value={selectedKey}
          onChange={setSelectedKey}
        />
      </section>

      <ImageGallery />

      <footer className="mt-8 text-gray-500 text-sm">
        Built by <a href="https://www.fredmadethis.co.za" className="text-blue-400">FredMadeThis</a>.
      </footer>
    </div>
  )
}

export default App
import { useEffect } from 'react'
import { useDogStore } from '../store/useDogStore'

export default function ImageGallery() {
  const { selectedKey, images, loadingImages, imagesError, fetchImages } = useDogStore()

  useEffect(() => {
    if (selectedKey) fetchImages(selectedKey)
  }, [selectedKey, fetchImages])

  if (!selectedKey) return <div className="text-gray-400">Pick a breed to see photos.</div>

  return (
    <section>
      <div className="flex items-center gap-3 mb-3">
        <h2 className="text-xl font-semibold">Photos</h2>
        {loadingImages && <span className="text-blue-400">Loading images…</span>}
      </div>

      {imagesError && <div className="bg-red-900/40 border border-red-700 p-2 rounded text-red-300">{imagesError}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {images.map((src, i) => (
          <figure key={src + i} className="overflow-hidden rounded-lg border border-gray-700">
            <img src={src} alt={`Dog photo ${i + 1}`} className="w-full h-60 object-cover" loading="lazy" />
          </figure>
        ))}
      </div>
    </section>
  )
}
export default function SpellingHint({ suggestions = [], onPick }) {
  if (!suggestions?.length) return null
  return (
    <div className="mt-1 text-sm">
      <span className="text-gray-400">Did you mean:</span>{' '}
      {suggestions.map((s, i) => (
        <button
          key={s.key}
          type="button"
          onClick={() => onPick?.(s)}
          className="inline-flex items-center rounded-full border border-gray-700 bg-gray-900 px-2.5 py-0.5 text-blue-300 hover:text-blue-200 hover:border-blue-400 ml-1"
        >
          {s.label}{i < suggestions.length - 1 ? ',' : ''}
        </button>
      ))}
      <span className="text-gray-400">?</span>
    </div>
  )
}
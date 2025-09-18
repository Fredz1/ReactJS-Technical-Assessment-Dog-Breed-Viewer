import { memo } from 'react'

function BreedPicker({ options = [], value, onChange, disabled }) {
  const list = Array.isArray(options) ? options : []

  return (
    <div>
      <label htmlFor="breedPicker" className="text-sm text-gray-400">Select a breed</label>
      <select
        id="breedPicker"
        disabled={disabled}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="w-full mt-1 p-2 rounded-lg bg-gray-900 border border-gray-700 text-gray-100"
      >
        <option value="">— Pick a breed —</option>
        {list.map((opt) => (
          <option key={opt.key} value={opt.key}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default memo(BreedPicker)
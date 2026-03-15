import { useEffect, useMemo, useRef, useState } from 'react'

const MIN_QUERY_LENGTH = 2
const DEBOUNCE_MS = 350
const MAX_SUGGESTIONS = 5

const extractPrimaryLocation = (place) => {
  const address = place?.address || {}
  return (
    address.city ||
    address.town ||
    address.village ||
    address.county ||
    address.state_district ||
    address.state ||
    place?.display_name ||
    ''
  )
}

const LocationSearch = ({
  label,
  placeholder = 'Enter location',
  value,
  onChange,
  onSelect,
  required = false,
  name,
  className = '',
}) => {
  const [query, setQuery] = useState(value || '')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef = useRef(null)

  useEffect(() => {
    setQuery(value || '')
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  useEffect(() => {
    if (query.trim().length < MIN_QUERY_LENGTH) {
      setSuggestions([])
      setShowDropdown(false)
      setLoading(false)
      setActiveIndex(-1)
      return undefined
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)

      try {
        const params = new URLSearchParams({
          q: query.trim(),
          format: 'json',
          addressdetails: '1',
          limit: String(MAX_SUGGESTIONS),
        })

        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
          signal: controller.signal,
          headers: {
            'Accept-Language': 'en',
          },
        })

        if (!response.ok) {
          throw new Error('Failed to fetch location suggestions')
        }

        const data = await response.json()
        setSuggestions(Array.isArray(data) ? data.slice(0, MAX_SUGGESTIONS) : [])
        setShowDropdown(true)
        setActiveIndex(-1)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setSuggestions([])
          setShowDropdown(false)
        }
      } finally {
        setLoading(false)
      }
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const shouldShowResults = useMemo(
    () => query.trim().length >= MIN_QUERY_LENGTH && (showDropdown || loading),
    [query, showDropdown, loading]
  )

  const selectSuggestion = (place) => {
    setQuery(place.display_name)
    onChange?.(place.display_name)
    onSelect?.(place)
    setSuggestions([])
    setShowDropdown(false)
    setActiveIndex(-1)
  }

  const handleInputChange = (event) => {
    const nextValue = event.target.value
    setQuery(nextValue)
    onChange?.(nextValue)
    setShowDropdown(true)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event) => {
    if (!suggestions.length) {
      if (event.key === 'Escape') {
        setShowDropdown(false)
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev >= suggestions.length - 1 ? 0 : prev + 1))
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1))
    }

    if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault()
      selectSuggestion(suggestions[activeIndex])
    }

    if (event.key === 'Escape') {
      setShowDropdown(false)
    }
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>}

      <input
        type="text"
        name={name}
        value={query}
        onChange={handleInputChange}
        onFocus={() => {
          if (query.trim().length >= MIN_QUERY_LENGTH) {
            setShowDropdown(true)
          }
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 pr-10 text-sm text-slate-900 outline-none focus:border-blue-500"
      />

      {loading && (
        <span className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
      )}

      {shouldShowResults && (
        <div className="absolute z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {!loading && suggestions.length === 0 && (
            <p className="px-3 py-2 text-sm text-slate-500">No locations found</p>
          )}

          {suggestions.map((place, index) => (
            <button
              type="button"
              key={`${place.place_id}-${index}`}
              onClick={() => selectSuggestion(place)}
              className={`block w-full px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-blue-50 ${
                index === activeIndex ? 'bg-blue-50 text-slate-900' : ''
              }`}
            >
              {place.display_name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export { extractPrimaryLocation }
export default LocationSearch
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { pickup_citys } from '../assets/assets'

const SearchBar = () => {
  const navigate = useNavigate()
  const [location, setLocation] = useState('')
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')

  const today = useMemo(() => new Date().toISOString().split('T')[0], [])

  const onSubmit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (location) params.set('location', location)
    if (pickupDate) params.set('pickupDate', pickupDate)
    if (returnDate) params.set('returnDate', returnDate)
    navigate(`/cars?${params.toString()}`)
  }

  return (
    <form onSubmit={onSubmit} className="glass mt-8 rounded-2xl border border-(--border-color) p-4 shadow-lg sm:p-6">
      <div className="grid gap-3 md:grid-cols-4">
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="rounded-xl border border-(--border-color) bg-(--surface-color) px-3 py-3 text-sm text-(--text-color) outline-none focus:border-blue-500"
        >
          <option value="">Any city</option>
          {pickup_citys.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        <input
          type="date"
          min={today}
          value={pickupDate}
          onChange={(e) => setPickupDate(e.target.value)}
          className="rounded-xl border border-(--border-color) bg-(--surface-color) px-3 py-3 text-sm text-(--text-color) outline-none focus:border-blue-500"
        />
        <input
          type="date"
          min={pickupDate || today}
          value={returnDate}
          onChange={(e) => setReturnDate(e.target.value)}
          className="rounded-xl border border-(--border-color) bg-(--surface-color) px-3 py-3 text-sm text-(--text-color) outline-none focus:border-blue-500"
        />
        <button type="submit" className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700">
          Search Cars
        </button>
      </div>
    </form>
  )
}

export default SearchBar
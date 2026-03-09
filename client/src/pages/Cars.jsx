import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Carcard from '../components/Carcard'
import Loader from '../components/Loader'
import Pagination from '../components/Pagination'
import { getCars } from '../services/carService'

const Cars = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 })

  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || '',
    fuelType: searchParams.get('fuelType') || '',
    transmission: searchParams.get('transmission') || '',
    seats: searchParams.get('seats') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    page: Number(searchParams.get('page') || 1),
  })

  useEffect(() => {
    const fetchCars = async () => {
      setLoading(true)
      setError('')

      try {
        const query = {}
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== '' && value !== null && typeof value !== 'undefined') {
            query[key] = value
          }
        })

        const params = new URLSearchParams()
        Object.entries(query).forEach(([key, value]) => params.set(key, String(value)))
        setSearchParams(params)

        const response = await getCars(query)
        setCars(response.data)
        setPagination({
          page: response.pagination.page,
          totalPages: response.pagination.totalPages,
        })
      } catch (apiError) {
        setError(apiError.friendlyMessage || 'Failed to load cars')
      } finally {
        setLoading(false)
      }
    }

    fetchCars()
  }, [filters, setSearchParams])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }))
  }

  const onPageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }))
  }

  const resetFilters = () => {
    setFilters({
      location: '',
      category: '',
      fuelType: '',
      transmission: '',
      seats: '',
      minPrice: '',
      maxPrice: '',
      page: 1,
    })
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-slate-900">Browse Cars</h1>
        <p className="mt-1 text-sm text-slate-600">Filter by city, fuel type, transmission, seats and budget.</p>
      </header>

      <div className="glass grid gap-3 rounded-2xl border border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="Location"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          name="category"
          value={filters.category}
          onChange={handleChange}
          placeholder="Category"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <select name="fuelType" value={filters.fuelType} onChange={handleChange} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option value="">Fuel Type</option>
          <option value="Petrol">Petrol</option>
          <option value="Diesel">Diesel</option>
          <option value="Electric">Electric</option>
          <option value="Hybrid">Hybrid</option>
        </select>
        <select
          name="transmission"
          value={filters.transmission}
          onChange={handleChange}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="">Transmission</option>
          <option value="Manual">Manual</option>
          <option value="Automatic">Automatic</option>
        </select>
        <input
          name="seats"
          value={filters.seats}
          onChange={handleChange}
          placeholder="Seats"
          type="number"
          min="1"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          name="minPrice"
          value={filters.minPrice}
          onChange={handleChange}
          placeholder="Min price"
          type="number"
          min="0"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          name="maxPrice"
          value={filters.maxPrice}
          onChange={handleChange}
          placeholder="Max price"
          type="number"
          min="0"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <button type="button" onClick={resetFilters} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">
          Reset
        </button>
      </div>

      {loading && <Loader text="Loading cars" />}
      {!loading && error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {!loading && !error && cars.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">No cars match your filters.</div>
      )}

      {!loading && !error && cars.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => (
              <Carcard key={car._id} car={car} />
            ))}
          </div>
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={onPageChange} />
        </>
      )}
    </section>
  )
}

export default Cars
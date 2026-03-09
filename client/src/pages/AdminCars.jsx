import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { createCar, deleteCar, getCars, toggleCarAvailability, updateCar } from '../services/carService'

const initialForm = {
  brand: '',
  model: '',
  category: '',
  pricePerDay: '',
  seats: '',
  fuelType: '',
  transmission: '',
  location: '',
  description: '',
  isAvailable: true,
  image: '/dummy-cars/Toyota_Innova_Crysta.avif',
}

const AdminCars = () => {
  const [cars, setCars] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingCarId, setEditingCarId] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fetchCars = async () => {
    setLoading(true)
    try {
      const response = await getCars({ limit: 50 })
      setCars(response.data)
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to load cars')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCars()
  }, [])

  const resetForm = () => {
    setEditingCarId('')
    setForm(initialForm)
  }

  const handleFormChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const normalizePayload = () => ({
    brand: form.brand,
    model: form.model,
    category: form.category,
    pricePerDay: Number(form.pricePerDay),
    seats: Number(form.seats),
    fuelType: form.fuelType,
    transmission: form.transmission,
    location: form.location,
    description: form.description,
    image: form.image,
    isAvailable: form.isAvailable,
  })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const payload = normalizePayload()
      if (editingCarId) {
        await updateCar(editingCarId, payload)
      } else {
        await createCar(payload)
      }

      resetForm()
      await fetchCars()
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to save car')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (car) => {
    setEditingCarId(car._id)
    setForm({
      brand: car.brand,
      model: car.model,
      category: car.category,
      pricePerDay: String(car.pricePerDay),
      seats: String(car.seats),
      fuelType: car.fuelType,
      transmission: car.transmission,
      location: car.location,
      description: car.description || '',
      isAvailable: car.isAvailable,
      image: car.image,
    })
  }

  const handleDelete = async (id) => {
    try {
      await deleteCar(id)
      await fetchCars()
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to delete car')
    }
  }

  const handleToggleAvailability = async (id) => {
    try {
      await toggleCarAvailability(id)
      await fetchCars()
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to update availability')
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-slate-900">Manage Cars</h1>
        <p className="mt-1 text-sm text-slate-600">Add, edit, delete and toggle car availability.</p>
      </header>

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <input name="brand" value={form.brand} onChange={handleFormChange} placeholder="Brand" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input name="model" value={form.model} onChange={handleFormChange} placeholder="Model" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input name="category" value={form.category} onChange={handleFormChange} placeholder="Category" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input name="location" value={form.location} onChange={handleFormChange} placeholder="Location" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input
          type="number"
          min="1"
          name="pricePerDay"
          value={form.pricePerDay}
          onChange={handleFormChange}
          placeholder="Price per day"
          required
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <input type="number" min="1" name="seats" value={form.seats} onChange={handleFormChange} placeholder="Seats" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input name="fuelType" value={form.fuelType} onChange={handleFormChange} placeholder="Fuel type" required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input
          name="transmission"
          value={form.transmission}
          onChange={handleFormChange}
          placeholder="Transmission"
          required
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleFormChange}
          placeholder="Description"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
          rows="3"
        />
        <input
          name="image"
          value={form.image}
          onChange={handleFormChange}
          placeholder="Image path (e.g. /dummy-cars/Maruti_Swift.avif)"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
        />
        <p className="text-xs text-slate-500 sm:col-span-2">
          Use local paths from <code>/client/public/dummy-cars</code>. Example: <code>/dummy-cars/Hyundai_Creta_SUV.avif</code>
        </p>
        <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
          <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleFormChange} />
          Available for booking
        </label>
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" disabled={submitting} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
            {submitting ? 'Saving...' : editingCarId ? 'Update Car' : 'Add Car'}
          </button>
          {editingCarId && (
            <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <Loader text="Loading cars" />
      ) : (
        <div className="space-y-3">
          {cars.map((car) => (
            <article key={car._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {car.brand} {car.model}
                </h2>
                <p className="text-sm text-slate-600">
                  {car.location} • Rs {car.pricePerDay}/day • {car.isAvailable ? 'Available' : 'Unavailable'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => handleEdit(car)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleAvailability(car._id)}
                  className="rounded-lg border border-blue-300 px-3 py-2 text-xs font-semibold text-blue-700"
                >
                  Toggle Availability
                </button>
                <button type="button" onClick={() => handleDelete(car._id)} className="rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold text-red-700">
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AdminCars

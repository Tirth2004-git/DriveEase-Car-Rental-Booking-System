import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import { getCarById } from '../services/carService'

const CarDetails = () => {
  const { id } = useParams()
  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const response = await getCarById(id)
        setCar(response.data)
      } catch (apiError) {
        setError(apiError.friendlyMessage || 'Failed to load car details')
      } finally {
        setLoading(false)
      }
    }

    fetchCar()
  }, [id])

  if (loading) return <Loader text="Loading car details" />
  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
  if (!car) return <p className="rounded-xl border border-slate-200 bg-white p-4">Car not found.</p>

  const currency = import.meta.env.VITE_CURRENCY || 'Rs '

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="overflow-hidden rounded-3xl bg-slate-200">
        <img
          src={car.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
          alt={`${car.brand} ${car.model}`}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{car.category}</span>
        <h1 className="text-3xl font-black text-slate-900">
          {car.brand} {car.model}
        </h1>
        <p className="text-sm text-slate-600">{car.description || 'No description added yet.'}</p>

        <div className="grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
          <p>Location: <strong>{car.location}</strong></p>
          <p>Seats: <strong>{car.seats}</strong></p>
          <p>Fuel: <strong>{car.fuelType}</strong></p>
          <p>Transmission: <strong>{car.transmission}</strong></p>
          <p className="col-span-2 text-lg font-black text-slate-900">
            {currency}{car.pricePerDay} / day
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link to={`/booking/${car._id}`} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">
            Book This Car
          </Link>
          <Link to="/cars" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Back to Cars
          </Link>
        </div>
      </div>
    </section>
  )
}

export default CarDetails

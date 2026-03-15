import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Loader from '../components/Loader'
import { getCarById } from '../services/carService'

const BookingSummary = () => {
  const { carId } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const pickupDate = searchParams.get('pickupDate') || ''
  const returnDate = searchParams.get('returnDate') || ''
  const pickupLocation = searchParams.get('pickupLocation') || ''

  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const effectivePickupLocation = pickupLocation || car?.location || 'N/A'

  useEffect(() => {
    const loadCar = async () => {
      try {
        const response = await getCarById(carId)
        setCar(response.data)
      } catch (apiError) {
        setError(apiError.friendlyMessage || 'Unable to load car details')
      } finally {
        setLoading(false)
      }
    }

    loadCar()
  }, [carId])

  const summary = useMemo(() => {
    if (!car || !pickupDate || !returnDate) {
      return { totalDays: 0, totalAmount: 0 }
    }

    const start = new Date(pickupDate)
    const end = new Date(returnDate)
    const diffDays = Math.floor((end - start) / (24 * 60 * 60 * 1000))
    const totalDays = diffDays > 0 ? diffDays + 1 : 0

    if (totalDays <= 0) {
      return { totalDays: 0, totalAmount: 0 }
    }

    return {
      totalDays,
      totalAmount: totalDays * car.pricePerDay,
    }
  }, [car, pickupDate, returnDate])

  const handleContinue = () => {
    const params = new URLSearchParams({
      pickupDate,
      returnDate,
      pickupLocation: effectivePickupLocation,
    })

    navigate(`/booking/${carId}/payment?${params.toString()}`)
  }

  if (loading) return <Loader text="Loading booking summary" />

  if (!pickupDate || !returnDate) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p>Pickup location and rental dates are required to view booking summary.</p>
        <Link to={`/booking/${carId}`} className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white">
          Complete Booking Form
        </Link>
      </section>
    )
  }

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>

  if (!car || summary.totalDays <= 0) {
    return <p className="rounded-xl border border-slate-200 bg-white p-4">Invalid booking dates selected.</p>
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-black text-slate-900">Booking Summary</h1>
        <p className="mt-2 text-sm text-slate-600">Review your booking details before proceeding to fake payment authentication.</p>

        <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-2">
          <p>Car: <strong>{car.brand} {car.model}</strong></p>
          <p>Location: <strong>{car.location}</strong></p>
          <p>Pickup location: <strong>{effectivePickupLocation}</strong></p>
          <p>Pickup: <strong>{new Date(pickupDate).toLocaleDateString()}</strong></p>
          <p>Return: <strong>{new Date(returnDate).toLocaleDateString()}</strong></p>
          <p>Price per day: <strong>Rs {car.pricePerDay}</strong></p>
          <p>Total days: <strong>{summary.totalDays}</strong></p>
          <p className="sm:col-span-2 text-lg font-black text-slate-900">Total Amount: Rs {summary.totalAmount}</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleContinue}
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Continue to Payment
          </button>
          <Link to={`/booking/${carId}`} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Edit Dates
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <img
          src={car.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
          alt={`${car.brand} ${car.model}`}
          className="h-64 w-full object-cover"
        />
        <div className="space-y-2 p-6">
          <h2 className="text-xl font-black text-slate-900">{car.brand} {car.model}</h2>
          <p className="text-sm text-slate-600">{car.fuelType} • {car.transmission} • {car.seats} seats</p>
          <p className="text-sm text-slate-600">{car.location}</p>
        </div>
      </div>
    </section>
  )
}

export default BookingSummary

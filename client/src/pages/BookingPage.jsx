import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import { createBooking } from '../services/bookingService'
import { getCarById } from '../services/carService'

const BookingPage = () => {
  const { carId } = useParams()
  const navigate = useNavigate()

  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')

  const today = useMemo(() => new Date().toISOString().split('T')[0], [])

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const response = await getCarById(carId)
        setCar(response.data)
      } catch (apiError) {
        setError(apiError.friendlyMessage || 'Unable to load car details')
      } finally {
        setLoading(false)
      }
    }

    fetchCar()
  }, [carId])

  const estimatedPrice = useMemo(() => {
    if (!pickupDate || !returnDate || !car) return 0
    const start = new Date(pickupDate)
    const end = new Date(returnDate)
    const days = Math.ceil((end - start) / (24 * 60 * 60 * 1000))
    if (days <= 0) return 0
    return days * car.pricePerDay
  }, [pickupDate, returnDate, car])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await createBooking({
        carId,
        pickupDate,
        returnDate,
      })
      navigate('/my-bookings')
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Booking failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loader text="Loading booking data" />

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-black text-slate-900">Confirm Booking</h1>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Pickup Date</label>
            <input
              type="date"
              min={today}
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Return Date</label>
            <input
              type="date"
              min={pickupDate || today}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
            />
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            Estimated Total: <strong>Rs {estimatedPrice}</strong>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
          >
            {submitting ? 'Confirming...' : 'Confirm Booking'}
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <img
          src={car?.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
          alt={`${car?.brand} ${car?.model}`}
          className="h-72 w-full object-cover"
        />
        <div className="space-y-2 p-6">
          <h2 className="text-xl font-black text-slate-900">
            {car?.brand} {car?.model}
          </h2>
          <p className="text-sm text-slate-600">{car?.location}</p>
          <p className="text-sm text-slate-600">{car?.fuelType} • {car?.transmission} • {car?.seats} seats</p>
          <p className="text-base font-bold text-slate-900">Rs {car?.pricePerDay} / day</p>
        </div>
      </div>
    </section>
  )
}

export default BookingPage

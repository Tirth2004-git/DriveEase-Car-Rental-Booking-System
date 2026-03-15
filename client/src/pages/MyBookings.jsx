import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { cancelBooking, getUserBookings } from '../services/bookingService'

const statusConfig = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-100 text-amber-800',
  },
  confirmed: {
    label: 'Confirmed',
    className: 'bg-emerald-100 text-emerald-800',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-rose-100 text-rose-800',
  },
}

const paymentStatusConfig = {
  pending: {
    label: 'Payment: Pending',
    className: 'bg-amber-100 text-amber-800',
  },
  paid: {
    label: 'Payment: Paid',
    className: 'bg-emerald-100 text-emerald-800',
  },
  failed: {
    label: 'Payment: Failed',
    className: 'bg-rose-100 text-rose-800',
  },
}

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchBookings = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await getUserBookings()
      setBookings(response.data)
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleCancel = async (bookingId) => {
    try {
      await cancelBooking(bookingId)
      await fetchBookings()
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to cancel booking')
    }
  }

  if (loading) return <Loader text="Loading your bookings" />

  return (
    <section>
      <h1 className="text-3xl font-black text-slate-900">My Bookings</h1>
      <p className="mt-1 text-sm text-slate-600">Track booking status and cancel upcoming rentals.</p>

      {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="mt-6 space-y-4">
        {bookings.length === 0 && (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">You do not have bookings yet.</p>
        )}

        {bookings.map((booking) => {
          const config = statusConfig[booking.status] || {
            label: booking.status,
            className: 'bg-slate-200 text-slate-800',
          }

          const paymentConfig = paymentStatusConfig[booking.paymentStatus] || {
            label: `Payment: ${booking.paymentStatus || 'pending'}`,
            className: 'bg-slate-200 text-slate-800',
          }

          const car = booking.carId || {}

          return (
            <article key={booking._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <img
                    src={car.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
                    alt={`${car.brand || 'Booked car'} ${car.model || ''}`}
                    className="h-20 w-28 rounded-lg object-cover"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {car.brand || 'Car'} {car.model || ''}
                    </h2>
                    <p className="text-sm text-slate-600">{car.location || 'Location not available'}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {new Date(booking.pickupDate).toLocaleDateString()} - {new Date(booking.returnDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${config.className}`}>
                      Status: {config.label}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${paymentConfig.className}`}>
                      {paymentConfig.label}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900">Rs {booking.totalPrice}</p>
                </div>
              </div>

              {booking.status !== 'cancelled' && (
                <button
                  type="button"
                  onClick={() => handleCancel(booking._id)}
                  className="mt-4 rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Cancel Booking
                </button>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default MyBookings
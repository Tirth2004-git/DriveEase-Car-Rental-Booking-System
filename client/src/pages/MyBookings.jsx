import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { cancelBooking, getUserBookings } from '../services/bookingService'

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

        {bookings.map((booking) => (
          <article key={booking._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {booking.carId?.brand} {booking.carId?.model}
                </h2>
                <p className="text-sm text-slate-600">{booking.carId?.location}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {new Date(booking.pickupDate).toLocaleDateString()} - {new Date(booking.returnDate).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase text-white">{booking.status}</span>
                <p className="mt-2 text-sm font-bold text-slate-900">Rs {booking.totalPrice}</p>
              </div>
            </div>

            {booking.status !== 'cancelled' && booking.status !== 'completed' && (
              <button
                type="button"
                onClick={() => handleCancel(booking._id)}
                className="mt-4 rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Cancel Booking
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export default MyBookings
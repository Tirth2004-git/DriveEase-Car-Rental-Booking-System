import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { getAdminBookings, updateBookingStatus } from '../services/bookingService'

const statuses = ['pending', 'confirmed', 'cancelled', 'completed']

const AdminBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const response = await getAdminBookings()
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

  const handleStatusChange = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status)
      await fetchBookings()
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to update booking status')
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-slate-900">Manage Bookings</h1>
        <p className="mt-1 text-sm text-slate-600">Update booking statuses and monitor rentals.</p>
      </header>

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <Loader text="Loading bookings" />
      ) : (
        <div className="space-y-3">
          {bookings.length === 0 && <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">No bookings found.</p>}
          {bookings.map((booking) => (
            <article key={booking._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {booking.carId?.brand} {booking.carId?.model}
                  </h2>
                  <p className="text-sm text-slate-600">User: {booking.userId?.name} ({booking.userId?.email})</p>
                  <p className="text-sm text-slate-600">
                    {new Date(booking.pickupDate).toLocaleDateString()} - {new Date(booking.returnDate).toLocaleDateString()}
                  </p>
                  <p className="text-sm font-semibold text-slate-900">Rs {booking.totalPrice}</p>
                </div>

                <select
                  value={booking.status}
                  onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AdminBookings

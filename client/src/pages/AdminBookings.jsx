import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { approveBooking, getAdminBookings, rejectBooking } from '../services/bookingService'

const STATUS_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Completed', value: 'completed' },
]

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
  completed: {
    label: 'Completed',
    className: 'bg-blue-100 text-blue-800',
  },
}

const paymentStatusConfig = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-100 text-amber-800',
  },
  paid: {
    label: 'Paid',
    className: 'bg-emerald-100 text-emerald-800',
  },
  failed: {
    label: 'Failed',
    className: 'bg-rose-100 text-rose-800',
  },
}

const AdminBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoadingId, setActionLoadingId] = useState('')
  const [error, setError] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')

  const fetchBookings = async (statusValue = selectedStatus) => {
    setLoading(true)
    setError('')

    try {
      const params = statusValue === 'all' ? {} : { status: statusValue }
      const response = await getAdminBookings(params)
      setBookings(response.data || [])
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings(selectedStatus)
  }, [selectedStatus])

  const handleApprove = async (bookingId) => {
    setActionLoadingId(bookingId)
    setError('')

    try {
      await approveBooking(bookingId)
      await fetchBookings(selectedStatus)
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to approve booking')
    } finally {
      setActionLoadingId('')
    }
  }

  const handleReject = async (bookingId) => {
    setActionLoadingId(bookingId)
    setError('')

    try {
      await rejectBooking(bookingId)
      await fetchBookings(selectedStatus)
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Failed to reject booking')
    } finally {
      setActionLoadingId('')
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-slate-900">Manage Bookings</h1>
        <p className="mt-1 text-sm text-slate-600">Review all bookings and take action on pending requests.</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setSelectedStatus(filter.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              selectedStatus === filter.value
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <Loader text="Loading bookings" />
      ) : (
        <div className="space-y-3">
          {bookings.length === 0 && (
            <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No bookings found for the selected filter.
            </p>
          )}

          {bookings.map((booking) => (
            <article key={booking._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <img
                    src={booking.carId?.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
                    alt={`${booking.carId?.brand || 'Booked car'} ${booking.carId?.model || ''}`}
                    className="h-20 w-28 rounded-lg object-cover"
                  />

                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {booking.carId?.brand || 'Car'} {booking.carId?.model || ''}
                    </h2>
                    <p className="text-sm text-slate-600">
                      User: {booking.userId?.name || 'Unknown'} ({booking.userId?.email || 'No email'})
                    </p>
                    <p className="text-sm text-slate-600">Pickup: {new Date(booking.pickupDate).toLocaleDateString()}</p>
                    <p className="text-sm text-slate-600">Return: {new Date(booking.returnDate).toLocaleDateString()}</p>
                    <p className="text-sm text-slate-600">Location: {booking.carId?.location || 'N/A'}</p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                        statusConfig[booking.status]?.className || 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      Status: {statusConfig[booking.status]?.label || booking.status}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                        paymentStatusConfig[booking.paymentStatus]?.className || 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      Payment: {paymentStatusConfig[booking.paymentStatus]?.label || booking.paymentStatus}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-slate-900">Rs {booking.totalPrice}</p>

                  {booking.status === 'pending' ? (
                    <div className="mt-3 flex items-center gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => handleApprove(booking._id)}
                        disabled={actionLoadingId === booking._id || booking.paymentStatus !== 'paid'}
                        className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(booking._id)}
                        disabled={actionLoadingId === booking._id}
                        className="rounded-lg border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">No pending action</p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AdminBookings

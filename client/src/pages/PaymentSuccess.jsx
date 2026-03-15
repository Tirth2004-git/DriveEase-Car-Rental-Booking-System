import { Link, useLocation } from 'react-router-dom'

const PaymentSuccess = () => {
  const location = useLocation()
  const booking = location.state?.booking

  if (!booking) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-3xl font-black text-slate-900">Payment Status Unavailable</h1>
        <p className="mt-2 text-sm text-slate-600">Booking details were not found for this session.</p>
        <Link to="/my-bookings" className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">
          Go to My Bookings
        </Link>
      </section>
    )
  }

  const car = booking.carId
  const bookingRef = `#${String(booking._id).slice(-5).toUpperCase()}`

  return (
    <section className="mx-auto max-w-3xl rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-black text-emerald-700">Payment Successful</h1>
      <p className="mt-2 text-base font-semibold text-slate-900">Booking Confirmed</p>

      <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-sm text-slate-700">
        <p>Car: <strong>{car?.brand} {car?.model}</strong></p>
        <p>Amount Paid: <strong>Rs {booking.totalPrice}</strong></p>
        <p>Booking ID: <strong>{bookingRef}</strong></p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/my-bookings" className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">
          Go to My Bookings
        </Link>
        <Link to="/cars" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">
          Explore More Cars
        </Link>
      </div>
    </section>
  )
}

export default PaymentSuccess

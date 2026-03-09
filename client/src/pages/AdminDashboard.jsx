import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import Loader from '../components/Loader'
import { getAdminBookings } from '../services/bookingService'
import { getCars } from '../services/carService'

const AdminDashboard = () => {
  const [cars, setCars] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [carsResponse, bookingsResponse] = await Promise.all([getCars({ limit: 50 }), getAdminBookings()])
        setCars(carsResponse.data)
        setBookings(bookingsResponse.data)
      } catch (apiError) {
        setError(apiError.friendlyMessage || 'Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const metrics = useMemo(() => {
    const totalCars = cars.length
    const availableCars = cars.filter((car) => car.isAvailable).length
    const activeBookings = bookings.filter((booking) => booking.status === 'confirmed' || booking.status === 'pending').length
    const revenue = bookings
      .filter((booking) => booking.status !== 'cancelled')
      .reduce((total, booking) => total + booking.totalPrice, 0)

    return { totalCars, availableCars, activeBookings, revenue }
  }, [cars, bookings])

  if (loading) return <Loader text="Loading admin dashboard" />

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-slate-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">Manage cars, bookings and inventory performance.</p>
      </header>

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Cars</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{metrics.totalCars}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Available Cars</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{metrics.availableCars}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active Bookings</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{metrics.activeBookings}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Revenue</p>
          <p className="mt-2 text-3xl font-black text-slate-900">Rs {metrics.revenue}</p>
        </article>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/admin/cars" className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
          Manage Cars
        </Link>
        <Link to="/admin/bookings" className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
          Manage Bookings
        </Link>
      </div>
    </section>
  )
}

export default AdminDashboard

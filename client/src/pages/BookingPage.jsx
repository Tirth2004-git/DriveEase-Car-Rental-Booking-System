import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import { getBookingsByCar } from '../services/bookingService'
import { getCarById } from '../services/carService'

const DAY_MS = 24 * 60 * 60 * 1000
const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const normalizeDate = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

const addDays = (date, days) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

const toDateKey = (date) => {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseDateKey = (value) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const formatDisplayDate = (value) => {
  if (!value) return ''
  return parseDateKey(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const getInclusiveDayCount = (startKey, endKey) => {
  if (!startKey || !endKey) return 0
  const start = parseDateKey(startKey)
  const end = parseDateKey(endKey)
  const diff = Math.floor((normalizeDate(end) - normalizeDate(start)) / DAY_MS)
  return diff > 0 ? diff + 1 : 0
}

const BookingPage = () => {
  const { carId } = useParams()
  const navigate = useNavigate()

  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [availabilityLoading, setAvailabilityLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookedRanges, setBookedRanges] = useState([])
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')

  const today = useMemo(() => normalizeDate(new Date()), [])
  const todayKey = useMemo(() => toDateKey(today), [today])

  useEffect(() => {
    const fetchBookingPageData = async () => {
      try {
        const [carResponse, bookingResponse] = await Promise.all([
          getCarById(carId),
          getBookingsByCar(carId),
        ])

        setCar(carResponse.data)
        setBookedRanges(bookingResponse.data || [])
      } catch (apiError) {
        setError(apiError.friendlyMessage || 'Unable to load car details')
      } finally {
        setLoading(false)
        setAvailabilityLoading(false)
      }
    }

    fetchBookingPageData()
  }, [carId])

  const bookedDateKeys = useMemo(() => {
    const keys = new Set()

    bookedRanges.forEach((range) => {
      const start = normalizeDate(new Date(range.pickupDate))
      const end = normalizeDate(new Date(range.returnDate))

      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
        return
      }

      for (let day = start; day <= end; day = addDays(day, 1)) {
        keys.add(toDateKey(day))
      }
    })

    return keys
  }, [bookedRanges])

  const isRangeBookable = (startKey, endKey) => {
    if (!startKey || !endKey) return false

    const start = parseDateKey(startKey)
    const end = parseDateKey(endKey)
    if (end <= start) return false

    for (let day = start; day <= end; day = addDays(day, 1)) {
      const key = toDateKey(day)
      if (bookedDateKeys.has(key) || key < todayKey) {
        return false
      }
    }

    return true
  }

  const totalDays = useMemo(() => getInclusiveDayCount(pickupDate, returnDate), [pickupDate, returnDate])

  const estimatedPrice = useMemo(() => {
    if (!car || totalDays <= 0) return 0
    return totalDays * car.pricePerDay
  }, [car, totalDays])

  const monthGrid = useMemo(() => {
    const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1)
    const startWeekDay = monthStart.getDay()
    const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate()
    const cells = []

    for (let i = 0; i < startWeekDay; i += 1) {
      cells.push(null)
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day))
    }

    while (cells.length % 7 !== 0) {
      cells.push(null)
    }

    return cells
  }, [calendarMonth])

  const canBook = Boolean(pickupDate && returnDate && isRangeBookable(pickupDate, returnDate))

  const handleDateClick = (date) => {
    if (!date) return

    const key = toDateKey(date)
    if (key < todayKey || bookedDateKeys.has(key)) return

    setError('')

    if (!pickupDate || returnDate) {
      setPickupDate(key)
      setReturnDate('')
      return
    }

    if (key <= pickupDate) {
      setPickupDate(key)
      setReturnDate('')
      return
    }

    if (!isRangeBookable(pickupDate, key)) {
      setError('Selected range overlaps with unavailable dates. Please choose another date range.')
      return
    }

    setReturnDate(key)
  }

  const handleBookNow = () => {
    setError('')

    if (!pickupDate || !returnDate) {
      setError('Please select both pickup and return dates')
      return
    }

    if (!isRangeBookable(pickupDate, returnDate)) {
      setError('Selected range is not available. Please choose different dates.')
      return
    }

    const params = new URLSearchParams({
      pickupDate,
      returnDate,
      pickupLocation: car?.location || '',
    })

    navigate(`/booking/${carId}/summary?${params.toString()}`)
  }

  const goToPreviousMonth = () => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  const goToNextMonth = () => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))

  if (loading) return <Loader text="Loading booking data" />

  if (!car) {
    return <p className="rounded-xl border border-slate-200 bg-white p-4">Car not found.</p>
  }

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 md:grid-cols-[280px_1fr]">
          <img
            src={car.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
            alt={`${car.brand} ${car.model}`}
            className="h-56 w-full object-cover md:h-full"
          />
          <div className="space-y-3 p-6">
            <h1 className="text-4xl font-black tracking-tight text-slate-900">
              {car.brand} {car.model}
            </h1>
            <p className="text-2xl font-extrabold text-slate-900">Rs {car.pricePerDay} / day</p>
            <p className="text-base font-medium text-slate-600">
              {car.category} | {car.fuelType} | {car.seats} Seater
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-3xl font-black text-slate-900">Select Your Dates</h2>
        <p className="mt-2 text-sm text-slate-600">Pick your pickup date first, then choose a return date from the calendar.</p>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Pickup Date</label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                readOnly
                value={formatDisplayDate(pickupDate)}
                placeholder="Select pickup date"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-3 text-base font-medium text-slate-800"
              />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Return Date</label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                readOnly
                value={formatDisplayDate(returnDate)}
                placeholder="Select return date"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-3 text-base font-medium text-slate-800"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={goToPreviousMonth}
              className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-5" />
            </button>
            <p className="text-3xl font-bold text-slate-900">
              {calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </p>
            <button
              type="button"
              onClick={goToNextMonth}
              className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Next month"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-sm font-semibold text-slate-600">
            {WEEKDAY_LABELS.map((label) => (
              <div key={label} className="py-2">
                {label}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {monthGrid.map((date, index) => {
              if (!date) {
                return <div key={`blank-${index}`} className="min-h-14 rounded-lg bg-white/40" aria-hidden="true" />
              }

              const key = toDateKey(date)
              const isPast = key < todayKey
              const isBooked = bookedDateKeys.has(key)
              const isPickup = key === pickupDate
              const isReturn = key === returnDate
              const isInRange = Boolean(pickupDate && returnDate && key >= pickupDate && key <= returnDate)
              const isDisabled = isPast || isBooked

              const baseClass = 'group relative min-h-14 rounded-lg px-1 py-2 text-sm font-semibold transition'

              let cellClass = `${baseClass} bg-white text-slate-700 hover:bg-slate-100`

              if (isDisabled) {
                cellClass = `${baseClass} cursor-not-allowed bg-slate-100 text-slate-400`
              }

              if (isBooked) {
                cellClass = `${baseClass} cursor-not-allowed bg-red-500 text-white`
              }

              if (isInRange && !isBooked) {
                cellClass = `${baseClass} bg-emerald-100 text-emerald-900 hover:bg-emerald-200`
              }

              if ((isPickup || isReturn) && !isBooked) {
                cellClass = `${baseClass} bg-emerald-500 text-white hover:bg-emerald-500`
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleDateClick(date)}
                  className={cellClass}
                >
                  <span className="block">{date.getDate()}</span>
                  {isBooked && <span className="mt-1 block text-[11px] font-bold leading-none">Booked</span>}
                </button>
              )
            })}
          </div>

          {availabilityLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading availability...</p>
          ) : (
            <p className="mt-4 text-sm font-medium text-slate-600">Dates in red are already booked.</p>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
          <h3 className="text-lg font-black text-slate-900">Booking Summary</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <p>Car: <strong>{car.brand} {car.model}</strong></p>
            <p>Pickup: <strong>{pickupDate ? formatDisplayDate(pickupDate) : '--'}</strong></p>
            <p>Return: <strong>{returnDate ? formatDisplayDate(returnDate) : '--'}</strong></p>
            <p>Days: <strong>{totalDays || 0}</strong></p>
            <p>Price/day: <strong>Rs {car.pricePerDay}</strong></p>
            <p className="text-lg font-black text-slate-900">Total: Rs {estimatedPrice.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBookNow}
          disabled={!canBook}
          className="mt-8 w-full rounded-2xl bg-blue-600 px-5 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
        >
          Book Now
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <img
          src={car.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
          alt={`${car.brand} ${car.model}`}
          className="h-72 w-full object-cover"
        />
        <div className="space-y-2 p-6">
          <h2 className="text-xl font-black text-slate-900">
            {car.brand} {car.model}
          </h2>
          <p className="text-sm text-slate-600">{car.location}</p>
          <p className="text-sm text-slate-600">{car.fuelType} • {car.transmission} • {car.seats} seats</p>
          <p className="text-base font-bold text-slate-900">Rs {car.pricePerDay} / day</p>
        </div>
      </div>
    </section>
  )
}

export default BookingPage

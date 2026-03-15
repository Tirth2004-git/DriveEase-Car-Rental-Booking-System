import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Loader from '../components/Loader'
import { createBooking, payBooking } from '../services/bookingService'
import { getCarById } from '../services/carService'

const paymentMethods = [
  { id: 'card', label: 'Credit Card' },
  { id: 'upi', label: 'UPI' },
  { id: 'netbanking', label: 'Net Banking' },
]

const PaymentPage = () => {
  const { carId } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const pickupDate = searchParams.get('pickupDate') || ''
  const returnDate = searchParams.get('returnDate') || ''
  const pickupLocation = searchParams.get('pickupLocation') || ''

  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  const [paymentMethod, setPaymentMethod] = useState('card')
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')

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

  const validatePayment = () => {
    const digitsOnlyCard = cardNumber.replace(/\D/g, '')
    const digitsOnlyCvv = cvv.replace(/\D/g, '')

    if (digitsOnlyCard.length !== 16) {
      return 'Card number must be exactly 16 digits'
    }

    if (digitsOnlyCvv.length !== 3) {
      return 'CVV must be exactly 3 digits'
    }

    if (!cardHolder.trim()) {
      return 'Card holder name is required'
    }

    if (!expiryDate.trim()) {
      return 'Expiry date is required'
    }

    return ''
  }

  const handlePayment = async (event) => {
    event.preventDefault()
    setError('')

    const validationError = validatePayment()
    if (validationError) {
      setError(validationError)
      return
    }

    setProcessing(true)

    try {
      await new Promise((resolve) => {
        setTimeout(resolve, 2000)
      })

      const createResponse = await createBooking({
        carId,
        pickupDate,
        returnDate,
      })

      const bookingId = createResponse.data?._id
      const payResponse = await payBooking(bookingId)

      navigate('/payment-success', {
        state: {
          booking: payResponse.data,
          paymentMethod,
        },
      })
    } catch (apiError) {
      setError(apiError.friendlyMessage || 'Payment processing failed')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <Loader text="Loading payment details" />

  if (!pickupDate || !returnDate || !car || summary.totalDays <= 0) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p>Invalid booking details. Please restart the booking flow.</p>
        <Link to={`/booking/${carId}`} className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white">
          Back to Booking
        </Link>
      </section>
    )
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-black text-slate-900">Fake Payment Authentication</h1>
        <p className="mt-2 text-sm text-slate-600">Use test card 4242 4242 4242 4242 to simulate payment.</p>

        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <form onSubmit={handlePayment} className="mt-6 space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Payment Method</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                    paymentMethod === method.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Card Number</label>
            <input
              type="text"
              value={cardNumber}
              onChange={(event) => setCardNumber(event.target.value)}
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              maxLength={19}
              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Card Holder Name</label>
            <input
              type="text"
              value={cardHolder}
              onChange={(event) => setCardHolder(event.target.value)}
              placeholder="John Doe"
              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Expiry Date</label>
              <input
                type="text"
                value={expiryDate}
                onChange={(event) => setExpiryDate(event.target.value)}
                placeholder="MM/YY"
                maxLength={5}
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">CVV</label>
              <input
                type="password"
                value={cvv}
                onChange={(event) => setCvv(event.target.value)}
                inputMode="numeric"
                placeholder="123"
                maxLength={3}
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
          >
            {processing ? 'Processing Payment...' : 'Pay Now'}
          </button>
        </form>

        {processing && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            Processing Payment... Please wait.
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900">Booking Summary</h2>
        <img
          src={car.image || '/dummy-cars/Toyota_Innova_Crysta.avif'}
          alt={`${car.brand} ${car.model}`}
          className="h-48 w-full rounded-2xl object-cover"
        />

        <div className="space-y-2 text-sm text-slate-700">
          <p>Car: <strong>{car.brand} {car.model}</strong></p>
          <p>Pickup location: <strong>{effectivePickupLocation}</strong></p>
          <p>Pickup: <strong>{new Date(pickupDate).toLocaleDateString()}</strong></p>
          <p>Return: <strong>{new Date(returnDate).toLocaleDateString()}</strong></p>
          <p>Price per day: <strong>Rs {car.pricePerDay}</strong></p>
          <p>Total days: <strong>{summary.totalDays}</strong></p>
          <p className="pt-2 text-lg font-black text-slate-900">Total Amount: Rs {summary.totalAmount}</p>
        </div>
      </div>
    </section>
  )
}

export default PaymentPage

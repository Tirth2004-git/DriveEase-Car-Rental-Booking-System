import { Link } from 'react-router-dom'

const Carcard = ({ car }) => {
  const currency = import.meta.env.VITE_CURRENCY || 'Rs '
  const primaryImage = car?.image

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden bg-slate-200">
        <img
          src={primaryImage || '/dummy-cars/Toyota_Innova_Crysta.avif'}
          alt={`${car.brand} ${car.model}`}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
            car.isAvailable ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-white'
          }`}
        >
          {car.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {car.brand} {car.model}
          </h3>
          <p className="text-sm text-slate-600">{car.category} • {car.location}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
          <p>{car.seats} seats</p>
          <p>{car.fuelType}</p>
          <p>{car.transmission}</p>
          <p className="font-semibold text-slate-900">
            {currency}{car.pricePerDay}/day
          </p>
        </div>

        <Link
          to={`/cars/${car._id}`}
          className="inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
        >
          View Details
        </Link>
      </div>
    </article>
  )
}

export default Carcard

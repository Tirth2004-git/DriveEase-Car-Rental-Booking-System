import Hero from '../components/Hero'
import SearchBar from '../components/SearchBar'
import FeaturedSection from '../components/FeaturedSection'
import { useEffect, useState } from 'react'
import { getCars } from '../services/carService'
import Loader from '../components/Loader'
import Carcard from '../components/Carcard'

const Home = () => {
  const [featuredCars, setFeaturedCars] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadFeaturedCars = async () => {
      try {
        const response = await getCars({
          limit: 6,
          isAvailable: true,
          sort: '-createdAt',
        })
        setFeaturedCars(response.data)
      } catch (_error) {
        setFeaturedCars([])
      } finally {
        setLoading(false)
      }
    }

    loadFeaturedCars()
  }, [])

  return (
    <div className="space-y-10">
      <div className="-mt-24">
        <Hero />
      </div>
      <SearchBar />
      <FeaturedSection />

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-black text-(--text-color)">Featured Cars</h2>
        </div>
        {loading && <Loader text="Loading featured cars" />}
        {!loading && featuredCars.length === 0 && (
          <p className="rounded-2xl border border-(--border-color) bg-(--surface-color) p-6 text-sm text-(--muted-color)">
            No featured cars available right now.
          </p>
        )}
        {!loading && featuredCars.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <Carcard key={car._id} car={car} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
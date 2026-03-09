import { useState } from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const Hero = () => {
  const [heroImage, setHeroImage] = useState('/hero-car.png')

  return (
    <section className="relative left-1/2 right-1/2 min-h-screen w-screen -translate-x-1/2 overflow-hidden">
      <img
        src={heroImage}
        alt="DriveNow Hero Car"
        className="absolute inset-0 h-full w-full object-cover"
        onError={() => setHeroImage(assets.main_car || '/dummy-cars/Toyota_Innova_Crysta.avif')}
      />
      <div className="absolute inset-0 bg-linear-to-r from-black via-black/70 to-blue-950/65" />
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/30" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl items-center px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-3xl animate-fade-up text-white">
          <p className="mb-4 inline-flex rounded-full border border-blue-200/40 bg-blue-400/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-100">
            Blue. White. Black.
          </p>
          <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
            Ride In Style
            <span className="block text-blue-300">Across Every City</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base text-slate-200 sm:text-lg">
            Full fleet visibility, instant booking, and secure account management in one streamlined car rental platform.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/cars" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500">
              Browse Cars
            </Link>
            <Link to="/register" className="rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
              Create Account
            </Link>
          </div>
          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-black/40 px-3 py-4 backdrop-blur-sm">
              <p className="text-2xl font-black text-blue-200">500+</p>
              <p className="text-xs uppercase tracking-wider text-slate-300">Cars</p>
            </div>
            <div className="rounded-xl bg-black/40 px-3 py-4 backdrop-blur-sm">
              <p className="text-2xl font-black text-blue-200">40+</p>
              <p className="text-xs uppercase tracking-wider text-slate-300">Cities</p>
            </div>
            <div className="rounded-xl bg-black/40 px-3 py-4 backdrop-blur-sm">
              <p className="text-2xl font-black text-blue-200">24x7</p>
              <p className="text-xs uppercase tracking-wider text-slate-300">Support</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
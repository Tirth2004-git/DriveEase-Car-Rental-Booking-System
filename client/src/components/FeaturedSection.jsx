import React from "react";
import { ShieldCheck, Car, Clock } from "lucide-react";

const FeaturedSection = () => {
  return (
    <section className="mt-16">
      
      {/* Heading */}
      <div className="mb-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
          Why DriveNow
        </p>

        <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          A Smarter Way to Rent Cars
        </h2>

        <p className="mt-3 text-gray-500 max-w-2xl mx-auto">
          DriveNow makes car rentals simple, fast, and reliable. Our platform
          is designed to give users real-time availability, secure bookings,
          and a seamless rental experience.
        </p>
      </div>

      {/* Features */}
      <div className="grid gap-6 md:grid-cols-3">

        {/* Feature 1 */}
        <article className="group rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
            <Clock className="text-blue-600" size={22} />
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            Real-Time Availability
          </h3>

          <p className="mt-2 text-sm text-gray-500 leading-relaxed">
            Check which vehicles are available instantly. Our system updates
            booking data in real-time to ensure you always see accurate car
            availability before making a reservation.
          </p>
        </article>

        {/* Feature 2 */}
        <article className="group rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
            <ShieldCheck className="text-green-600" size={22} />
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            Secure Booking System
          </h3>

          <p className="mt-2 text-sm text-gray-500 leading-relaxed">
            Our platform uses token-based authentication and protected routes
            to keep your account and bookings safe. Manage reservations easily
            with a secure and reliable system.
          </p>
        </article>

        {/* Feature 3 */}
        <article className="group rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
            <Car className="text-purple-600" size={22} />
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            Powerful Admin Dashboard
          </h3>

          <p className="mt-2 text-sm text-gray-500 leading-relaxed">
            Administrators can manage vehicles, update pricing, track bookings,
            and monitor car availability through a centralized dashboard
            designed for efficiency.
          </p>
        </article>

      </div>
    </section>
  );
};

export default FeaturedSection;
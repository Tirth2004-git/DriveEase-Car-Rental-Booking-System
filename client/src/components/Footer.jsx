import { Facebook, Instagram, Linkedin, Twitter, CarFront } from 'lucide-react'
import { Link } from 'react-router-dom'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Cars', to: '/cars' },
  { label: 'My Bookings', to: '/my-bookings' },
]

const services = ['Car Rental', 'Long Term Rental', 'Corporate Rental', 'Airport Pickup']

const socialLinks = [
  { label: 'Facebook', href: 'https://facebook.com', icon: Facebook },
  { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
  { label: 'Twitter', href: 'https://twitter.com', icon: Twitter },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
]

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <section aria-labelledby="footer-company">
            <div className="mb-4 flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
                <CarFront size={20} />
              </span>
              <h2 id="footer-company" className="text-xl font-semibold text-white">
                DriveNow
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-slate-400">
              Smart and reliable car rentals for every journey, from city rides to long-distance
              trips with seamless online booking.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="rounded-lg border border-slate-700 p-2.5 text-slate-300 transition hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-300"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </section>

          <nav aria-labelledby="footer-quick-links">
            <h3 id="footer-quick-links" className="text-base font-semibold text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {quickLinks.map(({ label, to }) => (
                <li key={label}>
                  <Link className="transition hover:text-blue-300" to={to}>
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <a className="transition hover:text-blue-300" href="#footer-contact">
                  Contact
                </a>
              </li>
            </ul>
          </nav>

          <section aria-labelledby="footer-services">
            <h3 id="footer-services" className="text-base font-semibold text-white">
              Services
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {services.map((service) => (
                <li key={service} className="transition hover:text-blue-300">
                  {service}
                </li>
              ))}
            </ul>
          </section>

          <address id="footer-contact" className="not-italic" aria-labelledby="footer-contact-title">
            <h3 id="footer-contact-title" className="text-base font-semibold text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li>
                <a className="transition hover:text-blue-300" href="mailto:support@drivenow.com">
                  support@drivenow.com
                </a>
              </li>
              <li>
                <a className="transition hover:text-blue-300" href="tel:+919876543210">
                  +91 98765 43210
                </a>
              </li>
              <li>Ahmedabad, Gujarat, India</li>
            </ul>
          </address>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
          &copy; 2026 DriveNow. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
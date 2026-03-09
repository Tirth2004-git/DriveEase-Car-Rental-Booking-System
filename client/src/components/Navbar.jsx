import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, isAdmin, logout } = useAuth()

  const links = [
    { label: 'Home', to: '/' },
    { label: 'Cars', to: '/cars' },
    ...(isAuthenticated ? [{ label: 'My Bookings', to: '/my-bookings' }] : []),
  ]

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-(--border-color) bg-(--nav-bg) backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <img src={assets.logo} alt="DriveNow" className="h-8 w-8" />
          <span className="text-lg font-bold tracking-wide text-(--text-color)">DriveNow</span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-black text-white' : 'text-(--muted-color) hover:bg-(--surface-color)'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-blue-600 text-white' : 'text-blue-600 hover:bg-blue-500/10'
                }`
              }
            >
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!isAuthenticated && (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-(--muted-color) hover:bg-(--surface-color)">
                Login
              </Link>
              <Link to="/register" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                Register
              </Link>
            </>
          )}
          {isAuthenticated && (
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-(--border-color) px-4 py-2 text-sm font-medium text-(--muted-color) hover:bg-(--surface-color)"
            >
              Logout
            </button>
          )}
        </div>

        <button
          type="button"
          className="rounded-md border border-(--border-color) px-3 py-2 text-(--text-color) md:hidden"
          onClick={() => setOpen((prev) => !prev)}
        >
          Menu
        </button>
      </div>

      {open && (
        <div className="border-t border-(--border-color) bg-(--nav-bg) md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-3 py-2 text-sm font-medium text-(--muted-color) hover:bg-(--surface-color)"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className="rounded-lg px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-500/10"
                onClick={() => setOpen(false)}
              >
                Admin Dashboard
              </Link>
            )}
            {!isAuthenticated && (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-(--muted-color) hover:bg-(--surface-color)"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  logout()
                  setOpen(false)
                }}
                className="rounded-lg border border-(--border-color) px-3 py-2 text-left text-sm font-medium text-(--muted-color)"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
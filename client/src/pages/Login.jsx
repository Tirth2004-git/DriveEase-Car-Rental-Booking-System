import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const navigate = useNavigate()
  const { login, setAuthError, authError } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setAuthError('')

    try {
      await login(form)
      navigate('/cars')
    } catch (error) {
      setAuthError(error.friendlyMessage || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
      <h1 className="text-2xl font-black text-slate-900">Login to DriveNow</h1>
      <p className="mt-1 text-sm text-slate-600">Access your bookings and manage rentals.</p>

      {authError && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{authError}</p>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        New to DriveNow?{' '}
        <Link to="/register" className="font-semibold text-blue-700 hover:text-blue-800">
          Create account
        </Link>
      </p>
    </section>
  )
}

export default Login

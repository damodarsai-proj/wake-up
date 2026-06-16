import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (password !== confirm) return setError('Passwords do not match')
    if (password.length < 6) return setError('Password must be at least 6 characters')
    setLoading(true)
    const { error: err } = await signUp(email, password)
    setLoading(false)
    if (err) return setError(err.message)
    setSuccess(true)
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black tracking-tight">
            <span className="text-gold-400">WAKE</span>
            <span className="text-white"> UP</span>
          </h1>
          <p className="text-gray-400 mt-2 text-sm tracking-widest uppercase">Your Daily Health Score</p>
        </div>

        <div className="bg-dark-800 border border-dark-600 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Create Account</h2>

          {success ? (
            <div className="text-center py-6">
              <div className="text-4xl mb-4">🎉</div>
              <p className="text-gold-400 font-semibold text-lg mb-2">Account created!</p>
              <p className="text-gray-400 text-sm mb-6">Check your email to confirm, then sign in.</p>
              <Link to="/login" className="bg-gold-400 text-dark-900 font-bold px-6 py-2.5 rounded-lg hover:bg-gold-300 transition-colors">
                Go to Login
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg p-3 mb-5 text-sm">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full bg-dark-700 border border-dark-500 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full bg-dark-700 border border-dark-500 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
                    placeholder="Min. 6 characters"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    required
                    className="w-full bg-dark-700 border border-dark-500 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
                    placeholder="••••••••"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gold-400 hover:bg-gold-300 disabled:opacity-50 text-dark-900 font-bold py-3 rounded-lg transition-colors text-base tracking-wide"
                >
                  {loading ? 'Creating…' : 'Create Account'}
                </button>
              </form>
              <p className="text-center text-gray-400 text-sm mt-6">
                Have an account?{' '}
                <Link to="/login" className="text-gold-400 hover:text-gold-300 font-semibold">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

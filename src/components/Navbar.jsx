import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const navLinks = [
    { path: '/', label: 'Dashboard' },
    { path: '/history', label: 'History' },
    { path: '/log/exercise', label: 'Exercise' },
    { path: '/log/food', label: 'Food' },
    { path: '/log/sleep', label: 'Sleep' },
    { path: '/log/water', label: 'Water' },
  ]

  return (
    <nav className="bg-dark-800 border-b border-dark-600 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-black text-gold-400 tracking-tight">WAKE</span>
          <span className="text-2xl font-black text-white tracking-tight">UP</span>
        </Link>

        {user && (
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  location.pathname === link.path
                    ? 'bg-gold-400 text-dark-900'
                    : 'text-gray-400 hover:text-white hover:bg-dark-600'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-gray-400 text-sm hidden md:block">{user.email}</span>
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-400 hover:text-gold-400 transition-colors font-medium"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex gap-3">
            <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">Login</Link>
            <Link to="/signup" className="text-sm bg-gold-400 text-dark-900 px-3 py-1.5 rounded font-semibold hover:bg-gold-300 transition-colors">Sign Up</Link>
          </div>
        )}
      </div>

      {/* Mobile nav */}
      {user && (
        <div className="md:hidden border-t border-dark-600 px-4 pb-2 flex flex-wrap gap-1">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                location.pathname === link.path
                  ? 'bg-gold-400 text-dark-900'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}

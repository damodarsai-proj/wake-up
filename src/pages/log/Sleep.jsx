import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { scoreSleep } from '../../lib/scoring'
import Layout from '../../components/Layout'

export default function LogSleep() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [hours, setHours] = useState(7)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const pts = scoreSleep(hours)
  const quality = hours >= 7 && hours <= 9 ? 'Optimal' : hours >= 6 ? 'Decent' : hours >= 5 ? 'Poor' : 'Insufficient'
  const qualityColor = hours >= 7 && hours <= 9 ? '#22c55e' : hours >= 6 ? '#FFD700' : hours >= 5 ? '#f97316' : '#ef4444'

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const date = new Date().toISOString().split('T')[0]
    const { error: err } = await supabase.from('sleep_logs').upsert({
      user_id: user.id,
      date,
      hours,
      score: pts,
    }, { onConflict: 'user_id,date' })
    setLoading(false)
    if (err) return setError(err.message)
    navigate('/')
  }

  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white">Log Sleep</h1>
          <p className="text-gray-400 text-sm mt-1">7–9 hours earns full 10 points</p>
        </div>

        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg p-3 mb-5 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Hour selector */}
          <div className="bg-dark-800 border border-dark-600 rounded-2xl p-8 text-center">
            <p className="text-gray-400 text-sm uppercase tracking-widest mb-4">Hours slept</p>
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => setHours(h => Math.max(0, h - 0.5))}
                className="w-12 h-12 rounded-full bg-dark-600 hover:bg-dark-500 text-white text-2xl font-bold transition-colors flex items-center justify-center"
              >
                −
              </button>
              <div>
                <span className="text-7xl font-black text-white">{hours}</span>
                <span className="text-2xl text-gray-400 ml-1">hrs</span>
              </div>
              <button
                type="button"
                onClick={() => setHours(h => Math.min(12, h + 0.5))}
                className="w-12 h-12 rounded-full bg-dark-600 hover:bg-dark-500 text-white text-2xl font-bold transition-colors flex items-center justify-center"
              >
                +
              </button>
            </div>

            {/* Slider */}
            <input
              type="range"
              min="0"
              max="12"
              step="0.5"
              value={hours}
              onChange={e => setHours(+e.target.value)}
              className="w-full mt-6 accent-purple-400"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>0h</span><span>6h</span><span>9h</span><span>12h</span>
            </div>
          </div>

          {/* Quality indicator */}
          <div className="grid grid-cols-4 gap-2">
            {[['< 5h', '#ef4444', 0], ['5–6h', '#f97316', 4], ['6–7h', '#FFD700', 7], ['7–9h', '#22c55e', 10]].map(([label, color, maxPts]) => (
              <div
                key={label}
                className="bg-dark-800 border border-dark-600 rounded-lg p-3 text-center"
              >
                <div className="text-sm font-bold" style={{ color }}>{label}</div>
                <div className="text-xs text-gray-500 mt-1">+{maxPts} pts</div>
              </div>
            ))}
          </div>

          {/* Score preview */}
          <div className="border rounded-xl p-5 flex items-center justify-between" style={{ borderColor: qualityColor + '40', backgroundColor: qualityColor + '15' }}>
            <div>
              <p className="text-gray-300 font-medium">Sleep quality</p>
              <p className="font-semibold mt-0.5" style={{ color: qualityColor }}>{quality}</p>
            </div>
            <span className="text-3xl font-black" style={{ color: qualityColor }}>+{pts}</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold-400 hover:bg-gold-300 disabled:opacity-50 text-dark-900 font-black py-4 rounded-xl transition-colors text-lg tracking-wide uppercase"
          >
            {loading ? 'Saving…' : 'Log Sleep'}
          </button>
        </form>
      </div>
    </Layout>
  )
}

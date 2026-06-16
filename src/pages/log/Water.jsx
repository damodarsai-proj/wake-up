import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { scoreWater } from '../../lib/scoring'
import Layout from '../../components/Layout'

export default function LogWater() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [glasses, setGlasses] = useState(4)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const pts = scoreWater(glasses)
  const pct = Math.min((glasses / 8) * 100, 100)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const date = new Date().toISOString().split('T')[0]
    const { error: err } = await supabase.from('water_logs').upsert({
      user_id: user.id,
      date,
      glasses,
      score: pts,
    }, { onConflict: 'user_id,date' })
    setLoading(false)
    if (err) return setError(err.message)
    navigate('/')
  }

  const glassColor = pct >= 100 ? '#22c55e' : pct >= 62 ? '#FFD700' : '#38bdf8'

  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white">Log Water</h1>
          <p className="text-gray-400 text-sm mt-1">8 glasses = 5 points</p>
        </div>

        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg p-3 mb-5 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Visual glass grid */}
          <div className="bg-dark-800 border border-dark-600 rounded-2xl p-8">
            <p className="text-gray-400 text-sm uppercase tracking-widest text-center mb-6">Tap to set glasses</p>
            <div className="grid grid-cols-4 gap-4 max-w-xs mx-auto">
              {Array.from({ length: 8 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setGlasses(i + 1)}
                  className="flex flex-col items-center gap-1"
                >
                  <div
                    className="w-12 h-14 rounded-b-lg rounded-t-sm border-2 transition-all relative overflow-hidden"
                    style={{
                      borderColor: i < glasses ? glassColor : '#333',
                      backgroundColor: i < glasses ? glassColor + '20' : 'transparent',
                    }}
                  >
                    {i < glasses && (
                      <div
                        className="absolute bottom-0 left-0 right-0 transition-all"
                        style={{ backgroundColor: glassColor + '50', height: '60%' }}
                      />
                    )}
                  </div>
                  <span className="text-xs" style={{ color: i < glasses ? glassColor : '#444' }}>{i + 1}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 text-center">
              <span className="text-5xl font-black" style={{ color: glassColor }}>{glasses}</span>
              <span className="text-gray-400 text-xl ml-2">/ 8 glasses</span>
            </div>
          </div>

          {/* Buttons +/- */}
          <div className="flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => setGlasses(g => Math.max(0, g - 1))}
              className="w-14 h-14 rounded-full bg-dark-700 hover:bg-dark-600 text-white text-2xl font-bold border border-dark-500 transition-colors"
            >
              −
            </button>
            <div className="w-24 h-2 bg-dark-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: glassColor }}
              />
            </div>
            <button
              type="button"
              onClick={() => setGlasses(g => Math.min(12, g + 1))}
              className="w-14 h-14 rounded-full bg-dark-700 hover:bg-dark-600 text-white text-2xl font-bold border border-dark-500 transition-colors"
            >
              +
            </button>
          </div>

          {/* Score preview */}
          <div className="bg-dark-800 border border-sky-400/30 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-gray-300 font-medium">Points earned</p>
              <p className="text-xs text-gray-500 mt-0.5">{glasses >= 8 ? 'Great hydration!' : `${8 - glasses} more to max`}</p>
            </div>
            <span className="text-3xl font-black text-sky-400">+{pts}</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold-400 hover:bg-gold-300 disabled:opacity-50 text-dark-900 font-black py-4 rounded-xl transition-colors text-lg tracking-wide uppercase"
          >
            {loading ? 'Saving…' : 'Log Water'}
          </button>
        </form>
      </div>
    </Layout>
  )
}

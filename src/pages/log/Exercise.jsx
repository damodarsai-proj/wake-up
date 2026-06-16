import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { scoreExercise } from '../../lib/scoring'
import Layout from '../../components/Layout'

const EXERCISE_TYPES = [
  { key: 'running', label: 'Running' },
  { key: 'cycling', label: 'Cycling' },
  { key: 'swimming', label: 'Swimming' },
  { key: 'gym', label: 'Gym / Weights' },
  { key: 'yoga', label: 'Yoga' },
  { key: 'hiit', label: 'HIIT' },
  { key: 'walking', label: 'Walking' },
  { key: 'sports', label: 'Sports' },
  { key: 'other', label: 'Other' },
]

const INTENSITIES = [
  { key: 'light', label: 'Light', desc: 'Easy pace, minimal sweat' },
  { key: 'moderate', label: 'Moderate', desc: 'Elevated heart rate, some sweat' },
  { key: 'intense', label: 'Intense', desc: 'Heavy sweat, very hard effort' },
]

export default function LogExercise() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [type, setType] = useState('running')
  const [duration, setDuration] = useState(30)
  const [intensity, setIntensity] = useState('moderate')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const preview = scoreExercise(type, duration, intensity)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: err } = await supabase.from('exercises').insert({
      user_id: user.id,
      date: new Date().toISOString().split('T')[0],
      type,
      duration_mins: duration,
      intensity,
      score: preview,
    })
    setLoading(false)
    if (err) return setError(err.message)
    navigate('/')
  }

  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white">Log Exercise</h1>
          <p className="text-gray-400 text-sm mt-1">Earn up to 20 points</p>
        </div>

        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg p-3 mb-5 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Activity Type</label>
            <div className="grid grid-cols-3 gap-2">
              {EXERCISE_TYPES.map(t => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setType(t.key)}
                  className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                    type === t.key
                      ? 'bg-gold-400 text-dark-900'
                      : 'bg-dark-700 text-gray-400 hover:text-white border border-dark-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">
              Duration: <span className="text-gold-400">{duration} minutes</span>
            </label>
            <input
              type="range"
              min="5"
              max="120"
              step="5"
              value={duration}
              onChange={e => setDuration(+e.target.value)}
              className="w-full accent-yellow-400"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>5 min</span><span>60 min</span><span>120 min</span>
            </div>
          </div>

          {/* Intensity */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Intensity</label>
            <div className="space-y-2">
              {INTENSITIES.map(i => (
                <button
                  key={i.key}
                  type="button"
                  onClick={() => setIntensity(i.key)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-colors ${
                    intensity === i.key
                      ? 'border-gold-400 bg-gold-400/10 text-white'
                      : 'border-dark-600 bg-dark-700 text-gray-400 hover:border-dark-500'
                  }`}
                >
                  <span className="font-medium">{i.label}</span>
                  <span className="text-xs text-gray-500">{i.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Score preview */}
          <div className="bg-dark-800 border border-gold-400/30 rounded-xl p-5 flex items-center justify-between">
            <span className="text-gray-300 font-medium">Points you'll earn</span>
            <span className="text-3xl font-black text-gold-400">+{preview}</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold-400 hover:bg-gold-300 disabled:opacity-50 text-dark-900 font-black py-4 rounded-xl transition-colors text-lg tracking-wide uppercase"
          >
            {loading ? 'Saving…' : 'Log Workout'}
          </button>
        </form>
      </div>
    </Layout>
  )
}

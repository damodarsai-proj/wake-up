import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { FOOD_OPTIONS, scoreFood } from '../../lib/scoring'
import Layout from '../../components/Layout'

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack']

export default function LogFood() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [meal, setMeal] = useState('Lunch')
  const [food, setFood] = useState('salad')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const pts = scoreFood(food)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: err } = await supabase.from('food_logs').insert({
      user_id: user.id,
      date: new Date().toISOString().split('T')[0],
      meal_type: meal,
      food_key: food,
      score: pts,
    })
    setLoading(false)
    if (err) return setError(err.message)
    navigate('/')
  }

  const healthy = FOOD_OPTIONS.filter(f => f.pts > 0)
  const neutral = FOOD_OPTIONS.filter(f => f.pts === 0)
  const junk = FOOD_OPTIONS.filter(f => f.pts < 0)

  const FoodGroup = ({ title, items, color }) => (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color }}>{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map(f => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFood(f.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
              food === f.key
                ? 'border-transparent text-dark-900'
                : 'bg-dark-700 border-dark-600 text-gray-400 hover:text-white'
            }`}
            style={food === f.key ? { backgroundColor: color } : {}}
          >
            {f.label}
            <span className="ml-1 text-xs opacity-75">
              {f.pts > 0 ? `+${f.pts}` : f.pts}
            </span>
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white">Log Food</h1>
          <p className="text-gray-400 text-sm mt-1">Healthy food earns points; junk food loses them</p>
        </div>

        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg p-3 mb-5 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Meal type */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Meal</label>
            <div className="grid grid-cols-4 gap-2">
              {MEAL_TYPES.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMeal(m)}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                    meal === m
                      ? 'bg-gold-400 text-dark-900'
                      : 'bg-dark-700 text-gray-400 hover:text-white border border-dark-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Food picker */}
          <div className="bg-dark-800 border border-dark-600 rounded-xl p-5 space-y-5">
            <FoodGroup title="Healthy" items={healthy} color="#22c55e" />
            <FoodGroup title="Neutral" items={neutral} color="#94a3b8" />
            <FoodGroup title="Junk" items={junk} color="#ef4444" />
          </div>

          {/* Score preview */}
          <div className={`border rounded-xl p-5 flex items-center justify-between ${
            pts >= 0 ? 'bg-green-900/20 border-green-700/40' : 'bg-red-900/20 border-red-700/40'
          }`}>
            <div>
              <p className="text-gray-300 font-medium">Points for this meal</p>
              <p className="text-gray-500 text-xs mt-0.5">Cumulative food score is capped at ±15</p>
            </div>
            <span className={`text-3xl font-black ${pts >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {pts >= 0 ? '+' : ''}{pts}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold-400 hover:bg-gold-300 disabled:opacity-50 text-dark-900 font-black py-4 rounded-xl transition-colors text-lg tracking-wide uppercase"
          >
            {loading ? 'Saving…' : 'Log Meal'}
          </button>
        </form>
      </div>
    </Layout>
  )
}

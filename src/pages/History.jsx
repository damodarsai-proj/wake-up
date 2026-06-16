import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { calcDailyScore, scoreColor, scoreLabel } from '../lib/scoring'
import Layout from '../components/Layout'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const score = payload[0]?.value ?? 0
  return (
    <div className="bg-dark-700 border border-dark-500 rounded-lg px-3 py-2 text-sm">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="font-bold" style={{ color: scoreColor(score) }}>
        {score} pts — {scoreLabel(score)}
      </p>
    </div>
  )
}

export default function History() {
  const { user } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState(14)

  useEffect(() => {
    if (!user) return
    fetchHistory()
  }, [user, range])

  const fetchHistory = async () => {
    setLoading(true)
    const from = new Date()
    from.setDate(from.getDate() - range)
    const fromStr = from.toISOString().split('T')[0]

    const [exRes, foodRes, sleepRes, waterRes] = await Promise.all([
      supabase.from('exercises').select('date, score').eq('user_id', user.id).gte('date', fromStr),
      supabase.from('food_logs').select('date, score').eq('user_id', user.id).gte('date', fromStr),
      supabase.from('sleep_logs').select('date, score').eq('user_id', user.id).gte('date', fromStr),
      supabase.from('water_logs').select('date, score').eq('user_id', user.id).gte('date', fromStr),
    ])

    // Aggregate by date
    const dateMap = {}
    const addScore = (arr, key) =>
      (arr || []).forEach(r => {
        if (!dateMap[r.date]) dateMap[r.date] = { exercise: 0, food: 0, sleep: 0, water: 0 }
        dateMap[r.date][key] = (dateMap[r.date][key] || 0) + r.score
      })

    addScore(exRes.data, 'exercise')
    addScore(foodRes.data, 'food')
    addScore(sleepRes.data, 'sleep')
    addScore(waterRes.data, 'water')

    const chartData = []
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const breakdown = dateMap[dateStr] || { exercise: 0, food: 0, sleep: 0, water: 0 }
      chartData.push({
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        total: calcDailyScore(breakdown),
        ...breakdown,
      })
    }

    setData(chartData)
    setLoading(false)
  }

  const avg = data.length ? +(data.reduce((s, d) => s + d.total, 0) / data.length).toFixed(1) : 0
  const best = data.length ? Math.max(...data.map(d => d.total)) : 0
  const daysActive = data.filter(d => d.total > 0).length

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white">History</h1>
            <p className="text-gray-400 text-sm mt-1">Your health score over time</p>
          </div>
          <div className="flex gap-2">
            {[7, 14, 30].map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                  range === r ? 'bg-gold-400 text-dark-900' : 'bg-dark-700 text-gray-400 hover:text-white'
                }`}
              >
                {r}d
              </button>
            ))}
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Average', value: avg, color: scoreColor(avg) },
            { label: 'Best Day', value: best, color: scoreColor(best) },
            { label: 'Active Days', value: daysActive, color: '#FFD700', suffix: `/ ${range}` },
          ].map(s => (
            <div key={s.label} className="bg-dark-800 border border-dark-600 rounded-xl p-4 text-center">
              <div className="text-2xl font-black" style={{ color: s.color }}>
                {s.value}{s.suffix ?? ''}
              </div>
              <div className="text-gray-400 text-xs mt-1 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Total score chart */}
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="bg-dark-800 border border-dark-600 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white mb-4">Daily Score</h2>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFD700" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FFD700" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="date" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 50]} tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="total" stroke="#FFD700" strokeWidth={2} fill="url(#scoreGrad)" dot={{ fill: '#FFD700', r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Category breakdown chart */}
            <div className="bg-dark-800 border border-dark-600 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white mb-4">Category Breakdown</h2>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="date" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }} labelStyle={{ color: '#999' }} />
                  <Line type="monotone" dataKey="exercise" stroke="#FFD700" strokeWidth={2} dot={false} name="Exercise" />
                  <Line type="monotone" dataKey="food" stroke="#22c55e" strokeWidth={2} dot={false} name="Food" />
                  <Line type="monotone" dataKey="sleep" stroke="#a78bfa" strokeWidth={2} dot={false} name="Sleep" />
                  <Line type="monotone" dataKey="water" stroke="#38bdf8" strokeWidth={2} dot={false} name="Water" />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex gap-4 justify-center mt-3 flex-wrap">
                {[['Exercise', '#FFD700'], ['Food', '#22c55e'], ['Sleep', '#a78bfa'], ['Water', '#38bdf8']].map(([name, color]) => (
                  <div key={name} className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5 rounded" style={{ backgroundColor: color }} />
                    <span className="text-gray-400 text-xs">{name}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}

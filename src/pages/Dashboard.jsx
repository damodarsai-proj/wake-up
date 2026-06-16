import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { calcDailyScore, scoreColor, SCORE_MAX } from '../lib/scoring'
import ScoreGauge from '../components/ScoreGauge'
import Layout from '../components/Layout'

const today = () => new Date().toISOString().split('T')[0]

function StatCard({ label, value, max, color, link, unit = 'pts' }) {
  const pct = Math.max(0, Math.min((value / max) * 100, 100))
  return (
    <Link to={link} className="block bg-dark-800 border border-dark-600 rounded-xl p-5 hover:border-gold-500 transition-colors group">
      <div className="flex justify-between items-start mb-3">
        <span className="text-gray-400 text-sm font-medium">{label}</span>
        <span className="text-xs text-gray-600 group-hover:text-gold-400 transition-colors">Log →</span>
      </div>
      <div className="flex items-end gap-1 mb-3">
        <span className="text-3xl font-black" style={{ color }}>{value >= 0 ? '+' : ''}{value}</span>
        <span className="text-gray-500 text-sm mb-1">/ {max} {unit}</span>
      </div>
      <div className="w-full bg-dark-600 rounded-full h-1.5">
        <div
          className="h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [scores, setScores] = useState({ exercise: 0, food: 0, sleep: 0, water: 0 })
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    fetchTodayData()
  }, [user])

  const fetchTodayData = async () => {
    const date = today()

    const [exRes, foodRes, sleepRes, waterRes] = await Promise.all([
      supabase.from('exercises').select('score').eq('user_id', user.id).eq('date', date),
      supabase.from('food_logs').select('score').eq('user_id', user.id).eq('date', date),
      supabase.from('sleep_logs').select('score').eq('user_id', user.id).eq('date', date).maybeSingle(),
      supabase.from('water_logs').select('score').eq('user_id', user.id).eq('date', date).maybeSingle(),
    ])

    const exercisePts = (exRes.data || []).reduce((s, r) => s + r.score, 0)
    const foodPts = (foodRes.data || []).reduce((s, r) => s + r.score, 0)
    const sleepPts = sleepRes.data?.score ?? 0
    const waterPts = waterRes.data?.score ?? 0

    setScores({ exercise: exercisePts, food: foodPts, sleep: sleepPts, water: waterPts })

    // Calculate streak
    const { data: streakData } = await supabase
      .from('daily_scores')
      .select('date')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(30)

    if (streakData) {
      let count = 0
      const today = new Date()
      for (let i = 0; i < streakData.length; i++) {
        const d = new Date(streakData[i].date)
        const diff = Math.round((today - d) / 86400000)
        if (diff === i || diff === i + 1) count++
        else break
      }
      setStreak(count)
    }

    setLoading(false)
  }

  const totalScore = calcDailyScore(scores)
  const color = scoreColor(totalScore)

  const tips = [
    { text: 'Log a workout to earn up to 20 pts', link: '/log/exercise', show: scores.exercise === 0 },
    { text: 'Track your meals to manage food score', link: '/log/food', show: true },
    { text: 'Log your sleep for up to 10 pts', link: '/log/sleep', show: scores.sleep === 0 },
    { text: 'Drink 8 glasses of water for 5 pts', link: '/log/water', show: scores.water < 5 },
  ].filter(t => t.show)

  return (
    <Layout>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-white">Today's Score</h1>
              <p className="text-gray-400 text-sm mt-1">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
            {streak > 1 && (
              <div className="bg-dark-800 border border-dark-600 rounded-xl px-4 py-3 text-center">
                <div className="text-2xl font-black text-gold-400">{streak}</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider">Day Streak</div>
              </div>
            )}
          </div>

          {/* Score gauge */}
          <div className="flex justify-center">
            <div className="bg-dark-800 border border-dark-600 rounded-2xl p-8 inline-block">
              <ScoreGauge score={totalScore} size={240} />
            </div>
          </div>

          {/* Category breakdown */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4">Breakdown</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Exercise" value={+scores.exercise.toFixed(1)} max={20} color="#FFD700" link="/log/exercise" />
              <StatCard label="Food" value={+scores.food.toFixed(1)} max={15} color={scores.food >= 0 ? '#22c55e' : '#ef4444'} link="/log/food" />
              <StatCard label="Sleep" value={scores.sleep} max={10} color="#a78bfa" link="/log/sleep" />
              <StatCard label="Water" value={scores.water} max={5} color="#38bdf8" link="/log/water" />
            </div>
          </div>

          {/* Quick tips */}
          {tips.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {tips.map((tip, i) => (
                  <Link
                    key={i}
                    to={tip.link}
                    className="flex items-center gap-3 bg-dark-800 border border-dark-600 hover:border-gold-500 rounded-xl px-4 py-3 transition-colors group"
                  >
                    <div className="w-2 h-2 rounded-full bg-gold-400" />
                    <span className="text-gray-300 text-sm group-hover:text-white transition-colors">{tip.text}</span>
                    <span className="ml-auto text-gray-600 group-hover:text-gold-400 text-sm">→</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Max score banner */}
          {totalScore >= SCORE_MAX && (
            <div className="bg-gold-400/10 border border-gold-400/40 rounded-2xl p-6 text-center">
              <div className="text-4xl font-black text-gold-400 mb-1">PERFECT DAY</div>
              <div className="text-gray-300 text-sm">You hit 50/50 today. Keep it up!</div>
            </div>
          )}
        </div>
      )}
    </Layout>
  )
}

// Scoring system — max 50 pts/day
// Exercise: 0–20  |  Food: -15 to +15  |  Sleep: 0–10  |  Water: 0–5

export const SCORE_MAX = 50

// ── Exercise ─────────────────────────────────────────────────
// intensity: 'light' | 'moderate' | 'intense'
// duration: minutes
export function scoreExercise(type, durationMins, intensity) {
  const intensityMult = { light: 0.5, moderate: 1.0, intense: 1.5 }
  const base = Math.min(durationMins / 60, 1) // 1 hr = max base
  const raw = base * 20 * (intensityMult[intensity] ?? 1.0)
  return +(Math.min(raw, 20).toFixed(1))
}

// ── Food ─────────────────────────────────────────────────────
const FOOD_SCORES = {
  // Healthy
  salad: 5,
  fruit: 4,
  vegetables: 4,
  smoothie: 3,
  oats: 3,
  grilled_chicken: 4,
  fish: 4,
  nuts: 3,
  yogurt: 2,
  // Neutral
  rice: 1,
  bread: 1,
  pasta: 1,
  egg: 2,
  // Junk / unhealthy
  burger: -4,
  pizza: -3,
  fries: -3,
  fried_chicken: -3,
  soda: -4,
  chips: -3,
  ice_cream: -2,
  candy: -3,
  alcohol: -5,
  // Custom fallback
  other_healthy: 2,
  other_neutral: 0,
  other_junk: -2,
}

export const FOOD_OPTIONS = Object.entries(FOOD_SCORES).map(([key, pts]) => ({
  key,
  label: key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
  pts,
}))

export function scoreFood(foodKey) {
  return FOOD_SCORES[foodKey] ?? 0
}

// Cap cumulative food score at ±15
export function clampFoodScore(total) {
  return Math.max(-15, Math.min(15, total))
}

// ── Sleep ─────────────────────────────────────────────────────
// Ideal: 7–9 hrs = 10 pts. <6 or >10 = 0
export function scoreSleep(hours) {
  if (hours >= 7 && hours <= 9) return 10
  if (hours >= 6 && hours < 7) return 7
  if (hours > 9 && hours <= 10) return 7
  if (hours >= 5 && hours < 6) return 4
  if (hours > 10) return 4
  return 0
}

// ── Water ─────────────────────────────────────────────────────
// 8 glasses = 5 pts; scaled linearly, max 5
export function scoreWater(glasses) {
  return +(Math.min((glasses / 8) * 5, 5).toFixed(1))
}

// ── Daily total ───────────────────────────────────────────────
export function calcDailyScore({ exercisePts, foodPts, sleepPts, waterPts }) {
  const total = exercisePts + clampFoodScore(foodPts) + sleepPts + waterPts
  return +(Math.max(0, Math.min(SCORE_MAX, total)).toFixed(1))
}

export function scoreColor(score) {
  const pct = score / SCORE_MAX
  if (pct >= 0.8) return '#22c55e'   // green
  if (pct >= 0.5) return '#FFD700'   // gold
  if (pct >= 0.3) return '#f97316'   // orange
  return '#ef4444'                    // red
}

export function scoreLabel(score) {
  const pct = score / SCORE_MAX
  if (pct >= 0.8) return 'Excellent'
  if (pct >= 0.6) return 'Great'
  if (pct >= 0.4) return 'Good'
  if (pct >= 0.2) return 'Fair'
  return 'Poor'
}

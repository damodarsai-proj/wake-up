import { scoreColor, scoreLabel, SCORE_MAX } from '../lib/scoring'

export default function ScoreGauge({ score, size = 200 }) {
  const radius = size * 0.38
  const cx = size / 2
  const cy = size / 2
  const circumference = Math.PI * radius  // half circle arc
  const pct = Math.max(0, Math.min(score / SCORE_MAX, 1))
  const offset = circumference * (1 - pct)
  const color = scoreColor(score)
  const label = scoreLabel(score)

  // Tick marks
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const angle = Math.PI * (i / 10) // 0 to π
    const cos = Math.cos(Math.PI - angle)
    const sin = Math.sin(Math.PI - angle)
    const r1 = radius + 8
    const r2 = radius + (i % 5 === 0 ? 18 : 13)
    return {
      x1: cx + r1 * cos,
      y1: cy - r1 * sin,
      x2: cx + r2 * cos,
      y2: cy - r2 * sin,
      major: i % 5 === 0,
    }
  })

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.65} viewBox={`0 0 ${size} ${size * 0.65}`}>
        {/* Background arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="#2a2a2a"
          strokeWidth={size * 0.07}
          strokeLinecap="round"
        />
        {/* Colored progress arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={size * 0.07}
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={offset}
          style={{ filter: `drop-shadow(0 0 ${size * 0.04}px ${color})` }}
        />
        {/* Tick marks */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={t.major ? '#555' : '#333'}
            strokeWidth={t.major ? 2 : 1}
          />
        ))}
        {/* Score number */}
        <text
          x={cx}
          y={cy - size * 0.04}
          textAnchor="middle"
          fill={color}
          fontSize={size * 0.22}
          fontWeight="900"
          fontFamily="Inter, sans-serif"
        >
          {score.toFixed(1)}
        </text>
        {/* /50 */}
        <text
          x={cx}
          y={cy + size * 0.1}
          textAnchor="middle"
          fill="#555"
          fontSize={size * 0.07}
          fontFamily="Inter, sans-serif"
        >
          / {SCORE_MAX}
        </text>
      </svg>
      <span
        className="text-xl font-bold tracking-widest uppercase mt-1"
        style={{ color }}
      >
        {label}
      </span>
    </div>
  )
}

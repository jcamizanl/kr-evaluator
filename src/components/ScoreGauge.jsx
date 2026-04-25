import styles from './ScoreGauge.module.css'

export default function ScoreGauge({ score, size = 88, strokeWidth = 7, label }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  const color =
    score >= 75 ? 'var(--score-high)' :
    score >= 50 ? 'var(--score-mid)' :
    'var(--score-low)'

  return (
    <div className={styles.gauge}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: 'stroke-dashoffset 1s ease, stroke 0.3s ease',
            filter: `drop-shadow(0 0 6px ${color})`,
          }}
        />
        <text
          x={size / 2}
          y={size / 2 + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize={size * 0.22}
          fontFamily="var(--font-mono)"
          fontWeight="500"
        >
          {score}
        </text>
      </svg>
      {label && <p className={styles.label}>{label}</p>}
    </div>
  )
}

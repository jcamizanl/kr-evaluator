import { useState } from 'react'
import ScoreGauge from './ScoreGauge.jsx'
import styles from './KRCard.module.css'

const STATUS_CONFIG = {
  bien: { label: 'Bien redactado', color: 'var(--good)', bg: 'var(--good-dim)', icon: '✓' },
  mejorar: { label: 'Puede mejorar', color: 'var(--warn)', bg: 'var(--warn-dim)', icon: '⚠' },
  cambiar: { label: 'Debe cambiarse', color: 'var(--bad)', bg: 'var(--bad-dim)', icon: '✕' },
}

const SCORE_LABELS = {
  redaccion: 'Redacción',
  medibilidad: 'Medibilidad',
  temporalidad: 'Temporalidad',
  ambicion: 'Ambición',
  alineacion: 'Alineación',
}

export default function KRCard({ kr, index }) {
  const [expanded, setExpanded] = useState(false)
  const status = STATUS_CONFIG[kr.status] || STATUS_CONFIG.mejorar

  return (
    <div className={`${styles.card} slide-up`} style={{ animationDelay: `${index * 80}ms` }}>
      {/* Header */}
      <div className={styles.header} onClick={() => setExpanded(!expanded)}>
        <div className={styles.headerLeft}>
          <span className={styles.index} style={{ borderColor: status.color, color: status.color }}>
            KR {kr.id}
          </span>
          <span
            className={styles.statusBadge}
            style={{ background: status.bg, color: status.color, borderColor: `${status.color}40` }}
          >
            <span>{status.icon}</span>
            {status.label}
          </span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.scoreLabel}>{kr.score_total}</span>
          <span className={styles.chevron} data-open={expanded}>›</span>
        </div>
      </div>

      {/* Original text */}
      <div className={styles.originalText}>
        <span className={styles.origLabel}>Original</span>
        <p className={styles.origContent}>"{kr.original}"</p>
      </div>

      {/* Collapsed preview: mini score bars */}
      {!expanded && (
        <div className={styles.miniScores}>
          {Object.entries(kr.scores).map(([key, val]) => (
            <div key={key} className={styles.miniBar}>
              <span className={styles.miniLabel}>{SCORE_LABELS[key]}</span>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{
                    width: `${val}%`,
                    background: val >= 75 ? 'var(--good)' : val >= 50 ? 'var(--warn)' : 'var(--bad)',
                  }}
                />
              </div>
              <span className={styles.miniVal}>{val}</span>
            </div>
          ))}
        </div>
      )}

      {/* Expanded content */}
      {expanded && (
        <div className={styles.expanded}>
          {/* Score gauges */}
          <div className={styles.gaugeRow}>
            {Object.entries(kr.scores).map(([key, val]) => (
              <ScoreGauge key={key} score={val} size={72} strokeWidth={6} label={SCORE_LABELS[key]} />
            ))}
          </div>

          {/* Strengths */}
          {kr.fortalezas?.length > 0 && (
            <div className={styles.section}>
              <h4 className={styles.sectionTitle} data-type="good">
                <span className={styles.dot} style={{ background: 'var(--good)' }} />
                Fortalezas
              </h4>
              <ul className={styles.list}>
                {kr.fortalezas.map((f, i) => (
                  <li key={i} className={styles.listItem} data-type="good">{f}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {kr.debilidades?.length > 0 && (
            <div className={styles.section}>
              <h4 className={styles.sectionTitle} data-type="bad">
                <span className={styles.dot} style={{ background: 'var(--bad)' }} />
                Áreas de mejora
              </h4>
              <ul className={styles.list}>
                {kr.debilidades.map((d, i) => (
                  <li key={i} className={styles.listItem} data-type="bad">{d}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Alternative */}
          {kr.alternativa && (
            <div className={styles.alternative}>
              <div className={styles.altHeader}>
                <span className={styles.altIcon}>✦</span>
                <span className={styles.altTitle}>Versión sugerida</span>
              </div>
              <p className={styles.altText}>"{kr.alternativa}"</p>
              {kr.razon_alternativa && (
                <p className={styles.altReason}>{kr.razon_alternativa}</p>
              )}
            </div>
          )}
        </div>
      )}

      <button className={styles.toggleBtn} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Ver menos ▲' : 'Ver análisis completo ▼'}
      </button>
    </div>
  )
}

import ScoreGauge from './ScoreGauge.jsx'
import KRCard from './KRCard.jsx'
import styles from './EvaluationSummary.module.css'

export default function EvaluationSummary({ result, fileName, onReset }) {
  const { summary, krs, recomendaciones_generales } = result

  const bien = krs.filter((k) => k.status === 'bien').length
  const mejorar = krs.filter((k) => k.status === 'mejorar').length
  const cambiar = krs.filter((k) => k.status === 'cambiar').length

  return (
    <div className={styles.root}>
      {/* Top bar */}
      <div className={styles.topBar}>
        <div className={styles.fileInfo}>
          <span className={styles.fileIcon}>◈</span>
          <span className={styles.fileName}>{fileName}</span>
        </div>
        <button className={styles.newBtn} onClick={onReset}>
          + Nueva evaluación
        </button>
      </div>

      {/* Hero summary */}
      <div className={styles.hero}>
        <div className={styles.heroLeft}>
          <p className={styles.heroEyebrow}>Evaluación OKR</p>
          <h2 className={styles.heroDiagnosis}>{summary.diagnosis}</h2>
          <div className={styles.countBadges}>
            <span className={styles.countBadge} data-type="good">
              <strong>{bien}</strong> bien
            </span>
            <span className={styles.countBadge} data-type="warn">
              <strong>{mejorar}</strong> por mejorar
            </span>
            <span className={styles.countBadge} data-type="bad">
              <strong>{cambiar}</strong> a cambiar
            </span>
          </div>
        </div>
        <div className={styles.heroRight}>
          <ScoreGauge score={summary.overall_score} size={120} strokeWidth={9} />
          <p className={styles.heroScoreLabel}>Score general</p>
        </div>
      </div>

      {/* Breakdown strip */}
      <div className={styles.strip}>
        <div className={styles.stripItem} data-type="good">
          <span className={styles.stripNum}>{bien}</span>
          <span className={styles.stripLabel}>✓ Bien</span>
        </div>
        <div className={styles.stripDivider} />
        <div className={styles.stripItem} data-type="warn">
          <span className={styles.stripNum}>{mejorar}</span>
          <span className={styles.stripLabel}>⚠ Mejorar</span>
        </div>
        <div className={styles.stripDivider} />
        <div className={styles.stripItem} data-type="bad">
          <span className={styles.stripNum}>{cambiar}</span>
          <span className={styles.stripLabel}>✕ Cambiar</span>
        </div>
        <div className={styles.stripDivider} />
        <div className={styles.stripItem}>
          <span className={styles.stripNum}>{summary.total_krs}</span>
          <span className={styles.stripLabel}>Total KRs</span>
        </div>
      </div>

      {/* KR Cards */}
      <section className={styles.section}>
        <h3 className={styles.sectionHeading}>
          <span className={styles.sectionLine} />
          Análisis por Key Result
        </h3>
        <div className={styles.cards}>
          {krs.map((kr, i) => (
            <KRCard key={kr.id} kr={kr} index={i} />
          ))}
        </div>
      </section>

      {/* General recommendations */}
      {recomendaciones_generales?.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>
            <span className={styles.sectionLine} />
            Recomendaciones estratégicas
          </h3>
          <div className={styles.recGrid}>
            {recomendaciones_generales.map((rec, i) => (
              <div key={i} className={styles.recCard} style={{ animationDelay: `${i * 100}ms` }}>
                <span className={styles.recNum}>{String(i + 1).padStart(2, '0')}</span>
                <p className={styles.recText}>{rec}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

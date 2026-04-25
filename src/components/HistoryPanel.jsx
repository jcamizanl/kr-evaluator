import styles from './HistoryPanel.module.css'

export default function HistoryPanel({ history, onSelect, onDelete, onClear }) {
  if (!history.length) return null

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>Evaluaciones anteriores</span>
        <button className={styles.clearBtn} onClick={onClear} title="Borrar historial">
          Limpiar
        </button>
      </div>
      <div className={styles.list}>
        {history.map((item) => {
          const score = item.result?.summary?.overall_score ?? 0
          const color = score >= 75 ? 'var(--good)' : score >= 50 ? 'var(--warn)' : 'var(--bad)'
          return (
            <div key={item.id} className={styles.item} onClick={() => onSelect(item)}>
              <div className={styles.itemLeft}>
                <span className={styles.itemScore} style={{ color }}>
                  {score}
                </span>
                <div className={styles.itemMeta}>
                  <span className={styles.itemName}>{item.fileName}</span>
                  <span className={styles.itemDate}>{new Date(item.date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
              <button
                className={styles.deleteBtn}
                onClick={(e) => { e.stopPropagation(); onDelete(item.id) }}
                title="Eliminar"
              >
                ×
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useRef, useState } from 'react'
import styles from './FileUploader.module.css'

const FILE_ICONS = {
  pdf: (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="8" fill="rgba(239,68,68,0.1)"/>
      <path d="M10 8h14l8 8v22a2 2 0 01-2 2H10a2 2 0 01-2-2V10a2 2 0 012-2z" fill="none" stroke="#ef4444" strokeWidth="1.5"/>
      <path d="M24 8v8h8" fill="none" stroke="#ef4444" strokeWidth="1.5"/>
      <text x="20" y="28" textAnchor="middle" fill="#ef4444" fontSize="7" fontWeight="600" fontFamily="DM Mono, monospace">PDF</text>
    </svg>
  ),
  ppt: (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="8" fill="rgba(245,158,11,0.1)"/>
      <path d="M10 8h14l8 8v22a2 2 0 01-2 2H10a2 2 0 01-2-2V10a2 2 0 012-2z" fill="none" stroke="#f59e0b" strokeWidth="1.5"/>
      <path d="M24 8v8h8" fill="none" stroke="#f59e0b" strokeWidth="1.5"/>
      <text x="20" y="28" textAnchor="middle" fill="#f59e0b" fontSize="7" fontWeight="600" fontFamily="DM Mono, monospace">PPT</text>
    </svg>
  ),
  image: (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="8" fill="rgba(0,212,170,0.1)"/>
      <rect x="8" y="10" width="24" height="20" rx="2" fill="none" stroke="#00d4aa" strokeWidth="1.5"/>
      <circle cx="14" cy="17" r="2.5" fill="none" stroke="#00d4aa" strokeWidth="1.5"/>
      <path d="M8 26l7-6 5 4 4-3 8 8" fill="none" stroke="#00d4aa" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  ),
}

const ACCEPT = '.pdf,.ppt,.pptx,.png,.jpg,.jpeg,.webp'

export default function FileUploader({ onFile, parsing }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragging(e.type === 'dragover' || e.type === 'dragenter')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onFile(file)
  }

  const handleChange = (e) => {
    const file = e.target.files?.[0]
    if (file) onFile(file)
    e.target.value = ''
  }

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.zone} ${dragging ? styles.dragging : ''} ${parsing ? styles.loading : ''}`}
        onClick={() => !parsing && inputRef.current?.click()}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && !parsing && inputRef.current?.click()}
        aria-label="Área de carga de archivo"
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={handleChange}
          className={styles.input}
          disabled={parsing}
        />

        {parsing ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner} />
            <p className={styles.loadingText}>Extrayendo contenido del archivo...</p>
          </div>
        ) : (
          <>
            <div className={styles.iconRow}>
              {FILE_ICONS.pdf}
              {FILE_ICONS.ppt}
              {FILE_ICONS.image}
            </div>
            <p className={styles.headline}>
              Arrastra tu archivo aquí
            </p>
            <p className={styles.sub}>o haz clic para seleccionar</p>
            <div className={styles.typesBadges}>
              <span className={styles.badge} data-type="pdf">PDF</span>
              <span className={styles.badge} data-type="ppt">PPT · PPTX</span>
              <span className={styles.badge} data-type="img">PNG · JPG · WEBP</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

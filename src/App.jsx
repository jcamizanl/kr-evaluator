import { useState } from 'react'
import FileUploader from './components/FileUploader.jsx'
import EvaluationSummary from './components/EvaluationSummary.jsx'
import HistoryPanel from './components/HistoryPanel.jsx'
import { useKREvaluator } from './hooks/useKREvaluator.js'
import { useFileParser } from './hooks/useFileParser.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import styles from './App.module.css'

export default function App() {
  const [currentResult, setCurrentResult] = useState(null)
  const [currentFile, setCurrentFile] = useState(null)
  const [globalError, setGlobalError] = useState(null)

  const { evaluate, loading: evaluating, error: evalError, setError: setEvalError } = useKREvaluator()
  const { parseFile, parsing, parseError, setParseError } = useFileParser()
  const [history, setHistory] = useLocalStorage('kr_history', [])

  const error = globalError || parseError || evalError

  const handleFile = async (file) => {
    setGlobalError(null)
    setParseError(null)
    setEvalError(null)
    setCurrentResult(null)

    try {
      const { text, fileName } = await parseFile(file)
      if (!text || text.length < 20) {
        setGlobalError('No se pudo extraer texto del archivo. Verifica que contenga contenido legible.')
        return
      }

      const result = await evaluate(text)

      const entry = {
        id: Date.now(),
        fileName: file.name,
        date: new Date().toISOString(),
        result,
      }

      setHistory((prev) => [entry, ...prev.slice(0, 19)])
      setCurrentResult(result)
      setCurrentFile(file.name)
    } catch (err) {
      // errors already set in hooks
    }
  }

  const handleSelectHistory = (item) => {
    setCurrentResult(item.result)
    setCurrentFile(item.fileName)
    setGlobalError(null)
  }

  const handleDeleteHistory = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
  }

  const handleClearHistory = () => {
    setHistory([])
  }

  const handleReset = () => {
    setCurrentResult(null)
    setCurrentFile(null)
    setGlobalError(null)
    setParseError(null)
    setEvalError(null)
  }

  const isLoading = parsing || evaluating

  return (
    <div className={styles.app}>
      {/* Background grid decoration */}
      <div className={styles.bgGrid} aria-hidden />

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoMark}>◆</span>
            <span className={styles.logoText}>KR<span>Evaluator</span></span>
          </div>
          <p className={styles.headerTagline}>Evaluación experta de Key Results con IA</p>
        </div>
      </header>

      <main className={styles.main}>
        {!currentResult ? (
          <div className={styles.uploadLayout}>
            {/* Left: uploader */}
            <div className={styles.uploadCol}>
              <div className={styles.uploadHeading}>
                <h1 className={styles.h1}>
                  Evalúa la calidad<br />
                  <em>de tus Key Results</em>
                </h1>
                <p className={styles.h1Sub}>
                  Sube un archivo PPT, PDF o foto con tus KRs y obtén un diagnóstico experto: redacción, medibilidad, temporalidad y sugerencias de mejora.
                </p>
              </div>

              <FileUploader onFile={handleFile} parsing={isLoading} />

              {/* Loading status */}
              {isLoading && (
                <div className={styles.statusBar}>
                  <div className={styles.statusDot} />
                  <span>
                    {parsing ? 'Extrayendo texto del archivo...' : 'Analizando KRs con IA experta...'}
                  </span>
                </div>
              )}

              {/* Error */}
              {error && !isLoading && (
                <div className={styles.errorBox}>
                  <span className={styles.errorIcon}>⚠</span>
                  <div>
                    <p className={styles.errorTitle}>Error al procesar</p>
                    <p className={styles.errorMsg}>{error}</p>
                  </div>
                  <button className={styles.errorClose} onClick={() => { setGlobalError(null); setParseError(null); setEvalError(null) }}>×</button>
                </div>
              )}

              {/* Tips */}
              <div className={styles.tipsGrid}>
                {[
                  { icon: '◎', text: 'Redacción clara y específica' },
                  { icon: '◑', text: 'Métrica con baseline y meta' },
                  { icon: '◷', text: 'Fecha límite definida' },
                  { icon: '◈', text: 'Ambición realista' },
                ].map((tip, i) => (
                  <div key={i} className={styles.tip}>
                    <span className={styles.tipIcon}>{tip.icon}</span>
                    <span className={styles.tipText}>{tip.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: history */}
            <div className={styles.historyCol}>
              <HistoryPanel
                history={history}
                onSelect={handleSelectHistory}
                onDelete={handleDeleteHistory}
                onClear={handleClearHistory}
              />
              {!history.length && (
                <div className={styles.historyEmpty}>
                  <span className={styles.historyEmptyIcon}>◌</span>
                  <p>El historial de evaluaciones aparecerá aquí</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <EvaluationSummary
            result={currentResult}
            fileName={currentFile}
            onReset={handleReset}
          />
        )}
      </main>

      <footer className={styles.footer}>
        <p>Powered by Claude · Evaluador experto de OKRs</p>
      </footer>
    </div>
  )
}

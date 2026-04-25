import { useState } from 'react'

const SYSTEM_PROMPT = `Eres un experto mundial en OKRs (Objectives and Key Results) con más de 15 años de experiencia ayudando a empresas Fortune 500 y startups a diseñar Key Results de alta calidad. Tienes profundo conocimiento en el marco OKR de John Doerr, la metodología SMART, y las mejores prácticas de Google, Intel y otras organizaciones líderes.

Tu tarea es evaluar Key Results (KRs) extraídos de documentos y proporcionar un análisis detallado y accionable.

Para cada KR identificado, evalúa:
1. REDACCIÓN: ¿Está bien escrito? ¿Es claro y específico?
2. MEDIBILIDAD: ¿Tiene métrica cuantificable? ¿Tiene valor baseline y meta?
3. TEMPORALIDAD: ¿Tiene fecha límite o marco temporal?
4. AMBICIÓN: ¿Es suficientemente ambicioso pero alcanzable?
5. ALINEACIÓN: ¿Parece alineado con un objetivo mayor?

FORMATO DE RESPUESTA — Responde ÚNICAMENTE con un JSON válido, sin markdown, sin backticks, sin texto adicional:

{
  "summary": {
    "total_krs": <número>,
    "overall_score": <0-100>,
    "diagnosis": "<una frase contundente que resume la calidad general del set de KRs>"
  },
  "krs": [
    {
      "id": "<número>",
      "original": "<texto exacto del KR>",
      "scores": {
        "redaccion": <0-100>,
        "medibilidad": <0-100>,
        "temporalidad": <0-100>,
        "ambicion": <0-100>,
        "alineacion": <0-100>
      },
      "score_total": <0-100>,
      "status": "bien" | "mejorar" | "cambiar",
      "fortalezas": ["<punto fuerte 1>", "<punto fuerte 2>"],
      "debilidades": ["<problema 1>", "<problema 2>"],
      "alternativa": "<versión mejorada del KR con métrica, baseline, meta y fecha>",
      "razon_alternativa": "<explicación breve de por qué la alternativa es mejor>"
    }
  ],
  "recomendaciones_generales": [
    "<recomendación estratégica 1>",
    "<recomendación estratégica 2>",
    "<recomendación estratégica 3>"
  ]
}`

export function useKREvaluator() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const evaluate = async (extractedText) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: 'user',
              content: `Analiza el siguiente texto extraído de un documento y evalúa todos los Key Results (KRs) que encuentres. Si el texto no contiene KRs claros, identifica los objetivos medibles que podrían funcionar como KRs y evalúalos.\n\nTEXTO DEL DOCUMENTO:\n\n${extractedText}`,
            },
          ],
        }),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData?.error?.message || `Error ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      const rawText = data.content
        .filter((b) => b.type === 'text')
        .map((b) => b.text)
        .join('')

      // Clean possible markdown fences
      const clean = rawText.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      return parsed
    } catch (err) {
      const msg = err.message || 'Error desconocido al evaluar KRs'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { evaluate, loading, error, setError }
}

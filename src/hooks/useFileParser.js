import { useState } from 'react'

const ACCEPTED_TYPES = {
  'application/pdf': 'pdf',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'image/png': 'image',
  'image/jpeg': 'image',
  'image/jpg': 'image',
  'image/webp': 'image',
  'image/gif': 'image',
}

export function useFileParser() {
  const [parsing, setParsing] = useState(false)
  const [parseError, setParseError] = useState(null)

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

  const parseImage = async (file) => {
    const base64 = await toBase64(file)
    // Send image directly to Claude for OCR-like extraction
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: file.type, data: base64 },
              },
              {
                type: 'text',
                text: 'Extrae todo el texto visible en esta imagen, especialmente cualquier objetivo, meta, KR (Key Result), o indicador de desempeño. Transcribe el texto tal como aparece, manteniendo la estructura y numeración si la hay.',
              },
            ],
          },
        ],
      }),
    })
    if (!response.ok) throw new Error('Error al procesar la imagen')
    const data = await response.json()
    return data.content.map((b) => b.text || '').join('\n')
  }

  const parsePDF = async (file) => {
    // Use pdfjs-dist via CDN worker
    const pdfjsLib = await import('pdfjs-dist')
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`

    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    let fullText = ''

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      const pageText = content.items.map((item) => item.str).join(' ')
      fullText += `[Página ${i}]\n${pageText}\n\n`
    }

    return fullText.trim()
  }

  const parsePPTX = async (file) => {
    // For PPTX: use Claude vision on slides (convert to base64 and send)
    // Since we can't render PPTX in browser without heavy libs, 
    // we'll read raw XML from the zip
    const JSZip = (await import('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js')).default
    const arrayBuffer = await file.arrayBuffer()
    
    try {
      const zip = await JSZip.loadAsync(arrayBuffer)
      const slideFiles = Object.keys(zip.files).filter(
        (name) => name.startsWith('ppt/slides/slide') && name.endsWith('.xml')
      ).sort()

      let fullText = ''
      for (const slideName of slideFiles) {
        const slideXml = await zip.files[slideName].async('text')
        // Extract text between <a:t> tags
        const matches = slideXml.match(/<a:t[^>]*>([^<]+)<\/a:t>/g) || []
        const texts = matches.map((m) => m.replace(/<[^>]+>/g, '').trim()).filter(Boolean)
        const slideNum = slideName.match(/slide(\d+)/)?.[1] || '?'
        if (texts.length) {
          fullText += `[Slide ${slideNum}]\n${texts.join('\n')}\n\n`
        }
      }
      return fullText.trim() || 'No se pudo extraer texto del archivo PowerPoint.'
    } catch {
      return 'No se pudo procesar el archivo PowerPoint. Intenta con una imagen o PDF.'
    }
  }

  const parseFile = async (file) => {
    setParsing(true)
    setParseError(null)

    const fileType = ACCEPTED_TYPES[file.type]
    if (!fileType) {
      const err = 'Tipo de archivo no soportado. Usa PDF, PPT/PPTX o imagen (PNG, JPG, WEBP).'
      setParseError(err)
      setParsing(false)
      throw new Error(err)
    }

    try {
      let text = ''
      if (fileType === 'image') {
        text = await parseImage(file)
      } else if (fileType === 'pdf') {
        text = await parsePDF(file)
      } else {
        text = await parsePPTX(file)
      }

      if (!text || text.length < 10) {
        throw new Error('No se pudo extraer texto del archivo. Verifica que el documento contenga texto legible.')
      }

      return { text, fileType, fileName: file.name }
    } catch (err) {
      const msg = err.message || 'Error al procesar el archivo'
      setParseError(msg)
      throw err
    } finally {
      setParsing(false)
    }
  }

  return { parseFile, parsing, parseError, setParseError, ACCEPTED_TYPES }
}

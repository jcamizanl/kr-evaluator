# KR Evaluator — Evaluador inteligente de Key Results

Aplicación React + Vite que evalúa la calidad de tus Key Results (KRs) usando la API de Claude como experto en OKRs.

## Estructura del proyecto

```
kr-evaluator/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.module.css
    ├── index.css
    ├── components/
    │   ├── FileUploader.jsx        # Zona de carga con drag & drop
    │   ├── FileUploader.module.css
    │   ├── EvaluationSummary.jsx   # Resumen general de la evaluación
    │   ├── EvaluationSummary.module.css
    │   ├── KRCard.jsx              # Tarjeta expandible por cada KR
    │   ├── KRCard.module.css
    │   ├── ScoreGauge.jsx          # Gauge circular de puntuación
    │   ├── ScoreGauge.module.css
    │   ├── HistoryPanel.jsx        # Panel de historial (localStorage)
    │   └── HistoryPanel.module.css
    └── hooks/
        ├── useKREvaluator.js       # Llama a Claude API para evaluar KRs
        ├── useFileParser.js        # Extrae texto de PDF, PPTX e imágenes
        └── useLocalStorage.js      # Hook genérico de persistencia
```

## Funcionalidades

- **Carga de archivos**: PDF, PPT/PPTX e imágenes (PNG, JPG, WEBP) con drag & drop
- **Extracción de texto**: PDF con pdfjs-dist, PPTX con parseo de XML interno, imágenes con visión de Claude
- **Evaluación experta**: Claude analiza cada KR en 5 dimensiones (redacción, medibilidad, temporalidad, ambición, alineación)
- **Clasificación**: Cada KR se clasifica como ✓ Bien / ⚠ Mejorar / ✕ Cambiar
- **Alternativas**: Se genera una versión mejorada de cada KR con métrica, baseline, meta y fecha
- **Recomendaciones estratégicas**: Consejos generales para el set de KRs
- **Historial persistente**: Últimas 20 evaluaciones guardadas en localStorage
- **Diseño dark profesional**: Tipografía DM Serif Display + DM Sans + DM Mono

## Instalación y uso

### 1. Instalar dependencias

```bash
cd kr-evaluator
npm install
```

### 2. Configurar la API key de Anthropic

La aplicación usa `anthropic-dangerous-direct-browser-access: true` para llamadas directas desde el navegador.

> ⚠️ **Para producción** usa un backend proxy que proteja tu API key.

Para desarrollo local, necesitas que el navegador pueda autenticarse. Opciones:

**Opción A — Variables de entorno con proxy (recomendado):**
Crea un backend Express/FastAPI que reciba las peticiones y añada el header de autenticación.

**Opción B — Extensión de navegador (solo dev):**
Usa una extensión como ModHeader para inyectar el header:
```
Authorization: Bearer sk-ant-xxxxx
```

**Opción C — Hardcodear temporalmente (solo pruebas locales):**
En `src/hooks/useKREvaluator.js` y `src/hooks/useFileParser.js`, añade el header:
```js
'x-api-key': 'sk-ant-tu-api-key-aqui',
```

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

### 4. Build para producción

```bash
npm run build
npm run preview
```

## Tecnologías

| Tecnología | Uso |
|---|---|
| React 18 + Vite | Framework y bundler |
| CSS Modules | Estilos con scope por componente |
| pdfjs-dist | Extracción de texto de PDFs |
| JSZip (CDN) | Parseo de archivos PPTX |
| Claude API | Evaluación experta de KRs + OCR de imágenes |
| localStorage | Persistencia del historial |

## Cómo funciona la evaluación

1. El usuario sube un archivo (PDF, PPT o imagen)
2. `useFileParser` extrae el texto según el tipo de archivo
3. `useKREvaluator` envía el texto a Claude con un system prompt de experto en OKRs
4. Claude devuelve un JSON estructurado con scores por dimensión, clasificación, debilidades, fortalezas y alternativa mejorada
5. La UI renderiza el resumen completo con gauges, barras y tarjetas expandibles
6. El resultado se guarda automáticamente en localStorage

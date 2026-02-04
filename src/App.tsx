import { useState, useCallback, useRef, useEffect } from 'react'

const CHAR_SETS = {
  simple: ' .:-=+*#%@',
  detailed: ' .\'"^,:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  blocks: ' ░▒▓█',
  minimal: ' .-:=+*#',
}

type CharSetKey = keyof typeof CHAR_SETS

function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [ascii, setAscii] = useState<string>('')
  const [width, setWidth] = useState(100)
  const [charSet, setCharSet] = useState<CharSetKey>('simple')
  const [inverted, setInverted] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const convertToAscii = useCallback((img: HTMLImageElement) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const aspectRatio = img.height / img.width
    const height = Math.floor(width * aspectRatio * 0.5) // 0.5 because chars are taller than wide

    canvas.width = width
    canvas.height = height

    ctx.drawImage(img, 0, 0, width, height)
    const imageData = ctx.getImageData(0, 0, width, height)
    const pixels = imageData.data

    const chars = CHAR_SETS[charSet]
    let result = ''

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4
        const r = pixels[i]
        const g = pixels[i + 1]
        const b = pixels[i + 2]
        
        // Calculate brightness (0-255)
        let brightness = (r * 0.299 + g * 0.587 + b * 0.114)
        
        if (inverted) {
          brightness = 255 - brightness
        }

        // Map brightness to character
        const charIndex = Math.floor((brightness / 255) * (chars.length - 1))
        result += chars[charIndex]
      }
      result += '\n'
    }

    setAscii(result)
  }, [width, charSet, inverted])

  useEffect(() => {
    if (image) {
      convertToAscii(image)
    }
  }, [image, convertToAscii])

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        setImage(img)
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(ascii)
  }

  const downloadAsTxt = () => {
    const blob = new Blob([ascii], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ascii-art.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-gray-900' : 'bg-gray-100'}`}>
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            ⬛ ASCII Art Generator
          </h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg transition-colors ${
              darkMode 
                ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
                : 'bg-white text-gray-600 hover:bg-gray-200 shadow'
            }`}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Panel - Upload & Controls */}
          <div className="space-y-4">
            {/* Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-blue-500 bg-blue-500/10'
                  : darkMode
                    ? 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
                    : 'border-gray-300 hover:border-gray-400 bg-white'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInput}
                className="hidden"
              />
              <div className={`text-5xl mb-4 ${isDragging ? 'animate-bounce' : ''}`}>
                🖼️
              </div>
              <p className={`text-lg font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Drop an image here or click to upload
              </p>
              <p className={`text-sm mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                Supports JPG, PNG, GIF, WebP
              </p>
            </div>

            {/* Controls */}
            <div className={`rounded-xl p-6 space-y-4 ${darkMode ? 'bg-gray-800' : 'bg-white shadow'}`}>
              <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Controls
              </h2>

              {/* Width Slider */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Width: {width} characters
                </label>
                <input
                  type="range"
                  min="30"
                  max="200"
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              {/* Character Set */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Character Set
                </label>
                <select
                  value={charSet}
                  onChange={(e) => setCharSet(e.target.value as CharSetKey)}
                  className={`w-full p-2 rounded-lg border transition-colors ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-gray-50 border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="simple">Simple (.:-=+*#%@)</option>
                  <option value="detailed">Detailed (70 chars)</option>
                  <option value="blocks">Blocks (░▒▓█)</option>
                  <option value="minimal">Minimal (.-:=+*#)</option>
                </select>
              </div>

              {/* Invert Toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inverted}
                  onChange={(e) => setInverted(e.target.checked)}
                  className="w-5 h-5 rounded accent-blue-500"
                />
                <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Invert colors
                </span>
              </label>
            </div>

            {/* Action Buttons */}
            {ascii && (
              <div className="flex gap-3">
                <button
                  onClick={copyToClipboard}
                  className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  📋 Copy to Clipboard
                </button>
                <button
                  onClick={downloadAsTxt}
                  className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                >
                  💾 Download .txt
                </button>
              </div>
            )}
          </div>

          {/* Right Panel - Preview */}
          <div className={`rounded-xl p-4 ${darkMode ? 'bg-gray-800' : 'bg-white shadow'}`}>
            <h2 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Preview
            </h2>
            {ascii ? (
              <pre
                className={`text-[4px] sm:text-[5px] md:text-[6px] leading-[1.1] font-mono overflow-auto max-h-[600px] whitespace-pre ${
                  darkMode ? 'text-green-400' : 'text-gray-800'
                }`}
              >
                {ascii}
              </pre>
            ) : (
              <div className={`h-64 flex items-center justify-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                <p>Upload an image to see ASCII art here</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={`text-center mt-8 text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          Built with ⚔️ by App Forge
        </div>
      </div>
    </div>
  )
}

export default App

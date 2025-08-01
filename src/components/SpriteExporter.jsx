import { useState, useRef } from 'react'
import { Download, FileText, Image, Code, Settings } from 'lucide-react'
import { toast } from 'react-hot-toast'

const SpriteExporter = ({ frames, spriteSize, fps, onExport }) => {
  const [exportFormat, setExportFormat] = useState('json')
  const [exportOptions, setExportOptions] = useState({
    includeMetadata: true,
    optimizeImages: true,
    generateSpriteSheet: false,
    columns: 4,
    rows: 4
  })
  const [isExporting, setIsExporting] = useState(false)
  const canvasRef = useRef(null)

  const exportFormats = [
    { id: 'json', name: 'JSON Data', icon: FileText, description: 'Complete sprite data with metadata' },
    { id: 'spritesheet', name: 'Sprite Sheet', icon: Image, description: 'PNG sprite sheet for game engines' },
    { id: 'phaser', name: 'Phaser.js', icon: Code, description: 'Phaser.js compatible format' },
    { id: 'unity', name: 'Unity 2D', icon: Code, description: 'Unity 2D compatible format' }
  ]

  const generateSpriteSheet = async () => {
    if (!canvasRef.current) return null

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    const totalFrames = frames.length
    const columns = exportOptions.columns
    const rows = Math.ceil(totalFrames / columns)
    
    canvas.width = spriteSize * columns
    canvas.height = spriteSize * rows
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Draw each frame
    frames.forEach((frame, index) => {
      const col = index % columns
      const row = Math.floor(index / columns)
      const x = col * spriteSize
      const y = row * spriteSize
      
      // Draw frame data
      frame.layers.body.forEach(point => {
        ctx.fillStyle = point.color
        ctx.beginPath()
        ctx.arc(
          x + point.x,
          y + point.y,
          point.size,
          0,
          2 * Math.PI
        )
        ctx.fill()
      })
      
      frame.layers.weapon.forEach(point => {
        ctx.fillStyle = point.color
        ctx.beginPath()
        ctx.arc(
          x + point.x,
          y + point.y,
          point.size,
          0,
          2 * Math.PI
        )
        ctx.fill()
      })
      
      frame.layers.effects.forEach(point => {
        ctx.fillStyle = point.color
        ctx.beginPath()
        ctx.arc(
          x + point.x,
          y + point.y,
          point.size,
          0,
          2 * Math.PI
        )
        ctx.fill()
      })
    })
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob)
      }, 'image/png', 0.9)
    })
  }

  const exportAsJSON = () => {
    const data = {
      metadata: {
        name: 'Soul Knight Character',
        version: '1.0.0',
        created: new Date().toISOString(),
        spriteSize,
        fps,
        frameCount: frames.length,
        layers: ['body', 'weapon', 'effects']
      },
      frames: frames.map((frame, index) => ({
        id: frame.id,
        index,
        layers: frame.layers
      })),
      animations: {
        idle: { start: 0, end: frames.length - 1, loop: true },
        walk: { start: 0, end: frames.length - 1, loop: true },
        attack: { start: 0, end: frames.length - 1, loop: false }
      }
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    return blob
  }

  const exportAsPhaser = () => {
    const data = {
      frames: frames.map((frame, index) => ({
        filename: `frame_${index.toString().padStart(3, '0')}.png`,
        frame: {
          x: (index % exportOptions.columns) * spriteSize,
          y: Math.floor(index / exportOptions.columns) * spriteSize,
          w: spriteSize,
          h: spriteSize
        },
        rotated: false,
        trimmed: false,
        spriteSourceSize: {
          x: 0,
          y: 0,
          w: spriteSize,
          h: spriteSize
        },
        sourceSize: {
          w: spriteSize,
          h: spriteSize
        }
      })),
      meta: {
        app: 'Soul Knight Sprite Creator',
        version: '1.0.0',
        image: 'sprite-sheet.png',
        format: 'RGBA8888',
        size: {
          w: spriteSize * exportOptions.columns,
          h: spriteSize * Math.ceil(frames.length / exportOptions.columns)
        },
        scale: '1'
      }
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    return blob
  }

  const exportAsUnity = () => {
    const data = {
      frames: frames.map((frame, index) => ({
        name: `frame_${index.toString().padStart(3, '0')}`,
        rect: {
          x: (index % exportOptions.columns) * spriteSize,
          y: Math.floor(index / exportOptions.columns) * spriteSize,
          width: spriteSize,
          height: spriteSize
        },
        pivot: { x: 0.5, y: 0.5 },
        border: { x: 0, y: 0, z: 0, w: 0 }
      })),
      meta: {
        app: 'Soul Knight Sprite Creator',
        version: '1.0.0',
        image: 'sprite-sheet.png',
        format: 'RGBA8888',
        size: {
          w: spriteSize * exportOptions.columns,
          h: spriteSize * Math.ceil(frames.length / exportOptions.columns)
        },
        scale: '1'
      }
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    return blob
  }

  const handleExport = async () => {
    setIsExporting(true)
    
    try {
      let blob
      let fileName
      
      switch (exportFormat) {
        case 'json':
          blob = exportAsJSON()
          fileName = 'soul-knight-sprite.json'
          break
          
        case 'spritesheet':
          blob = await generateSpriteSheet()
          fileName = 'soul-knight-spritesheet.png'
          break
          
        case 'phaser':
          blob = exportAsPhaser()
          fileName = 'soul-knight-phaser.json'
          break
          
        case 'unity':
          blob = exportAsUnity()
          fileName = 'soul-knight-unity.json'
          break
          
        default:
          throw new Error('Unknown export format')
      }
      
      // Download file
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
      URL.revokeObjectURL(url)
      
      toast.success(`${exportFormats.find(f => f.id === exportFormat).name} exported successfully!`)
      
      if (onExport) {
        onExport({ format: exportFormat, fileName, blob })
      }
      
    } catch (error) {
      console.error('Export error:', error)
      toast.error('Export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="sprite-exporter">
      <div className="exporter-header">
        <h3>💾 Export Sprite</h3>
        <Settings size={20} />
      </div>
      
      {/* Hidden canvas for sprite sheet generation */}
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />
      
      {/* Export Format Selection */}
      <div className="format-selection">
        <h4>Export Format</h4>
        <div className="format-grid">
          {exportFormats.map((format) => (
            <button
              key={format.id}
              className={`format-btn ${exportFormat === format.id ? 'active' : ''}`}
              onClick={() => setExportFormat(format.id)}
            >
              <format.icon size={24} />
              <div className="format-info">
                <span className="format-name">{format.name}</span>
                <span className="format-desc">{format.description}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
      
      {/* Export Options */}
      <div className="export-options">
        <h4>Options</h4>
        <div className="options-grid">
          <label className="option-item">
            <input
              type="checkbox"
              checked={exportOptions.includeMetadata}
              onChange={(e) => setExportOptions(prev => ({
                ...prev,
                includeMetadata: e.target.checked
              }))}
            />
            Include Metadata
          </label>
          
          <label className="option-item">
            <input
              type="checkbox"
              checked={exportOptions.optimizeImages}
              onChange={(e) => setExportOptions(prev => ({
                ...prev,
                optimizeImages: e.target.checked
              }))}
            />
            Optimize Images
          </label>
          
          {exportFormat === 'spritesheet' && (
            <>
              <div className="option-item">
                <label>Columns: {exportOptions.columns}</label>
                <input
                  type="range"
                  min="2"
                  max="8"
                  value={exportOptions.columns}
                  onChange={(e) => setExportOptions(prev => ({
                    ...prev,
                    columns: parseInt(e.target.value)
                  }))}
                />
              </div>
              
              <div className="option-item">
                <label>Rows: {exportOptions.rows}</label>
                <input
                  type="range"
                  min="2"
                  max="8"
                  value={exportOptions.rows}
                  onChange={(e) => setExportOptions(prev => ({
                    ...prev,
                    rows: parseInt(e.target.value)
                  }))}
                />
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Export Button */}
      <button
        className="export-button"
        onClick={handleExport}
        disabled={isExporting}
      >
        <Download size={20} />
        {isExporting ? 'Exporting...' : 'Export Sprite'}
      </button>
      
      {/* Preview */}
      {exportFormat === 'spritesheet' && (
        <div className="sprite-preview">
          <h4>Preview</h4>
          <div className="preview-info">
            <p>Sprite Sheet: {spriteSize * exportOptions.columns} × {spriteSize * Math.ceil(frames.length / exportOptions.columns)}</p>
            <p>Frames: {frames.length}</p>
            <p>FPS: {fps}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default SpriteExporter 
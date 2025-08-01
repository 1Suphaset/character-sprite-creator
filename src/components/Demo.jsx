import { useState, useRef, useEffect } from 'react'
import { Stage, Layer, Rect, Circle, Line, Group, Text } from 'react-konva'
import { 
  Palette, 
  Play, 
  Pause, 
  Download, 
  Settings, 
  Layers,
  Eye,
  EyeOff,
  RotateCcw,
  RotateCw,
  Trash2,
  Plus,
  Minus,
  Zap,
  Target,
  FolderOpen
} from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import EnhancedExporter from './EnhancedExporter'
import CharacterLibrary from './CharacterLibrary'

const Demo = () => {
  const [currentTool, setCurrentTool] = useState('brush')
  const [brushSize, setBrushSize] = useState(1) // Changed to 1 for pixel-perfect drawing
  const [currentColor, setCurrentColor] = useState('#ff6b6b')
  const [currentFrame, setCurrentFrame] = useState(0)
  const [frames, setFrames] = useState([
    { 
      id: 0, 
      layers: { 
        body: [
          // Head
          { x: 400, y: 280, color: '#ff6b6b', size: 1 },
          { x: 400, y: 300, color: '#ff6b6b', size: 1 },
          // Body
          { x: 400, y: 320, color: '#ff6b6b', size: 1 },
          { x: 400, y: 340, color: '#ff6b6b', size: 1 },
          { x: 400, y: 360, color: '#ff6b6b', size: 1 },
          // Arms
          { x: 380, y: 320, color: '#ff6b6b', size: 1 },
          { x: 420, y: 320, color: '#ff6b6b', size: 1 },
          // Legs
          { x: 390, y: 380, color: '#ff6b6b', size: 1 },
          { x: 410, y: 380, color: '#ff6b6b', size: 1 },
          // Eyes
          { x: 398, y: 285, color: '#ffffff', size: 1 },
          { x: 402, y: 285, color: '#ffffff', size: 1 },
          { x: 398, y: 287, color: '#000000', size: 1 },
          { x: 402, y: 287, color: '#000000', size: 1 }
        ], 
        weapon: [
          { x: 440, y: 320, color: '#f39c12', size: 1 },
          { x: 460, y: 320, color: '#e67e22', size: 1 },
          { x: 480, y: 320, color: '#e67e22', size: 1 }
        ], 
        effects: [] 
      } 
    }
  ])
  const [currentLayer, setCurrentLayer] = useState('body')
  const [isPlaying, setIsPlaying] = useState(false)
  const [fps, setFps] = useState(12)
  const [spriteSize, setSpriteSize] = useState(64)
  const [cellSize, setCellSize] = useState(64) // New: separate cell size
  const [showOnionSkin, setShowOnionSkin] = useState(true)
  const [isDrawing, setIsDrawing] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [showLibrary, setShowLibrary] = useState(false)
  const [playerPosition, setPlayerPosition] = useState({ x: 400, y: 300 })
  const [playerDirection, setPlayerDirection] = useState(1) // 1 = right, -1 = left
  const [weaponAngle, setWeaponAngle] = useState(0)
  const [keys, setKeys] = useState({})
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isShooting, setIsShooting] = useState(false)
  const [isRolling, setIsRolling] = useState(false)
  const [bullets, setBullets] = useState([])
  const [particles, setParticles] = useState([])

  const stageRef = useRef()
  const animationRef = useRef()

  // Color palette for Soul Knight style
  const colorPalette = [
    '#ff6b6b', '#ff8e8e', '#ffb3b3', '#ffd8d8', // Reds
    '#4ecdc4', '#6ee7df', '#8ef0e9', '#b3f5f0', // Teals
    '#45b7d1', '#6bc5d9', '#91d3e1', '#b7e1e9', // Blues
    '#96ceb4', '#a8d5c0', '#badccc', '#cce3d8', // Greens
    '#feca57', '#ffd27a', '#ffda9d', '#ffe2c0', // Yellows
    '#ff9ff3', '#ffb3f7', '#ffc7fb', '#ffdbff', // Pinks
    '#000000', '#333333', '#666666', '#999999', '#cccccc', '#ffffff' // Grays
  ]

  // Function to snap position to grid
  const snapToGrid = (x, y) => {
    const gridSize = spriteSize / 8 // 8x8 grid within each sprite cell
    const snappedX = Math.round(x / gridSize) * gridSize
    const snappedY = Math.round(y / gridSize) * gridSize
    return { x: snappedX, y: snappedY }
  }

  // Function to get pixel coordinates within sprite cell
  const getPixelCoordinates = (x, y) => {
    const cellX = Math.floor(x / cellSize) * cellSize
    const cellY = Math.floor(y / cellSize) * cellSize
    const pixelX = cellX + (Math.floor((x % cellSize) / (cellSize / 8)) * (cellSize / 8))
    const pixelY = cellY + (Math.floor((y % cellSize) / (cellSize / 8)) * (cellSize / 8))
    return { x: pixelX, y: pixelY }
  }

  // Handle drawing on canvas with pixel snapping
  const handleMouseDown = (e) => {
    if (previewMode) return
    setIsDrawing(true)
    const pos = e.target.getStage().getPointerPosition()
    const pixelPos = getPixelCoordinates(pos.x, pos.y)
    const newPoint = { x: pixelPos.x, y: pixelPos.y, color: currentColor, size: 1 }
    
    setFrames(prev => {
      const newFrames = [...prev]
      // Check if pixel already exists at this position
      const existingPixelIndex = newFrames[currentFrame].layers[currentLayer].findIndex(
        pixel => pixel.x === newPoint.x && pixel.y === newPoint.y
      )
      
      if (existingPixelIndex !== -1) {
        // Update existing pixel color
        newFrames[currentFrame].layers[currentLayer][existingPixelIndex].color = newPoint.color
      } else {
        // Add new pixel
        newFrames[currentFrame].layers[currentLayer].push(newPoint)
      }
      return newFrames
    })
  }

  const handleMouseMove = (e) => {
    if (previewMode) return
    if (!isDrawing) return
    
    const pos = e.target.getStage().getPointerPosition()
    const pixelPos = getPixelCoordinates(pos.x, pos.y)
    const newPoint = { x: pixelPos.x, y: pixelPos.y, color: currentColor, size: 1 }
    
    setFrames(prev => {
      const newFrames = [...prev]
      // Check if pixel already exists at this position
      const existingPixelIndex = newFrames[currentFrame].layers[currentLayer].findIndex(
        pixel => pixel.x === newPoint.x && pixel.y === newPoint.y
      )
      
      if (existingPixelIndex !== -1) {
        // Update existing pixel color
        newFrames[currentFrame].layers[currentLayer][existingPixelIndex].color = newPoint.color
      } else {
        // Add new pixel
        newFrames[currentFrame].layers[currentLayer].push(newPoint)
      }
      return newFrames
    })
  }

  const handleMouseUp = () => {
    setIsDrawing(false)
  }

  // Animation controls
  useEffect(() => {
    if (isPlaying) {
      animationRef.current = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % frames.length)
      }, 1000 / fps)
    } else {
      clearInterval(animationRef.current)
    }
    return () => clearInterval(animationRef.current)
  }, [isPlaying, fps, frames.length])

  // Preview mode controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: true }))
      
      // Handle shooting
      if (e.key === ' ' && previewMode) {
        e.preventDefault()
        handleShoot()
      }
      
      // Handle rolling
      if (e.key === 'Shift' && previewMode) {
        e.preventDefault()
        handleRoll()
      }
    }
    
    const handleKeyUp = (e) => {
      setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: false }))
    }

    const handleMouseDown = (e) => {
      if (previewMode) {
        handleShoot()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('mousedown', handleMouseDown)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('mousedown', handleMouseDown)
    }
  }, [previewMode])

  // Player movement in preview mode
  useEffect(() => {
    if (!previewMode) return
    
    const moveSpeed = 5
    setPlayerPosition(prev => {
      let newX = prev.x
      let newY = prev.y
      let newDirection = prev.direction || 1
      
      if (keys['a'] || keys['arrowleft']) {
        newX -= moveSpeed
        newDirection = -1
      }
      if (keys['d'] || keys['arrowright']) {
        newX += moveSpeed
        newDirection = 1
      }
      if (keys['w'] || keys['arrowup']) newY -= moveSpeed
      if (keys['s'] || keys['arrowdown']) newY += moveSpeed
      
      return { x: newX, y: newY, direction: newDirection }
    })
  }, [keys, previewMode])

  // Mouse tracking for weapon direction
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!previewMode) return
      const rect = stageRef.current.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top
      setMousePosition({ x: mouseX, y: mouseY })
      
      // Calculate weapon angle
      const dx = mouseX - playerPosition.x
      const dy = mouseY - playerPosition.y
      const angle = Math.atan2(dy, dx)
      setWeaponAngle(angle)
    }

    if (previewMode) {
      window.addEventListener('mousemove', handleMouseMove)
    }
    
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [previewMode, playerPosition])

  // Shooting mechanics
  const handleShoot = () => {
    if (isShooting) return
    
    setIsShooting(true)
    
    // Create bullet
    const bulletSpeed = 15
    const bulletX = playerPosition.x + Math.cos(weaponAngle) * 30
    const bulletY = playerPosition.y + Math.sin(weaponAngle) * 30
    const bulletVX = Math.cos(weaponAngle) * bulletSpeed
    const bulletVY = Math.sin(weaponAngle) * bulletSpeed
    
    const newBullet = {
      id: Date.now(),
      x: bulletX,
      y: bulletY,
      vx: bulletVX,
      vy: bulletVY,
      life: 60 // frames
    }
    
    setBullets(prev => [...prev, newBullet])
    
    // Create muzzle flash particles
    const flashParticles = Array.from({ length: 5 }, (_, i) => ({
      id: Date.now() + i,
      x: bulletX,
      y: bulletY,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      life: 20,
      color: '#feca57'
    }))
    
    setParticles(prev => [...prev, ...flashParticles])
    
    setTimeout(() => setIsShooting(false), 200)
  }

  // Rolling mechanics
  const handleRoll = () => {
    if (isRolling) return
    
    setIsRolling(true)
    
    // Create roll particles
    const rollParticles = Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      x: playerPosition.x + (Math.random() - 0.5) * 40,
      y: playerPosition.y + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      life: 30,
      color: '#4ecdc4'
    }))
    
    setParticles(prev => [...prev, ...rollParticles])
    
    setTimeout(() => setIsRolling(false), 500)
  }

  // Update bullets and particles
  useEffect(() => {
    if (!previewMode) return
    
    const updateInterval = setInterval(() => {
      setBullets(prev => 
        prev.map(bullet => ({
          ...bullet,
          x: bullet.x + bullet.vx,
          y: bullet.y + bullet.vy,
          life: bullet.life - 1
        })).filter(bullet => bullet.life > 0)
      )
      
      setParticles(prev => 
        prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          life: particle.life - 1
        })).filter(particle => particle.life > 0)
      )
    }, 16) // ~60 FPS
    
    return () => clearInterval(updateInterval)
  }, [previewMode])

  // Frame management
  const addFrame = () => {
    const newFrame = {
      id: frames.length,
      layers: { body: [], weapon: [], effects: [] }
    }
    setFrames(prev => [...prev, newFrame])
    setCurrentFrame(frames.length)
  }

  const clearLayer = () => {
    setFrames(prev => {
      const newFrames = [...prev]
      newFrames[currentFrame].layers[currentLayer] = []
      return newFrames
    })
  }

  // Export functions
  const exportSprite = () => {
    const data = {
      metadata: {
        name: 'Soul Knight Character',
        version: '1.0.0',
        created: new Date().toISOString(),
        spriteSize,
        fps,
        frameCount: frames.length,
        directions: ['left', 'right'],
        animations: {
          idle: { start: 0, end: frames.length - 1, loop: true },
          walk: { start: 0, end: frames.length - 1, loop: true },
          shoot: { start: 0, end: frames.length - 1, loop: false },
          roll: { start: 0, end: frames.length - 1, loop: false }
        }
      },
      frames: frames.map((frame, index) => ({
        id: frame.id,
        index,
        layers: frame.layers
      }))
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'soul-knight-sprite.json'
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success('Sprite exported successfully!')
  }

  const handleLoadCharacter = (character) => {
    // Load character data into current editor
    setFrames(character.frames)
    setSpriteSize(character.spriteSize)
    setCellSize(character.cellSize)
    setFps(character.fps)
    setCurrentFrame(0)
    setShowLibrary(false)
    toast.success(`Loaded ${character.name}`)
  }

  const handleNewCharacter = () => {
    // Reset to default state
    setFrames([{ 
      id: 0, 
      layers: { body: [], weapon: [], effects: [] } 
    }])
    setCurrentFrame(0)
    setSpriteSize(64)
    setCellSize(64)
    setFps(12)
    setShowLibrary(false)
    toast.success('Created new character')
  }

  const renderDrawingLayer = (layerData, opacity = 1) => {
    return layerData.map((point, i) => (
      <Rect
        key={i}
        x={point.x}
        y={point.y}
        width={cellSize / 8}
        height={cellSize / 8}
        fill={point.color}
        opacity={opacity}
      />
    ))
  }

  const renderOnionSkin = () => {
    if (!showOnionSkin) return null
    
    const prevFrame = frames[currentFrame - 1] || frames[frames.length - 1]
    const nextFrame = frames[currentFrame + 1] || frames[0]
    
    return (
      <>
        {renderDrawingLayer(prevFrame.layers[currentLayer], 0.2)}
        {renderDrawingLayer(nextFrame.layers[currentLayer], 0.2)}
      </>
    )
  }

  const renderCharacter = () => {
    const currentFrameData = frames[currentFrame]
    const direction = playerPosition.direction || 1
    
    return (
      <Group>
        {/* Render character layers */}
        {currentFrameData.layers.body.map((point, i) => (
          <Rect
            key={`body-${i}`}
            x={playerPosition.x + (point.x - 400) * direction}
            y={point.y}
            width={cellSize / 8}
            height={cellSize / 8}
            fill={point.color}
          />
        ))}
        
        {/* Render weapon with rotation */}
        {currentFrameData.layers.weapon.map((point, i) => {
          const weaponX = playerPosition.x + Math.cos(weaponAngle) * (point.x - 400)
          const weaponY = playerPosition.y + Math.sin(weaponAngle) * (point.y - 320)
          
          return (
            <Rect
              key={`weapon-${i}`}
              x={weaponX}
              y={weaponY}
              width={cellSize / 8}
              height={cellSize / 8}
              fill={point.color}
            />
          )
        })}
        
        {/* Render effects */}
        {currentFrameData.layers.effects.map((point, i) => (
          <Rect
            key={`effects-${i}`}
            x={playerPosition.x + (point.x - 400) * direction}
            y={point.y}
            width={cellSize / 8}
            height={cellSize / 8}
            fill={point.color}
          />
        ))}
      </Group>
    )
  }

  return (
    <div className="app">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="header">
        <h1>🎮 Soul Knight Sprite Creator - Pixel Perfect</h1>
        <div className="header-controls">
          <button 
            className={`mode-btn ${!previewMode && !showLibrary ? 'active' : ''}`}
            onClick={() => {
              setPreviewMode(false)
              setShowLibrary(false)
            }}
          >
            <Palette size={20} />
            Draw Mode
          </button>
          <button 
            className={`mode-btn ${previewMode ? 'active' : ''}`}
            onClick={() => {
              setPreviewMode(true)
              setShowLibrary(false)
            }}
          >
            <Play size={20} />
            Preview Mode
          </button>
          <button 
            className={`mode-btn ${showLibrary ? 'active' : ''}`}
            onClick={() => {
              setShowLibrary(true)
              setPreviewMode(false)
            }}
          >
            <FolderOpen size={20} />
            Library
          </button>
        </div>
      </header>

      <div className="main-content">
        {/* Character Library */}
        {showLibrary && (
          <CharacterLibrary 
            onLoadCharacter={handleLoadCharacter}
            onNewCharacter={handleNewCharacter}
          />
        )}
        
        {/* Left Panel - Tools */}
        {!previewMode && !showLibrary && (
          <div className="left-panel">
            <div className="tool-section">
              <h3>🎨 Pixel Drawing Tools</h3>
              
              <div className="tool-group">
                <label>Pixel Size: {cellSize / 8}x{cellSize / 8}</label>
                <div className="pixel-info">
                  <p>Grid: 8x8 pixels per cell</p>
                  <p>Cell Size: {cellSize}x{cellSize}</p>
                  <p>Sprite Size: {spriteSize}x{spriteSize}</p>
                  <p>Cells per Sprite: {Math.floor(spriteSize / cellSize)}x{Math.floor(spriteSize / cellSize)}</p>
                </div>
              </div>

              <div className="color-palette">
                {colorPalette.map((color) => (
                  <button
                    key={color}
                    className={`color-btn ${currentColor === color ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setCurrentColor(color)}
                  />
                ))}
              </div>
            </div>

            <div className="tool-section">
              <h3>📁 Layers</h3>
              <div className="layer-buttons">
                {['body', 'weapon', 'effects'].map((layer) => (
                  <button
                    key={layer}
                    className={`layer-btn ${currentLayer === layer ? 'active' : ''}`}
                    onClick={() => setCurrentLayer(layer)}
                  >
                    {layer.charAt(0).toUpperCase() + layer.slice(1)}
                  </button>
                ))}
              </div>
              
              <button className="clear-btn" onClick={clearLayer}>
                <Trash2 size={16} />
                Clear Layer
              </button>
            </div>

            <div className="tool-section">
              <h3>⚙️ Settings</h3>
              <div className="setting-group">
                <label>Sprite Size: {spriteSize}x{spriteSize}</label>
                <input
                  type="range"
                  min="32"
                  max="128"
                  step="32"
                  value={spriteSize}
                  onChange={(e) => setSpriteSize(parseInt(e.target.value))}
                />
              </div>
              
              <div className="setting-group">
                <label>Cell Size: {cellSize}x{cellSize}</label>
                <input
                  type="range"
                  min="16"
                  max="64"
                  step="16"
                  value={cellSize}
                  onChange={(e) => setCellSize(parseInt(e.target.value))}
                />
              </div>
              
              <div className="setting-group">
                <label>FPS: {fps}</label>
                <input
                  type="range"
                  min="6"
                  max="24"
                  value={fps}
                  onChange={(e) => setFps(parseInt(e.target.value))}
                />
              </div>
              
              <div className="setting-group">
                <label>
                  <input
                    type="checkbox"
                    checked={showOnionSkin}
                    onChange={(e) => setShowOnionSkin(e.target.checked)}
                  />
                  Onion Skin
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Center - Canvas */}
        {!showLibrary && (
          <div className="canvas-container">
          <Stage
            ref={stageRef}
            width={800}
            height={600}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <Layer>
              {/* Grid background */}
              <Rect
                x={0}
                y={0}
                width={800}
                height={600}
                fill="#2c3e50"
              />
              
              {/* Main grid lines (sprite cells) */}
              {Array.from({ length: 800 / spriteSize }, (_, i) => (
                <Line
                  key={`v${i}`}
                  points={[i * spriteSize, 0, i * spriteSize, 600]}
                  stroke="#e74c3c"
                  strokeWidth={3}
                />
              ))}
              {Array.from({ length: 600 / spriteSize }, (_, i) => (
                <Line
                  key={`h${i}`}
                  points={[0, i * spriteSize, 800, i * spriteSize]}
                  stroke="#e74c3c"
                  strokeWidth={3}
                />
              ))}
              
              {/* Cell grid lines */}
              {Array.from({ length: 800 / cellSize }, (_, i) => (
                <Line
                  key={`cv${i}`}
                  points={[i * cellSize, 0, i * cellSize, 600]}
                  stroke="#34495e"
                  strokeWidth={2}
                />
              ))}
              {Array.from({ length: 600 / cellSize }, (_, i) => (
                <Line
                  key={`ch${i}`}
                  points={[0, i * cellSize, 800, i * cellSize]}
                  stroke="#34495e"
                  strokeWidth={2}
                />
              ))}
              
              {/* Pixel grid lines (8x8 within each cell) */}
              {Array.from({ length: 800 / (cellSize / 8) }, (_, i) => (
                <Line
                  key={`pv${i}`}
                  points={[i * (cellSize / 8), 0, i * (cellSize / 8), 600]}
                  stroke="#2c3e50"
                  strokeWidth={1}
                />
              ))}
              {Array.from({ length: 600 / (cellSize / 8) }, (_, i) => (
                <Line
                  key={`ph${i}`}
                  points={[0, i * (cellSize / 8), 800, i * (cellSize / 8)]}
                  stroke="#2c3e50"
                  strokeWidth={1}
                />
              ))}

              {previewMode ? (
                // Preview mode - render character and effects
                <Group>
                  {/* Character */}
                  {renderCharacter()}
                  
                  {/* Bullets */}
                  {bullets.map(bullet => (
                    <Circle
                      key={bullet.id}
                      x={bullet.x}
                      y={bullet.y}
                      radius={2}
                      fill="#feca57"
                    />
                  ))}
                  
                  {/* Particles */}
                  {particles.map(particle => (
                    <Circle
                      key={particle.id}
                      x={particle.x}
                      y={particle.y}
                      radius={1}
                      fill={particle.color}
                      opacity={particle.life / 30}
                    />
                  ))}
                  
                  {/* Crosshair */}
                  <Circle
                    x={mousePosition.x}
                    y={mousePosition.y}
                    radius={8}
                    stroke="#ffffff"
                    strokeWidth={1}
                    fill="transparent"
                  />
                  <Line
                    points={[mousePosition.x - 12, mousePosition.y, mousePosition.x + 12, mousePosition.y]}
                    stroke="#ffffff"
                    strokeWidth={1}
                  />
                  <Line
                    points={[mousePosition.x, mousePosition.y - 12, mousePosition.x, mousePosition.y + 12]}
                    stroke="#ffffff"
                    strokeWidth={1}
                  />
                </Group>
              ) : (
                // Drawing mode
                <>
                  {renderOnionSkin()}
                  {renderDrawingLayer(frames[currentFrame].layers[currentLayer])}
                </>
              )}
            </Layer>
          </Stage>
        </div>
        )}

        {/* Right Panel - Animation Controls */}
        {!previewMode && !showLibrary && (
          <div className="right-panel">
            <div className="animation-section">
              <h3>🎬 Animation</h3>
              
              <div className="frame-controls">
                <button onClick={() => setIsPlaying(!isPlaying)}>
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                
                <button onClick={() => setCurrentFrame(0)}>
                  <RotateCcw size={16} />
                  Reset
                </button>
              </div>

              <div className="frame-counter">
                Frame {currentFrame + 1} of {frames.length}
              </div>

              <div className="frame-timeline">
                {frames.map((frame, index) => (
                  <button
                    key={frame.id}
                    className={`frame-btn ${currentFrame === index ? 'active' : ''}`}
                    onClick={() => setCurrentFrame(index)}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>

              <div className="frame-actions">
                <button onClick={addFrame}>
                  <Plus size={16} />
                  Add Frame
                </button>
              </div>
            </div>

            <div className="export-section">
              <EnhancedExporter 
                frames={frames}
                spriteSize={spriteSize}
                fps={fps}
                onExport={exportSprite}
              />
            </div>
          </div>
        )}

        {/* Preview Mode Controls */}
        {previewMode && !showLibrary && (
          <div className="preview-controls">
            <h3>🎮 Controls</h3>
            <div className="control-info">
              <p><strong>WASD</strong> - Move character (left/right only)</p>
              <p><strong>Mouse</strong> - Aim weapon</p>
              <p><strong>Click</strong> - Shoot</p>
              <p><strong>Space</strong> - Shoot</p>
              <p><strong>Shift</strong> - Roll/Skill</p>
            </div>
            
            <div className="status-info">
              <p><strong>Direction:</strong> {playerPosition.direction > 0 ? 'Right' : 'Left'}</p>
              <p><strong>Weapon Angle:</strong> {Math.round(weaponAngle * 180 / Math.PI)}°</p>
              <p><strong>Bullets:</strong> {bullets.length}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Demo 
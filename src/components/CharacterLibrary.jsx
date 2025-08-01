import { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Eye, 
  Edit, 
  Trash2, 
  Download, 
  Play,
  Pause,
  RotateCcw,
  Settings,
  Plus,
  FolderOpen
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Stage, Layer, Rect, Circle, Line, Group } from 'react-konva'

const CharacterLibrary = ({ onLoadCharacter, onNewCharacter }) => {
  const [characters, setCharacters] = useState([])
  const [selectedCharacter, setSelectedCharacter] = useState(null)
  const [viewMode, setViewMode] = useState('grid') // grid or list
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLayer, setFilterLayer] = useState('all')
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [previewMode, setPreviewMode] = useState(false)

  // Mock data for demonstration
  useEffect(() => {
    const mockCharacters = [
      {
        id: 1,
        name: 'Knight Warrior',
        description: 'A brave knight with sword and shield',
        created: '2024-01-15',
        updated: '2024-01-20',
        spriteSize: 64,
        cellSize: 32,
        fps: 12,
        frameCount: 8,
        layers: {
          body: 45,
          weapon: 12,
          effects: 8
        },
        tags: ['knight', 'warrior', 'sword'],
        frames: [
          {
            id: 0,
            layers: {
              body: [
                { x: 400, y: 280, color: '#ff6b6b', size: 1 },
                { x: 400, y: 300, color: '#ff6b6b', size: 1 },
                { x: 400, y: 320, color: '#ff6b6b', size: 1 },
                { x: 400, y: 340, color: '#ff6b6b', size: 1 },
                { x: 380, y: 320, color: '#ff6b6b', size: 1 },
                { x: 420, y: 320, color: '#ff6b6b', size: 1 }
              ],
              weapon: [
                { x: 440, y: 320, color: '#f39c12', size: 1 },
                { x: 460, y: 320, color: '#e67e22', size: 1 }
              ],
              effects: []
            }
          }
        ],
        animations: {
          idle: { start: 0, end: 3, loop: true },
          walk: { start: 4, end: 7, loop: true },
          attack: { start: 8, end: 11, loop: false }
        }
      },
      {
        id: 2,
        name: 'Mage Wizard',
        description: 'Powerful mage with magical staff',
        created: '2024-01-18',
        updated: '2024-01-22',
        spriteSize: 64,
        cellSize: 32,
        fps: 10,
        frameCount: 6,
        layers: {
          body: 38,
          weapon: 15,
          effects: 20
        },
        tags: ['mage', 'wizard', 'magic'],
        frames: [
          {
            id: 0,
            layers: {
              body: [
                { x: 400, y: 280, color: '#4ecdc4', size: 1 },
                { x: 400, y: 300, color: '#4ecdc4', size: 1 },
                { x: 400, y: 320, color: '#4ecdc4', size: 1 },
                { x: 400, y: 340, color: '#4ecdc4', size: 1 }
              ],
              weapon: [
                { x: 440, y: 320, color: '#feca57', size: 1 },
                { x: 460, y: 320, color: '#ff9ff3', size: 1 }
              ],
              effects: [
                { x: 420, y: 300, color: '#ff9ff3', size: 1 },
                { x: 380, y: 300, color: '#ff9ff3', size: 1 }
              ]
            }
          }
        ],
        animations: {
          idle: { start: 0, end: 2, loop: true },
          cast: { start: 3, end: 5, loop: false }
        }
      },
      {
        id: 3,
        name: 'Archer Hunter',
        description: 'Skilled archer with bow and arrows',
        created: '2024-01-25',
        updated: '2024-01-25',
        spriteSize: 64,
        cellSize: 32,
        fps: 8,
        frameCount: 4,
        layers: {
          body: 42,
          weapon: 18,
          effects: 5
        },
        tags: ['archer', 'hunter', 'bow'],
        frames: [
          {
            id: 0,
            layers: {
              body: [
                { x: 400, y: 280, color: '#96ceb4', size: 1 },
                { x: 400, y: 300, color: '#96ceb4', size: 1 },
                { x: 400, y: 320, color: '#96ceb4', size: 1 },
                { x: 400, y: 340, color: '#96ceb4', size: 1 }
              ],
              weapon: [
                { x: 440, y: 320, color: '#8b4513', size: 1 },
                { x: 460, y: 320, color: '#8b4513', size: 1 }
              ],
              effects: []
            }
          }
        ],
        animations: {
          idle: { start: 0, end: 1, loop: true },
          shoot: { start: 2, end: 3, loop: false }
        }
      }
    ]
    setCharacters(mockCharacters)
  }, [])

  // Animation playback
  useEffect(() => {
    if (isPlaying && selectedCharacter) {
      const interval = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % selectedCharacter.frames.length)
      }, 1000 / selectedCharacter.fps)
      return () => clearInterval(interval)
    }
  }, [isPlaying, selectedCharacter])

  const filteredCharacters = characters.filter(char => {
    const matchesSearch = char.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         char.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         char.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesFilter = filterLayer === 'all' || char.layers[filterLayer] > 0
    
    return matchesSearch && matchesFilter
  })

  const renderCharacterPreview = (character, frameIndex = 0) => {
    const frame = character.frames[frameIndex] || character.frames[0]
    const cellSize = character.cellSize || 32
    
    return (
      <Stage width={200} height={200}>
        <Layer>
          {/* Background */}
          <Rect x={0} y={0} width={200} height={200} fill="#2c3e50" />
          
          {/* Grid */}
          {Array.from({ length: 200 / cellSize }, (_, i) => (
            <Line
              key={`v${i}`}
              points={[i * cellSize, 0, i * cellSize, 200]}
              stroke="#34495e"
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: 200 / cellSize }, (_, i) => (
            <Line
              key={`h${i}`}
              points={[0, i * cellSize, 200, i * cellSize]}
              stroke="#34495e"
              strokeWidth={1}
            />
          ))}
          
          {/* Character pixels */}
          {frame.layers.body.map((point, i) => (
            <Rect
              key={`body-${i}`}
              x={point.x - 350}
              y={point.y - 200}
              width={cellSize / 8}
              height={cellSize / 8}
              fill={point.color}
            />
          ))}
          
          {frame.layers.weapon.map((point, i) => (
            <Rect
              key={`weapon-${i}`}
              x={point.x - 350}
              y={point.y - 200}
              width={cellSize / 8}
              height={cellSize / 8}
              fill={point.color}
            />
          ))}
          
          {frame.layers.effects.map((point, i) => (
            <Rect
              key={`effects-${i}`}
              x={point.x - 350}
              y={point.y - 200}
              width={cellSize / 8}
              height={cellSize / 8}
              fill={point.color}
            />
          ))}
        </Layer>
      </Stage>
    )
  }

  const handleLoadCharacter = (character) => {
    onLoadCharacter(character)
    toast.success(`Loaded ${character.name}`)
  }

  const handleDeleteCharacter = (characterId) => {
    if (confirm('Are you sure you want to delete this character?')) {
      setCharacters(prev => prev.filter(char => char.id !== characterId))
      if (selectedCharacter?.id === characterId) {
        setSelectedCharacter(null)
      }
      toast.success('Character deleted')
    }
  }

  const handleExportCharacter = (character) => {
    const data = {
      metadata: {
        name: character.name,
        description: character.description,
        created: character.created,
        updated: character.updated,
        spriteSize: character.spriteSize,
        cellSize: character.cellSize,
        fps: character.fps,
        frameCount: character.frameCount,
        layers: character.layers,
        tags: character.tags,
        animations: character.animations
      },
      frames: character.frames
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${character.name.toLowerCase().replace(/\s+/g, '-')}.json`
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success(`Exported ${character.name}`)
  }

  return (
    <div className="character-library">
      {/* Header */}
      <div className="library-header">
        <h2>📚 Character Library</h2>
        <div className="header-controls">
          <button className="new-character-btn" onClick={onNewCharacter}>
            <Plus size={20} />
            New Character
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="search-filter">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search characters..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-controls">
          <select 
            value={filterLayer} 
            onChange={(e) => setFilterLayer(e.target.value)}
          >
            <option value="all">All Layers</option>
            <option value="body">Body Only</option>
            <option value="weapon">Weapon Only</option>
            <option value="effects">Effects Only</option>
          </select>
          
          <div className="view-toggle">
            <button 
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={20} />
            </button>
            <button 
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
            >
              <List size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Character Grid/List */}
      <div className={`character-container ${viewMode}`}>
        {filteredCharacters.map(character => (
          <div 
            key={character.id} 
            className={`character-card ${selectedCharacter?.id === character.id ? 'selected' : ''}`}
            onClick={() => setSelectedCharacter(character)}
          >
            <div className="character-preview">
              {renderCharacterPreview(character)}
            </div>
            
            <div className="character-info">
              <h3>{character.name}</h3>
              <p>{character.description}</p>
              
              <div className="character-stats">
                <span>Frames: {character.frameCount}</span>
                <span>FPS: {character.fps}</span>
                <span>Size: {character.spriteSize}x{character.spriteSize}</span>
              </div>
              
              <div className="character-layers">
                <span>Body: {character.layers.body}</span>
                <span>Weapon: {character.layers.weapon}</span>
                <span>Effects: {character.layers.effects}</span>
              </div>
              
              <div className="character-tags">
                {character.tags.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
              
              <div className="character-actions">
                <button onClick={(e) => {
                  e.stopPropagation()
                  handleLoadCharacter(character)
                }}>
                  <FolderOpen size={16} />
                  Load
                </button>
                <button onClick={(e) => {
                  e.stopPropagation()
                  handleExportCharacter(character)
                }}>
                  <Download size={16} />
                  Export
                </button>
                <button onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteCharacter(character.id)
                }}>
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Character Details Panel */}
      {selectedCharacter && (
        <div className="character-details">
          <div className="details-header">
            <h3>{selectedCharacter.name}</h3>
            <button onClick={() => setSelectedCharacter(null)}>×</button>
          </div>
          
          <div className="details-content">
            <div className="preview-section">
              <h4>Animation Preview</h4>
              <div className="preview-controls">
                <button onClick={() => setIsPlaying(!isPlaying)}>
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button onClick={() => setCurrentFrame(0)}>
                  <RotateCcw size={16} />
                  Reset
                </button>
                <span>Frame {currentFrame + 1} of {selectedCharacter.frames.length}</span>
              </div>
              
              <div className="animation-preview">
                {renderCharacterPreview(selectedCharacter, currentFrame)}
              </div>
            </div>
            
            <div className="info-section">
              <h4>Character Information</h4>
              <div className="info-grid">
                <div>
                  <label>Description:</label>
                  <p>{selectedCharacter.description}</p>
                </div>
                <div>
                  <label>Created:</label>
                  <p>{selectedCharacter.created}</p>
                </div>
                <div>
                  <label>Updated:</label>
                  <p>{selectedCharacter.updated}</p>
                </div>
                <div>
                  <label>Sprite Size:</label>
                  <p>{selectedCharacter.spriteSize}x{selectedCharacter.spriteSize}</p>
                </div>
                <div>
                  <label>Cell Size:</label>
                  <p>{selectedCharacter.cellSize}x{selectedCharacter.cellSize}</p>
                </div>
                <div>
                  <label>FPS:</label>
                  <p>{selectedCharacter.fps}</p>
                </div>
              </div>
              
              <h4>Animations</h4>
              <div className="animations-list">
                {Object.entries(selectedCharacter.animations).map(([name, config]) => (
                  <div key={name} className="animation-item">
                    <span className="animation-name">{name}</span>
                    <span className="animation-frames">
                      Frames {config.start}-{config.end}
                    </span>
                    <span className="animation-loop">
                      {config.loop ? 'Loop' : 'Once'}
                    </span>
                  </div>
                ))}
              </div>
              
              <h4>Layer Statistics</h4>
              <div className="layer-stats">
                <div className="layer-bar">
                  <span>Body</span>
                  <div className="bar">
                    <div 
                      className="bar-fill" 
                      style={{ width: `${(selectedCharacter.layers.body / 100) * 100}%` }}
                    ></div>
                  </div>
                  <span>{selectedCharacter.layers.body}</span>
                </div>
                <div className="layer-bar">
                  <span>Weapon</span>
                  <div className="bar">
                    <div 
                      className="bar-fill" 
                      style={{ width: `${(selectedCharacter.layers.weapon / 100) * 100}%` }}
                    ></div>
                  </div>
                  <span>{selectedCharacter.layers.weapon}</span>
                </div>
                <div className="layer-bar">
                  <span>Effects</span>
                  <div className="bar">
                    <div 
                      className="bar-fill" 
                      style={{ width: `${(selectedCharacter.layers.effects / 100) * 100}%` }}
                    ></div>
                  </div>
                  <span>{selectedCharacter.layers.effects}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CharacterLibrary 
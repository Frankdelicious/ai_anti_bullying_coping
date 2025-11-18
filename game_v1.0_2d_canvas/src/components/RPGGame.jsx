import React, { useEffect, useRef, useState } from 'react'
import { GameEngine } from '../game/GameEngine'
import './RPGGame.css'

function RPGGame({ character, onGameEvent }) {
  const canvasRef = useRef(null)
  const gameEngineRef = useRef(null)
  const animationFrameRef = useRef(null)
  
  const [currentRoom, setCurrentRoom] = useState('classroom')
  const [showRoomMenu, setShowRoomMenu] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Initialize game engine
    const engine = new GameEngine(canvas)
    gameEngineRef.current = engine
    
    // Load initial room
    engine.loadClassroom()
    
    // Game loop
    const gameLoop = () => {
      engine.update()
      engine.draw()
      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }
    
    gameLoop()
    
    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])
  
  const changeRoom = (room) => {
    const engine = gameEngineRef.current
    if (!engine) return
    
    if (room === 'classroom') {
      engine.loadClassroom()
    } else if (room === 'hallway') {
      engine.loadHallway()
    }
    
    setCurrentRoom(room)
    setShowRoomMenu(false)
  }

  return (
    <div className="rpg-game">
      <div className="game-header">
        <h2 className="game-title">
          🎮 Middle School Chronicles - RPG Mode
        </h2>
        <button 
          className="room-menu-button"
          onClick={() => setShowRoomMenu(!showRoomMenu)}
        >
          🗺️ Change Room
        </button>
      </div>
      
      {showRoomMenu && (
        <div className="room-menu">
          <button onClick={() => changeRoom('classroom')}>
            📚 Math Classroom
          </button>
          <button onClick={() => changeRoom('hallway')}>
            🚪 Hallway
          </button>
        </div>
      )}
      
      <div className="canvas-container">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={600}
          className="game-canvas"
        />
      </div>
      
      <div className="game-info">
        <div className="info-card">
          <h3>🎯 Your Mission</h3>
          <p>
            You are <strong style={{ color: '#4A90E2' }}>Stan</strong>, a bystander. 
            Walk around the school and talk to other students. 
            Your choices in conversations will affect the story.
          </p>
        </div>
        
        <div className="info-card">
          <h3>🎮 Controls</h3>
          <ul>
            <li><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> - Move</li>
            <li><kbd>Space</kbd> - Talk to NPCs (when 💬 appears)</li>
            <li><kbd>Enter</kbd> - Close dialog</li>
          </ul>
        </div>
        
        <div className="info-card characters">
          <h3>👥 Characters</h3>
          <div className="character-list">
            <div className="char-item">
              <span className="char-color" style={{ background: '#4A90E2' }}></span>
              <strong>Stan (You)</strong> - The Bystander
            </div>
            <div className="char-item">
              <span className="char-color" style={{ background: '#9B59B6' }}></span>
              <strong>Victor</strong> - Smart student
            </div>
            <div className="char-item">
              <span className="char-color" style={{ background: '#E74C3C' }}></span>
              <strong>Bailey</strong> - Struggling with emotions
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RPGGame


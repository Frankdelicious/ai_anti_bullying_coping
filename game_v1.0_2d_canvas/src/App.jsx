import React, { useState } from 'react'
import HomePage from './components/HomePage'
import CharacterSelection from './components/CharacterSelection'
import CharacterIntro from './components/CharacterIntro'
import RPGGame from './components/RPGGame'
import GamePlay from './components/GamePlay'
import EndingScreen from './components/EndingScreen'
import './App.css'

function App() {
  const [currentScreen, setCurrentScreen] = useState('home')
  const [selectedCharacter, setSelectedCharacter] = useState(null)
  const [gameMode, setGameMode] = useState('rpg') // 'rpg' or 'visual-novel'
  const [gameState, setGameState] = useState({
    empathyScore: 100,
    mentalHealthScore: 100,
    currentScene: 0,
    decisions: []
  })

  const handleStartGame = () => {
    setCurrentScreen('mode-selection')
  }
  
  const handleModeSelect = (mode) => {
    setGameMode(mode)
    setCurrentScreen('character-selection')
  }

  const handleCharacterSelect = (character) => {
    setSelectedCharacter(character)
    setCurrentScreen('character-intro')
  }

  const handleStartStory = () => {
    if (gameMode === 'rpg') {
      setCurrentScreen('rpg-gameplay')
    } else {
      setCurrentScreen('gameplay')
    }
    // Reset game state
    setGameState({
      empathyScore: 100,
      mentalHealthScore: 100,
      currentScene: 0,
      decisions: []
    })
  }

  const handleGameEnd = (finalState) => {
    setGameState(finalState)
    setCurrentScreen('ending')
  }

  const handlePlayAgain = () => {
    setSelectedCharacter(null)
    setCurrentScreen('character-selection')
  }

  return (
    <div className="App">
      {currentScreen === 'home' && (
        <HomePage onStart={handleStartGame} />
      )}
      
      {currentScreen === 'mode-selection' && (
        <div className="mode-selection fade-in">
          <div className="mode-content">
            <h2 className="mode-title">Choose Your Game Mode</h2>
            <div className="mode-cards">
              <div className="mode-card" onClick={() => handleModeSelect('rpg')}>
                <div className="mode-icon">🎮</div>
                <h3>RPG Mode</h3>
                <p>Walk around the school, explore different rooms, and interact with characters</p>
                <button className="mode-button">Play RPG Mode</button>
              </div>
              <div className="mode-card" onClick={() => handleModeSelect('visual-novel')}>
                <div className="mode-icon">📖</div>
                <h3>Story Mode</h3>
                <p>Experience the story through text choices and decisions</p>
                <button className="mode-button">Play Story Mode</button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {currentScreen === 'character-selection' && (
        <CharacterSelection onSelectCharacter={handleCharacterSelect} />
      )}
      
      {currentScreen === 'character-intro' && (
        <CharacterIntro 
          character={selectedCharacter} 
          onStartStory={handleStartStory}
        />
      )}
      
      {currentScreen === 'rpg-gameplay' && (
        <RPGGame 
          character={selectedCharacter}
          gameState={gameState}
          setGameState={setGameState}
        />
      )}
      
      {currentScreen === 'gameplay' && (
        <GamePlay 
          character={selectedCharacter}
          gameState={gameState}
          setGameState={setGameState}
          onGameEnd={handleGameEnd}
        />
      )}
      
      {currentScreen === 'ending' && (
        <EndingScreen 
          character={selectedCharacter}
          finalState={gameState}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}

export default App


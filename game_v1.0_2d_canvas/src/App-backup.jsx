// Backup of original App.jsx
import React, { useState } from 'react'
import HomePage from './components/HomePage'
import CharacterSelection from './components/CharacterSelection'
import CharacterIntro from './components/CharacterIntro'
import GamePlay from './components/GamePlay'
import EndingScreen from './components/EndingScreen'
import './App.css'

function App() {
  const [currentScreen, setCurrentScreen] = useState('home')
  const [selectedCharacter, setSelectedCharacter] = useState(null)
  const [gameState, setGameState] = useState({
    empathyScore: 100,
    mentalHealthScore: 100,
    currentScene: 0,
    decisions: []
  })

  // Debug log
  console.log('App is rendering, currentScreen:', currentScreen)

  const handleStartGame = () => {
    setCurrentScreen('character-selection')
  }

  const handleCharacterSelect = (character) => {
    setSelectedCharacter(character)
    setCurrentScreen('character-intro')
  }

  const handleStartStory = () => {
    setCurrentScreen('gameplay')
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
      
      {currentScreen === 'character-selection' && (
        <CharacterSelection onSelectCharacter={handleCharacterSelect} />
      )}
      
      {currentScreen === 'character-intro' && (
        <CharacterIntro 
          character={selectedCharacter} 
          onStartStory={handleStartStory}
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


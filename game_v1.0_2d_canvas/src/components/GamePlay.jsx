import React, { useState, useEffect } from 'react'
import { stanStory } from '../data/stanStory'
import { analyzeUserResponse } from '../services/openaiService'
import StatusBars from './StatusBars'
import './GamePlay.css'

function GamePlay({ character, gameState, setGameState, onGameEnd }) {
  const [currentScene, setCurrentScene] = useState(stanStory.intro)
  const [userInput, setUserInput] = useState('')
  const [aiResponse, setAiResponse] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [selectedOption, setSelectedOption] = useState(null)

  useEffect(() => {
    // Check if we've reached an ending
    if (currentScene.type === 'ending') {
      setTimeout(() => {
        onGameEnd(gameState)
      }, 3000)
    }
  }, [currentScene])

  const handleOptionSelect = async (option) => {
    setSelectedOption(option)
    setShowFeedback(true)

    // Update scores
    const newEmpathyScore = Math.max(0, Math.min(100, 
      gameState.empathyScore + option.empathyChange
    ))
    const newMentalHealthScore = Math.max(0, Math.min(100, 
      gameState.mentalHealthScore + option.mentalHealthChange
    ))

    const newGameState = {
      ...gameState,
      empathyScore: newEmpathyScore,
      mentalHealthScore: newMentalHealthScore,
      decisions: [...gameState.decisions, {
        sceneId: currentScene.id,
        optionId: option.id,
        optionText: option.text
      }]
    }

    setGameState(newGameState)

    // Wait for user to read feedback, then move to next scene
    setTimeout(() => {
      setShowFeedback(false)
      setSelectedOption(null)
      setCurrentScene(stanStory[option.next])
    }, 3000)
  }

  const handleTextSubmit = async () => {
    if (!userInput.trim()) return

    setIsLoading(true)
    
    // Get AI analysis
    const analysis = await analyzeUserResponse(
      userInput, 
      `Scene: ${currentScene.title}. ${currentScene.text}`
    )
    
    setAiResponse(analysis)
    setIsLoading(false)
    setShowFeedback(true)

    // Update scores based on AI analysis
    const newEmpathyScore = Math.max(0, Math.min(100, 
      gameState.empathyScore + analysis.empathyScore
    ))
    const newMentalHealthScore = Math.max(0, Math.min(100, 
      gameState.mentalHealthScore + analysis.mentalHealthImpact
    ))

    const newGameState = {
      ...gameState,
      empathyScore: newEmpathyScore,
      mentalHealthScore: newMentalHealthScore,
      decisions: [...gameState.decisions, {
        sceneId: currentScene.id,
        userInput: userInput
      }]
    }

    setGameState(newGameState)

    // Auto-advance after showing feedback
    setTimeout(() => {
      setShowFeedback(false)
      setAiResponse(null)
      setUserInput('')
      // For now, go to first option's next scene (you can make this smarter)
      setCurrentScene(stanStory[currentScene.options[0].next])
    }, 4000)
  }

  return (
    <div className="gameplay fade-in">
      <div className="gameplay-container">
        {/* Status Bars */}
        <StatusBars 
          empathyScore={gameState.empathyScore}
          mentalHealthScore={gameState.mentalHealthScore}
          character={character}
        />

        {/* Scene Content */}
        <div className="scene-container">
          <h2 className="scene-title">{currentScene.title}</h2>
          <p className="scene-text">{currentScene.text}</p>

          {/* Show feedback if a choice was made */}
          {showFeedback && selectedOption && (
            <div className="feedback-box slide-in">
              <p className="feedback-text">💭 {selectedOption.feedback}</p>
              {selectedOption.empathyChange !== 0 && (
                <p className="score-change empathy">
                  Empathy: {selectedOption.empathyChange > 0 ? '+' : ''}{selectedOption.empathyChange}
                </p>
              )}
              {selectedOption.mentalHealthChange !== 0 && (
                <p className="score-change mental-health">
                  Mental Health: {selectedOption.mentalHealthChange > 0 ? '+' : ''}{selectedOption.mentalHealthChange}
                </p>
              )}
            </div>
          )}

          {/* Show AI feedback for text input */}
          {showFeedback && aiResponse && (
            <div className="feedback-box slide-in ai-feedback">
              <p className="feedback-text">💭 {aiResponse.feedback}</p>
              {aiResponse.empathyScore !== 0 && (
                <p className="score-change empathy">
                  Empathy: {aiResponse.empathyScore > 0 ? '+' : ''}{aiResponse.empathyScore}
                </p>
              )}
              {aiResponse.mentalHealthImpact !== 0 && (
                <p className="score-change mental-health">
                  Mental Health: {aiResponse.mentalHealthImpact > 0 ? '+' : ''}{aiResponse.mentalHealthImpact}
                </p>
              )}
            </div>
          )}

          {/* Decision Options or Text Input */}
          {!showFeedback && currentScene.type === 'decision' && (
            <div className="decision-container">
              {currentScene.isAIEnabled ? (
                <div className="text-input-container">
                  <p className="input-prompt">What would you do? Type your answer:</p>
                  <textarea
                    className="user-input"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Share your thoughts..."
                    rows="4"
                    disabled={isLoading}
                  />
                  <button 
                    className="submit-button"
                    onClick={handleTextSubmit}
                    disabled={isLoading || !userInput.trim()}
                    style={{ background: character.color }}
                  >
                    {isLoading ? 'Thinking...' : 'Submit'}
                  </button>
                  <p className="or-divider">— OR —</p>
                  <p className="choose-option-text">Choose one of these options:</p>
                </div>
              ) : null}

              <div className="options-list">
                {currentScene.options.map((option, index) => (
                  <button
                    key={option.id}
                    className="option-button slide-in"
                    style={{ 
                      animationDelay: `${index * 0.1}s`,
                      borderColor: character.color
                    }}
                    onClick={() => handleOptionSelect(option)}
                  >
                    {option.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Narrative continuation */}
          {!showFeedback && currentScene.type === 'narrative' && (
            <button
              className="continue-button"
              style={{ background: character.color }}
              onClick={() => setCurrentScene(stanStory[currentScene.next])}
            >
              Continue →
            </button>
          )}

          {/* Ending screen */}
          {currentScene.type === 'ending' && (
            <div className="ending-indicator">
              <p className="ending-text">The story continues...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default GamePlay


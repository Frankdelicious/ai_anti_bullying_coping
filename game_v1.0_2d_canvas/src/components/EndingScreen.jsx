import React, { useState, useEffect } from 'react'
import { generateEducationalMessage } from '../services/openaiService'
import './EndingScreen.css'

function EndingScreen({ character, finalState, onPlayAgain }) {
  const [educationalMessage, setEducationalMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadEducationalMessage()
  }, [])

  const loadEducationalMessage = async () => {
    setIsLoading(true)
    const message = await generateEducationalMessage(
      character, 
      finalState.empathyScore,
      finalState.decisions
    )
    setEducationalMessage(message)
    setIsLoading(false)
  }

  const getEndingTitle = () => {
    if (finalState.empathyScore >= 80) {
      return '🌟 Outstanding!'
    } else if (finalState.empathyScore >= 60) {
      return '👍 Well Done!'
    } else if (finalState.empathyScore >= 40) {
      return '💭 Learning Experience'
    } else {
      return '🤔 Room to Grow'
    }
  }

  const getEndingColor = () => {
    if (finalState.empathyScore >= 80) return '#4CAF50'
    if (finalState.empathyScore >= 60) return '#8BC34A'
    if (finalState.empathyScore >= 40) return '#FFC107'
    return '#FF9800'
  }

  return (
    <div className="ending-screen fade-in">
      <div className="ending-content">
        <div className="ending-header">
          <h1 className="ending-title" style={{ color: getEndingColor() }}>
            {getEndingTitle()}
          </h1>
          <p className="ending-subtitle">
            You completed {character.name}'s story
          </p>
        </div>

        {/* Final Scores */}
        <div className="final-scores">
          <div className="score-card">
            <div className="score-icon">💛</div>
            <div className="score-info">
              <div className="score-label">Empathy Score</div>
              <div className="score-number" style={{ color: getEndingColor() }}>
                {finalState.empathyScore}/100
              </div>
            </div>
          </div>

          <div className="score-card">
            <div className="score-icon">💚</div>
            <div className="score-info">
              <div className="score-label">Mental Health</div>
              <div className="score-number" style={{ 
                color: finalState.mentalHealthScore > 70 ? '#4CAF50' : '#FFC107' 
              }}>
                {finalState.mentalHealthScore}/100
              </div>
            </div>
          </div>
        </div>

        {/* Educational Message */}
        <div className="educational-section">
          <h2 className="section-title">What We Learned</h2>
          {isLoading ? (
            <div className="loading-message">
              <div className="loading-spinner"></div>
              <p>Preparing your personalized message...</p>
            </div>
          ) : (
            <div className="educational-message">
              {educationalMessage.split('\n').map((paragraph, index) => (
                paragraph.trim() && <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}
        </div>

        {/* Resources */}
        <div className="resources-section">
          <h3 className="resources-title">Need Help?</h3>
          <div className="resources-list">
            <div className="resource-item">
              <span className="resource-icon">📞</span>
              <div className="resource-info">
                <strong>National Bullying Prevention Hotline</strong>
                <p>1-800-273-8255</p>
              </div>
            </div>
            <div className="resource-item">
              <span className="resource-icon">💬</span>
              <div className="resource-info">
                <strong>Crisis Text Line</strong>
                <p>Text HELLO to 741741</p>
              </div>
            </div>
            <div className="resource-item">
              <span className="resource-icon">🏫</span>
              <div className="resource-info">
                <strong>Talk to a Trusted Adult</strong>
                <p>Teacher, counselor, parent, or coach</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="ending-actions">
          <button 
            className="play-again-button"
            onClick={onPlayAgain}
            style={{ background: character.color }}
          >
            Play Another Character
          </button>
        </div>

        <p className="thank-you-message">
          Thank you for playing! Remember: You have the power to make a difference. 💪
        </p>
      </div>
    </div>
  )
}

export default EndingScreen


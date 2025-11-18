import React from 'react'
import './StatusBars.css'

function StatusBars({ empathyScore, mentalHealthScore, character }) {
  return (
    <div className="status-bars">
      <div className="status-bar">
        <div className="status-label">
          <span className="status-icon">💛</span>
          <span className="status-name">Empathy</span>
          <span className="status-value">{empathyScore}/100</span>
        </div>
        <div className="status-bar-container">
          <div 
            className="status-bar-fill empathy-bar"
            style={{ 
              width: `${empathyScore}%`,
              background: empathyScore > 70 ? '#4CAF50' : empathyScore > 40 ? '#FFC107' : '#F44336'
            }}
          />
        </div>
      </div>

      <div className="status-bar">
        <div className="status-label">
          <span className="status-icon">💚</span>
          <span className="status-name">Mental Health</span>
          <span className="status-value">{mentalHealthScore}/100</span>
        </div>
        <div className="status-bar-container">
          <div 
            className="status-bar-fill mental-health-bar"
            style={{ 
              width: `${mentalHealthScore}%`,
              background: mentalHealthScore > 70 ? '#4CAF50' : mentalHealthScore > 40 ? '#FFC107' : '#F44336'
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default StatusBars


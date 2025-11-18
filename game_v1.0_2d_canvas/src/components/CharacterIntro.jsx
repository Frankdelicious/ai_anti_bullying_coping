import React from 'react'
import './CharacterIntro.css'

function CharacterIntro({ character, onStartStory }) {
  return (
    <div className="character-intro fade-in">
      <div className="intro-content">
        <div className="intro-header">
          <div 
            className="intro-avatar" 
            style={{ background: character.color }}
          >
            <span className="avatar-icon">{character.avatar}</span>
          </div>
          <h2 className="intro-name">{character.name}</h2>
          <p className="intro-role" style={{ color: character.color }}>
            {character.role}
          </p>
        </div>

        <div className="intro-story">
          <h3>About {character.name}</h3>
          <p>{character.background}</p>
        </div>

        <div className="intro-instructions">
          <h3>Your Mission</h3>
          <p>
            You'll experience situations through {character.name}'s eyes. 
            Your choices will affect the story and the people around you. 
            Think carefully about each decision.
          </p>
          <p className="intro-reminder">
            Remember: There's no single "right" answer, but some choices 
            lead to better outcomes than others.
          </p>
        </div>

        <button 
          className="start-story-button"
          style={{ background: character.color }}
          onClick={onStartStory}
        >
          Start {character.name}'s Story
        </button>
      </div>
    </div>
  )
}

export default CharacterIntro


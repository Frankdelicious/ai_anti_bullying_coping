import React from 'react'
import { characters } from '../data/characters'
import './CharacterSelection.css'

function CharacterSelection({ onSelectCharacter }) {
  return (
    <div className="character-selection fade-in">
      <div className="selection-content">
        <h2 className="selection-title">Choose Your Character</h2>
        <p className="selection-subtitle">
          Who will you be today? Each person has their own story to tell.
        </p>

        <div className="characters-grid">
          {Object.values(characters).map((character, index) => (
            <div
              key={character.id}
              className="character-card slide-in"
              style={{
                animationDelay: `${index * 0.1}s`,
                borderColor: character.color
              }}
              onClick={() => onSelectCharacter(character)}
            >
              <div className="character-avatar" style={{ background: character.color }}>
                <span className="avatar-icon">{character.avatar}</span>
              </div>
              <h3 className="character-name">{character.name}</h3>
              <p className="character-description">{character.description}</p>
              <button 
                className="select-button"
                style={{ background: character.color }}
              >
                Play as {character.name}
              </button>
            </div>
          ))}
        </div>

        <p className="hint-text">
          💡 Tip: You won't know their exact role until you start playing!
        </p>
      </div>
    </div>
  )
}

export default CharacterSelection


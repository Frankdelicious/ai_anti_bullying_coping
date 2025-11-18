import React from 'react'
import './HomePage.css'

function HomePage({ onStart }) {
  console.log('HomePage is rendering')
  return (
    <div className="homepage fade-in">
      <div className="homepage-content">
        <h1 className="game-title">Middle School Chronicles</h1>
        <p className="game-subtitle">Your choices shape the story</p>
        
        <div className="story-intro">
          <p>
            Welcome to Lincoln Middle School, where every day brings new challenges 
            and opportunities. You'll experience different perspectives, make important 
            choices, and discover how your actions can impact others.
          </p>
          <p className="story-tagline">
            Are you ready to step into someone else's shoes?
          </p>
        </div>

        <button className="start-button" onClick={onStart}>
          Begin Your Journey
        </button>
      </div>
    </div>
  )
}

export default HomePage


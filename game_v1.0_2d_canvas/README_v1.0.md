# Middle School Chronicles - Anti-Bullying Game

An AI-powered interactive game designed to help children (ages 8-12) understand and cope with bullying situations through role-playing different perspectives.

## 🎮 Game Overview

Players experience bullying situations from three different perspectives:
- **Stan (Bystander)** - A student who witnesses bullying
- **Bailey (Bully)** - A student dealing with personal struggles (Coming Soon)
- **Victor (Victim)** - A student facing challenges (Coming Soon)

Currently, the **Stan (Bystander)** storyline is fully implemented with 9 different scenes and multiple endings.

## ✨ Features

- **Interactive Storytelling**: 9 branching scenarios with multiple decision points
- **AI Integration**: OpenAI GPT-4 analyzes player responses and provides personalized feedback
- **Empathy Meter**: Tracks player's empathetic choices throughout the game
- **Mental Health Indicator**: Shows the emotional impact of decisions
- **Educational Messages**: Age-appropriate lessons at the end of each playthrough
- **Multiple Endings**: Different outcomes based on player choices (Best, Good, Neutral, Bad)
- **Help Resources**: Crisis hotlines and support information

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenAI API Key

### Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Add your OpenAI API key to the `.env` file:
```
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

### Running the Game

Start the development server:
```bash
npm run dev
```

The game will open at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## 🎯 Game Structure

### Stan's Story Flow

1. **Initial Conflict**: Math class scene where tension begins
2. **First Decision**: Player chooses how to react to bullying incident
   - Option A: Walk away
   - Option B: Get a teacher
   - Option C: Tell Bailey to stop
3. **Branching Paths**: Each choice leads to different scenarios (3 branches)
4. **Second Decision**: Each branch has 3 more choices (9 total paths)
5. **Endings**: Different outcomes with educational messages

### Scoring System

- **Empathy Score**: Starts at 100
  - Increases with compassionate choices
  - Decreases with avoidant or harmful choices
- **Mental Health Score**: Starts at 100
  - Affected by stress and emotional impact of decisions

### AI Features

The game uses OpenAI's GPT-4 to:
- Analyze open-ended text responses from players
- Provide personalized, age-appropriate feedback
- Generate educational messages based on player choices
- Assess empathy levels in player responses

## 🛠 Technology Stack

- **Frontend**: React 18
- **Build Tool**: Vite
- **Styling**: CSS3 with custom animations
- **AI**: OpenAI GPT-4 API
- **Fonts**: Google Fonts (Poppins)

## 📁 Project Structure

```
AI&developchild_Coping/
├── src/
│   ├── components/
│   │   ├── HomePage.jsx
│   │   ├── CharacterSelection.jsx
│   │   ├── CharacterIntro.jsx
│   │   ├── GamePlay.jsx
│   │   ├── StatusBars.jsx
│   │   └── EndingScreen.jsx
│   ├── data/
│   │   ├── characters.js
│   │   └── stanStory.js
│   ├── services/
│   │   └── openaiService.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🎨 Customization

### Adding New Characters

1. Add character data to `src/data/characters.js`
2. Create a story file (e.g., `baileyStory.js` or `victorStory.js`)
3. Update the game flow in `GamePlay.jsx` to handle the new character

### Modifying Scenes

Edit `src/data/stanStory.js` to change:
- Scene text and dialogue
- Decision options
- Empathy/Mental Health score changes
- Branching logic

### Adjusting AI Behavior

Modify `src/services/openaiService.js` to:
- Change AI prompts
- Adjust scoring algorithms
- Customize feedback messages

## 🔒 Privacy & Safety

- No personal data is collected or stored
- All AI interactions are processed through OpenAI's API
- The game is designed with age-appropriate content for 8-12 year olds
- Help resources and crisis hotlines are provided

## 📝 Educational Goals

This game aims to help children:
- Understand different perspectives in bullying situations
- Develop empathy and emotional intelligence
- Learn appropriate responses to bullying
- Recognize when to seek help from adults
- Understand the impact of being a bystander

## 🤝 Contributing

This is an educational project. If you'd like to contribute:
- Add more storylines for Bailey and Victor
- Improve AI prompts for better educational outcomes
- Enhance accessibility features
- Add translations for other languages

## 📄 License

This project is created for educational purposes.

## 🆘 Support Resources

If you or someone you know is experiencing bullying:

- **National Bullying Prevention Hotline**: 1-800-273-8255
- **Crisis Text Line**: Text HELLO to 741741
- **StopBullying.gov**: https://www.stopbullying.gov
- **Talk to a trusted adult**: Teacher, counselor, parent, or coach

## 🙏 Acknowledgments

- Designed for children aged 8-12 in the United States
- Inspired by evidence-based anti-bullying programs
- Powered by OpenAI's GPT-4 technology

---

**Remember**: You have the power to make a difference! 💪


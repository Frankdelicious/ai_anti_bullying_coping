// OpenAI API integration for analyzing user responses

export async function analyzeUserResponse(userInput, context) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  
  if (!apiKey) {
    console.warn('OpenAI API key not found. Using mock response.')
    return generateMockResponse(userInput)
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a supportive guide in an educational game about bullying for children aged 8-12. 
            The player is experiencing a bullying situation as a bystander named Stan. 
            Analyze their response and provide encouraging, age-appropriate feedback.
            Keep responses under 100 words and focus on empathy, courage, and kindness.
            Context: ${context}`
          },
          {
            role: 'user',
            content: userInput
          }
        ],
        temperature: 0.7,
        max_tokens: 150
      })
    })

    const data = await response.json()
    
    if (data.error) {
      console.error('OpenAI API error:', data.error)
      return generateMockResponse(userInput)
    }

    return {
      feedback: data.choices[0].message.content,
      empathyScore: analyzeEmpathy(userInput),
      mentalHealthImpact: analyzeMentalHealth(userInput)
    }
  } catch (error) {
    console.error('Error calling OpenAI API:', error)
    return generateMockResponse(userInput)
  }
}

function analyzeEmpathy(text) {
  const lowerText = text.toLowerCase()
  
  // Positive empathy indicators
  const positiveWords = ['help', 'support', 'care', 'understand', 'listen', 'friend', 'together', 'okay', 'talk']
  const negativeWords = ['ignore', 'leave', 'don\'t care', 'whatever', 'not my problem']
  
  let score = 0
  positiveWords.forEach(word => {
    if (lowerText.includes(word)) score += 5
  })
  negativeWords.forEach(word => {
    if (lowerText.includes(word)) score -= 10
  })
  
  return Math.max(-20, Math.min(20, score))
}

function analyzeMentalHealth(text) {
  const lowerText = text.toLowerCase()
  
  // Actions that show courage/involvement (slight stress but healthy)
  const activeWords = ['speak', 'tell', 'stop', 'help', 'teacher', 'adult']
  // Avoidance (negative impact)
  const avoidanceWords = ['ignore', 'walk away', 'pretend', 'hide']
  
  let impact = 0
  activeWords.forEach(word => {
    if (lowerText.includes(word)) impact += 3
  })
  avoidanceWords.forEach(word => {
    if (lowerText.includes(word)) impact -= 8
  })
  
  return Math.max(-15, Math.min(10, impact))
}

function generateMockResponse(userInput) {
  const lowerInput = userInput.toLowerCase()
  
  let feedback = ''
  let empathyScore = 0
  let mentalHealthImpact = 0
  
  if (lowerInput.includes('help') || lowerInput.includes('teacher') || lowerInput.includes('adult')) {
    feedback = "That's a responsible choice! Getting help from a trusted adult is always a smart move when someone is being hurt. You're showing real courage."
    empathyScore = 15
    mentalHealthImpact = 5
  } else if (lowerInput.includes('talk') || lowerInput.includes('ask') || lowerInput.includes('check')) {
    feedback = "Reaching out and showing you care is wonderful! Sometimes just knowing someone notices can make a big difference. Keep being kind."
    empathyScore = 12
    mentalHealthImpact = 8
  } else if (lowerInput.includes('stop') || lowerInput.includes('stand up')) {
    feedback = "Speaking up takes real bravery! You're showing that you care about others. Remember, it's also okay to get an adult's help in tough situations."
    empathyScore = 18
    mentalHealthImpact = -3
  } else if (lowerInput.includes('ignore') || lowerInput.includes('walk away') || lowerInput.includes('nothing')) {
    feedback = "It's natural to feel scared or unsure. But remember, when someone is being hurt, staying silent can make them feel more alone. What if you got help from a teacher?"
    empathyScore = -10
    mentalHealthImpact = -10
  } else {
    feedback = "That's an interesting thought. Remember, in situations like this, the most important things are: staying safe, showing kindness, and getting help when needed."
    empathyScore = 5
    mentalHealthImpact = 0
  }
  
  return { feedback, empathyScore, mentalHealthImpact }
}

export async function generateEducationalMessage(character, finalScore, decisions) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  
  if (!apiKey) {
    return generateMockEducationalMessage(character, finalScore)
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an educational counselor creating a message for children aged 8-12 who just completed a game about bullying. 
            Create a supportive, age-appropriate message (150-200 words) that:
            1. Acknowledges their choices
            2. Explains the impact of being a bystander
            3. Provides practical tips for real situations
            4. Encourages empathy and courage
            Character: ${character.name} (${character.role})
            Final Empathy Score: ${finalScore}`
          },
          {
            role: 'user',
            content: 'Generate the educational message'
          }
        ],
        temperature: 0.8,
        max_tokens: 300
      })
    })

    const data = await response.json()
    return data.choices[0].message.content
  } catch (error) {
    console.error('Error generating educational message:', error)
    return generateMockEducationalMessage(character, finalScore)
  }
}

function generateMockEducationalMessage(character, finalScore) {
  if (finalScore >= 80) {
    return `🌟 Amazing work! You showed real empathy and courage as ${character.name}. 

Being a bystander isn't about being a hero - it's about being human. You showed that small acts of kindness and speaking up can make a huge difference. 

Remember: If you ever see bullying in real life, you can:
• Tell a trusted adult (teacher, parent, counselor)
• Be a friend to the person being hurt
• Use your words to say "that's not okay"
• Never join in, even if others are

You have the power to make your school a kinder place. Keep being brave! 💪`
  } else if (finalScore >= 50) {
    return `👍 Good effort! You made some thoughtful choices as ${character.name}.

Being a bystander is tough - you might feel scared or unsure what to do. That's completely normal! The important thing is trying to help in some way.

Remember: Even small actions matter:
• Checking in on someone who seems sad
• Getting help from an adult
• Not joining in when others are being mean
• Being a friend to someone who's alone

Every kind choice you make creates ripples of positive change. Keep learning and growing! 🌱`
  } else {
    return `💭 Thanks for playing as ${character.name}. This was a learning experience!

Sometimes we're not sure what to do when we see someone being hurt. It's okay to feel uncertain - but it's important to remember that staying silent can make things worse.

Here's what you can do if you see bullying:
• Always tell a trusted adult - they can help!
• Be kind to the person being hurt
• Don't join in or laugh along
• Remember: doing nothing is still a choice

You have more power than you think to make things better. Next time, try making choices that show courage and kindness. You've got this! 💙`
  }
}


// 2D RPG Game Engine with AI Agents
import { NPCManager } from './AIAgent'
import { storyFlowchart } from '../data/storyFlowchart'

export class GameEngine {
  constructor(canvas, onStoryEvent) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.width = canvas.width
    this.height = canvas.height
    this.onStoryEvent = onStoryEvent || (() => {})
    
    // Player
    this.player = {
      x: 400,
      y: 300,
      width: 32,
      height: 32,
      speed: 3,
      direction: 'down',
      isMoving: false
    }
    
    // Keyboard state
    this.keys = {}
    
    // NPCs - now managed by AI system
    this.npcs = []
    this.npcManager = new NPCManager(this)
    
    // Map objects
    this.obstacles = []
    
    // Current room/scene
    this.currentRoom = 'classroom'
    
    // Story state
    this.currentStoryNode = 'scenario_intro'
    this.storyProgress = []
    this.empathyScore = 100
    
    // Dialog system with choices
    this.dialog = {
      active: false,
      text: '',
      npc: null,
      choices: [],
      type: 'simple' // 'simple' or 'choice'
    }
    
    // Time system
    this.gameTime = 'morning'
    this.lastUpdateTime = Date.now()
    
    this.setupKeyboardControls()
  }
  
  setupKeyboardControls() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key] = true
      
      // Space bar for interaction
      if (e.key === ' ' && !this.dialog.active) {
        this.checkInteraction()
      }
      
      // Enter to close simple dialog
      if (e.key === 'Enter' && this.dialog.active && this.dialog.type === 'simple') {
        this.dialog.active = false
      }
      
      // Number keys for choices (1-5)
      if (this.dialog.active && this.dialog.type === 'choice') {
        const num = parseInt(e.key)
        if (num >= 1 && num <= this.dialog.choices.length) {
          this.handleChoice(num - 1)
        }
      }
    })
    
    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false
    })
  }
  
  // 处理玩家选择
  handleChoice(choiceIndex) {
    const choice = this.dialog.choices[choiceIndex]
    if (!choice) return
    
    // 更新同情心分数
    if (choice.empathyChange) {
      this.empathyScore += choice.empathyChange
      this.empathyScore = Math.max(0, Math.min(100, this.empathyScore))
    }
    
    // 记录选择
    this.storyProgress.push({
      node: this.currentStoryNode,
      choice: choice.id,
      timestamp: Date.now()
    })
    
    // 触发故事事件
    this.onStoryEvent({
      type: 'choice_made',
      choice: choice,
      empathyScore: this.empathyScore
    })
    
    // 移动到下一个故事节点
    if (choice.nextScene) {
      this.currentStoryNode = choice.nextScene
      this.triggerStoryNode(choice.nextScene)
    }
    
    // 关闭对话
    this.dialog.active = false
  }
  
  update() {
    // Update NPC AI
    const now = Date.now()
    const deltaTime = now - this.lastUpdateTime
    this.lastUpdateTime = now
    this.npcManager.update(deltaTime)
    
    // Sync game time with NPC manager
    this.gameTime = this.npcManager.currentTime
    
    if (this.dialog.active) {
      // Don't move when dialog is open
      return
    }
    
    this.player.isMoving = false
    
    let newX = this.player.x
    let newY = this.player.y
    
    // Handle movement
    if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) {
      newY -= this.player.speed
      this.player.direction = 'up'
      this.player.isMoving = true
    }
    if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) {
      newY += this.player.speed
      this.player.direction = 'down'
      this.player.isMoving = true
    }
    if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
      newX -= this.player.speed
      this.player.direction = 'left'
      this.player.isMoving = true
    }
    if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
      newX += this.player.speed
      this.player.direction = 'right'
      this.player.isMoving = true
    }
    
    // Check collision before moving
    if (!this.checkCollision(newX, newY)) {
      this.player.x = newX
      this.player.y = newY
    }
    
    // Keep player in bounds
    this.player.x = Math.max(0, Math.min(this.width - this.player.width, this.player.x))
    this.player.y = Math.max(0, Math.min(this.height - this.player.height, this.player.y))
    
    // Check for story triggers
    this.checkStoryTriggers()
  }
  
  // 检查故事触发器
  checkStoryTriggers() {
    // 检查是否进入走廊并触发对抗场景
    if (this.currentRoom === 'hallway' && 
        this.gameTime === 'after_class' && 
        !this.storyProgress.find(p => p.node === 'confrontation_scene')) {
      this.triggerStoryNode('confrontation_scene')
    }
  }
  
  // 触发故事节点
  triggerStoryNode(nodeId) {
    const node = storyFlowchart[nodeId]
    if (!node) return
    
    // 显示场景描述或选择
    if (node.type === 'player_choice') {
      this.showChoiceDialog(node)
    } else if (node.description) {
      this.showSimpleDialog(node.description, node.nextScene)
    }
  }
  
  // 显示简单对话
  showSimpleDialog(text, nextScene) {
    this.dialog = {
      active: true,
      text: text,
      type: 'simple',
      nextScene: nextScene,
      choices: []
    }
  }
  
  // 显示选择对话
  showChoiceDialog(node) {
    this.dialog = {
      active: true,
      text: node.question || node.description || '',
      type: 'choice',
      choices: node.options || [],
      npc: null
    }
  }
  
  checkCollision(x, y) {
    // Check collision with obstacles
    for (let obstacle of this.obstacles) {
      if (this.isColliding(
        { x, y, width: this.player.width, height: this.player.height },
        obstacle
      )) {
        return true
      }
    }
    return false
  }
  
  isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y
  }
  
  checkInteraction() {
    // Check if player is near any NPC (using AI agents)
    const visibleNPCs = this.npcManager.getVisibleNPCs()
    
    for (let agent of visibleNPCs) {
      const distance = Math.sqrt(
        Math.pow(this.player.x - agent.x, 2) + 
        Math.pow(this.player.y - agent.y, 2)
      )
      
      if (distance < 60) {
        this.startDialog(agent)
        return
      }
    }
    
    // Also check legacy NPCs
    for (let npc of this.npcs) {
      const distance = Math.sqrt(
        Math.pow(this.player.x - npc.x, 2) + 
        Math.pow(this.player.y - npc.y, 2)
      )
      
      if (distance < 60) {
        this.startDialogLegacy(npc)
        return
      }
    }
  }
  
  startDialog(agent) {
    // Get AI-driven response based on context
    const reaction = agent.reactToPlayer('player_approaches')
    
    this.dialog = {
      active: true,
      text: reaction,
      npc: agent,
      name: agent.data.name,
      type: 'simple',
      choices: []
    }
  }
  
  startDialogLegacy(npc) {
    this.dialog = {
      active: true,
      text: npc.dialog,
      npc: npc,
      name: npc.name,
      type: 'simple',
      choices: []
    }
  }
  
  draw() {
    // Clear canvas
    this.ctx.fillStyle = '#f0f0f0'
    this.ctx.fillRect(0, 0, this.width, this.height)
    
    // Draw room
    this.drawRoom()
    
    // Draw obstacles
    this.drawObstacles()
    
    // Draw legacy NPCs
    this.drawNPCs()
    
    // Draw AI-driven NPCs
    this.drawAINPCs()
    
    // Draw player
    this.drawPlayer()
    
    // Draw UI
    this.drawUI()
    
    // Draw dialog
    if (this.dialog.active) {
      this.drawDialog()
    }
  }
  
  drawRoom() {
    // Draw floor tiles
    this.ctx.fillStyle = '#e8dcc4'
    this.ctx.fillRect(0, 0, this.width, this.height)
    
    // Draw grid pattern
    this.ctx.strokeStyle = '#d4c4a8'
    this.ctx.lineWidth = 1
    for (let x = 0; x < this.width; x += 32) {
      this.ctx.beginPath()
      this.ctx.moveTo(x, 0)
      this.ctx.lineTo(x, this.height)
      this.ctx.stroke()
    }
    for (let y = 0; y < this.height; y += 32) {
      this.ctx.beginPath()
      this.ctx.moveTo(0, y)
      this.ctx.lineTo(this.width, y)
      this.ctx.stroke()
    }
    
    // Draw room label
    this.ctx.fillStyle = '#333'
    this.ctx.font = 'bold 20px Arial'
    this.ctx.fillText(this.getRoomName(), 20, 30)
  }
  
  getRoomName() {
    const names = {
      'classroom': '📚 Math Classroom',
      'hallway': '🚪 Hallway',
      'cafeteria': '🍽️ Cafeteria'
    }
    return names[this.currentRoom] || 'School'
  }
  
  drawObstacles() {
    for (let obstacle of this.obstacles) {
      this.ctx.fillStyle = obstacle.color || '#8B4513'
      this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
      
      // Draw border
      this.ctx.strokeStyle = '#654321'
      this.ctx.lineWidth = 2
      this.ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
      
      // Draw label if exists
      if (obstacle.label) {
        this.ctx.fillStyle = '#333'
        this.ctx.font = '12px Arial'
        this.ctx.textAlign = 'center'
        this.ctx.fillText(
          obstacle.label, 
          obstacle.x + obstacle.width / 2, 
          obstacle.y + obstacle.height / 2 + 4
        )
        this.ctx.textAlign = 'left'
      }
    }
  }
  
  drawNPCs() {
    for (let npc of this.npcs) {
      // Draw NPC body
      this.ctx.fillStyle = npc.color
      this.ctx.fillRect(npc.x, npc.y, 32, 32)
      
      // Draw simple face
      this.ctx.fillStyle = '#FFF'
      this.ctx.fillRect(npc.x + 8, npc.y + 8, 6, 6)
      this.ctx.fillRect(npc.x + 18, npc.y + 8, 6, 6)
      
      // Draw name tag
      this.ctx.fillStyle = '#333'
      this.ctx.font = 'bold 12px Arial'
      this.ctx.textAlign = 'center'
      this.ctx.fillText(npc.name, npc.x + 16, npc.y - 5)
      this.ctx.textAlign = 'left'
      
      // Draw interaction indicator if player is nearby
      const distance = Math.sqrt(
        Math.pow(this.player.x - npc.x, 2) + 
        Math.pow(this.player.y - npc.y, 2)
      )
      
      if (distance < 60) {
        this.ctx.fillStyle = '#FFD700'
        this.ctx.font = 'bold 16px Arial'
        this.ctx.textAlign = 'center'
        this.ctx.fillText('💬', npc.x + 16, npc.y - 20)
        this.ctx.textAlign = 'left'
      }
    }
  }
  
  drawPlayer() {
    // Draw player body
    this.ctx.fillStyle = '#4A90E2'
    this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height)
    
    // Draw simple face based on direction
    this.ctx.fillStyle = '#FFF'
    if (this.player.direction === 'up') {
      this.ctx.fillRect(this.player.x + 8, this.player.y + 8, 6, 6)
      this.ctx.fillRect(this.player.x + 18, this.player.y + 8, 6, 6)
    } else if (this.player.direction === 'down') {
      this.ctx.fillRect(this.player.x + 8, this.player.y + 12, 6, 6)
      this.ctx.fillRect(this.player.x + 18, this.player.y + 12, 6, 6)
    } else if (this.player.direction === 'left') {
      this.ctx.fillRect(this.player.x + 8, this.player.y + 10, 6, 6)
      this.ctx.fillRect(this.player.x + 8, this.player.y + 16, 6, 6)
    } else {
      this.ctx.fillRect(this.player.x + 18, this.player.y + 10, 6, 6)
      this.ctx.fillRect(this.player.x + 18, this.player.y + 16, 6, 6)
    }
    
    // Draw name
    this.ctx.fillStyle = '#333'
    this.ctx.font = 'bold 12px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.fillText('Stan', this.player.x + 16, this.player.y - 5)
    this.ctx.textAlign = 'left'
  }
  
  drawUI() {
    // Draw controls hint
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    this.ctx.fillRect(10, this.height - 80, 250, 70)
    
    this.ctx.fillStyle = '#FFF'
    this.ctx.font = '12px Arial'
    this.ctx.fillText('🎮 Arrow Keys / WASD: Move', 20, this.height - 60)
    this.ctx.fillText('💬 Space: Talk to NPCs', 20, this.height - 40)
    this.ctx.fillText('🔢 1-5: Choose options', 20, this.height - 20)
    
    // Draw time and empathy score
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    this.ctx.fillRect(this.width - 210, 10, 200, 60)
    
    this.ctx.fillStyle = '#FFD700'
    this.ctx.font = 'bold 14px Arial'
    this.ctx.fillText(`⏰ Time: ${this.getTimeDisplay()}`, this.width - 200, 30)
    
    const empathyColor = this.empathyScore > 70 ? '#4CAF50' : this.empathyScore > 40 ? '#FFC107' : '#F44336'
    this.ctx.fillStyle = empathyColor
    this.ctx.fillText(`💛 Empathy: ${this.empathyScore}`, this.width - 200, 55)
  }
  
  getTimeDisplay() {
    const timeMap = {
      'morning': 'Morning',
      'after_class': 'After Class',
      'lunch': 'Lunch Time'
    }
    return timeMap[this.gameTime] || this.gameTime
  }
  
  drawDialog() {
    if (this.dialog.type === 'choice') {
      this.drawChoiceDialog()
    } else {
      this.drawSimpleDialog()
    }
  }
  
  drawSimpleDialog() {
    // Draw dialog box
    const boxHeight = 150
    const boxY = this.height - boxHeight - 10
    
    // Background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'
    this.ctx.fillRect(10, boxY, this.width - 20, boxHeight)
    
    // Border
    this.ctx.strokeStyle = '#FFD700'
    this.ctx.lineWidth = 3
    this.ctx.strokeRect(10, boxY, this.width - 20, boxHeight)
    
    // NPC name (if exists)
    if (this.dialog.name) {
      this.ctx.fillStyle = '#FFD700'
      this.ctx.font = 'bold 18px Arial'
      this.ctx.fillText(this.dialog.name, 30, boxY + 30)
    }
    
    // Dialog text (word wrap)
    this.ctx.fillStyle = '#FFF'
    this.ctx.font = '16px Arial'
    this.wrapText(this.dialog.text, 30, boxY + 60, this.width - 60, 22)
    
    // Continue hint
    this.ctx.fillStyle = '#AAA'
    this.ctx.font = '12px Arial'
    this.ctx.textAlign = 'right'
    this.ctx.fillText('Press ENTER to continue', this.width - 30, boxY + boxHeight - 15)
    this.ctx.textAlign = 'left'
  }
  
  drawChoiceDialog() {
    // Calculate box height based on number of choices
    const baseHeight = 100
    const choiceHeight = 35
    const boxHeight = Math.min(baseHeight + (this.dialog.choices.length * choiceHeight), this.height - 40)
    const boxY = this.height - boxHeight - 10
    
    // Background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.9)'
    this.ctx.fillRect(10, boxY, this.width - 20, boxHeight)
    
    // Border
    this.ctx.strokeStyle = '#4A90E2'
    this.ctx.lineWidth = 3
    this.ctx.strokeRect(10, boxY, this.width - 20, boxHeight)
    
    // Question text
    this.ctx.fillStyle = '#FFD700'
    this.ctx.font = 'bold 16px Arial'
    this.wrapText(this.dialog.text, 30, boxY + 30, this.width - 60, 20)
    
    // Choices
    this.ctx.font = '14px Arial'
    let choiceY = boxY + 70
    
    for (let i = 0; i < this.dialog.choices.length; i++) {
      const choice = this.dialog.choices[i]
      
      // Choice background
      this.ctx.fillStyle = 'rgba(74, 144, 226, 0.2)'
      this.ctx.fillRect(25, choiceY - 20, this.width - 70, 30)
      
      // Choice number
      this.ctx.fillStyle = '#4A90E2'
      this.ctx.font = 'bold 14px Arial'
      this.ctx.fillText(`${i + 1}.`, 35, choiceY)
      
      // Choice text
      this.ctx.fillStyle = '#FFF'
      this.ctx.font = '14px Arial'
      const choiceText = this.truncateText(choice.text, this.width - 120)
      this.ctx.fillText(choiceText, 60, choiceY)
      
      choiceY += choiceHeight
    }
    
    // Hint
    this.ctx.fillStyle = '#AAA'
    this.ctx.font = '12px Arial'
    this.ctx.textAlign = 'right'
    this.ctx.fillText('Press 1-' + this.dialog.choices.length + ' to choose', this.width - 30, boxY + boxHeight - 15)
    this.ctx.textAlign = 'left'
  }
  
  truncateText(text, maxWidth) {
    const metrics = this.ctx.measureText(text)
    if (metrics.width <= maxWidth) return text
    
    let truncated = text
    while (this.ctx.measureText(truncated + '...').width > maxWidth && truncated.length > 0) {
      truncated = truncated.slice(0, -1)
    }
    return truncated + '...'
  }
  
  wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ')
    let line = ''
    let currentY = y
    
    for (let word of words) {
      const testLine = line + word + ' '
      const metrics = this.ctx.measureText(testLine)
      
      if (metrics.width > maxWidth && line !== '') {
        this.ctx.fillText(line, x, currentY)
        line = word + ' '
        currentY += lineHeight
      } else {
        line = testLine
      }
    }
    this.ctx.fillText(line, x, currentY)
  }
  
  loadClassroom() {
    this.currentRoom = 'classroom'
    
    // Clear existing objects
    this.obstacles = []
    this.npcs = []
    
    // Add desks
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        this.obstacles.push({
          x: 100 + col * 150,
          y: 100 + row * 120,
          width: 80,
          height: 60,
          color: '#8B4513',
          label: '🪑'
        })
      }
    }
    
    // Add teacher's desk
    this.obstacles.push({
      x: 300,
      y: 500,
      width: 120,
      height: 80,
      color: '#654321',
      label: '👩‍🏫'
    })
    
    // Initialize AI-driven NPCs
    this.npcManager.initializeNPC('victor', 250, 150, '#9B59B6')
    this.npcManager.initializeNPC('bailey', 450, 150, '#E74C3C')
    
    // Set player starting position
    this.player.x = 400
    this.player.y = 350
    
    // Trigger intro scene
    setTimeout(() => {
      this.triggerStoryNode('scenario_intro')
    }, 1000)
  }
  
  loadHallway() {
    this.currentRoom = 'hallway'
    
    this.obstacles = []
    this.npcs = []
    
    // Add lockers
    for (let i = 0; i < 10; i++) {
      this.obstacles.push({
        x: 50,
        y: 50 + i * 50,
        width: 40,
        height: 45,
        color: '#7F8C8D',
        label: '🗄️'
      })
      
      this.obstacles.push({
        x: this.width - 90,
        y: 50 + i * 50,
        width: 40,
        height: 45,
        color: '#7F8C8D',
        label: '🗄️'
      })
    }
    
    // Initialize AI-driven NPCs for hallway scene
    this.npcManager.initializeNPC('victor', 300, 250, '#9B59B6')
    this.npcManager.initializeNPC('bailey', 280, 220, '#E74C3C')
    
    this.player.x = 400
    this.player.y = 500
  }
  
  // Draw AI-driven NPCs
  drawAINPCs() {
    const visibleNPCs = this.npcManager.getVisibleNPCs()
    
    for (let agent of visibleNPCs) {
      // Draw NPC body
      this.ctx.fillStyle = agent.color
      this.ctx.fillRect(agent.x, agent.y, 32, 32)
      
      // Draw simple face
      this.ctx.fillStyle = '#FFF'
      this.ctx.fillRect(agent.x + 8, agent.y + 8, 6, 6)
      this.ctx.fillRect(agent.x + 18, agent.y + 8, 6, 6)
      
      // Draw name tag
      this.ctx.fillStyle = '#333'
      this.ctx.font = 'bold 12px Arial'
      this.ctx.textAlign = 'center'
      this.ctx.fillText(agent.data.name, agent.x + 16, agent.y - 5)
      this.ctx.textAlign = 'left'
      
      // Draw interaction indicator if player is nearby
      const distance = Math.sqrt(
        Math.pow(this.player.x - agent.x, 2) + 
        Math.pow(this.player.y - agent.y, 2)
      )
      
      if (distance < 60) {
        this.ctx.fillStyle = '#FFD700'
        this.ctx.font = 'bold 16px Arial'
        this.ctx.textAlign = 'center'
        this.ctx.fillText('💬', agent.x + 16, agent.y - 20)
        this.ctx.textAlign = 'left'
      }
      
      // Draw emotion indicator
      const emotionEmoji = {
        'nervous': '😰',
        'angry': '😠',
        'sad': '😢',
        'happy': '😊'
      }
      this.ctx.fillText(emotionEmoji[agent.currentEmotion] || '😐', agent.x + 32, agent.y + 8)
    }
  }
}


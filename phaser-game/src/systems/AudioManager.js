// 音频管理器 - 处理背景音乐和音效
export default class AudioManager {
  constructor(scene) {
    this.scene = scene
    this.backgroundMusic = null
    this.musicVolume = 0.35 // 降低默认音量，更柔和（从0.5改为0.35）
    this.sfxVolume = 0.7
    this.sounds = {}
  }

  // 创建简单的音调（因为可能没有音频文件）- 带错误处理
  createTone(frequency, duration, type = 'sine') {
    try {
      // 检查浏览器支持
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) {
        console.warn('Web Audio API not supported')
        return
      }
      
      const audioContext = new AudioContextClass()
      
      // 检查音频上下文状态
      if (audioContext.state === 'suspended') {
        // 某些浏览器需要用户交互才能播放音频
        audioContext.resume().catch(() => {
          console.warn('Audio context resume failed')
        })
      }
      
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.value = frequency
      oscillator.type = type
      
      gainNode.gain.setValueAtTime(0.3 * this.musicVolume, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + duration)
    } catch (error) {
      // 静默失败 - 音频不是必需的
      console.warn('Audio creation failed:', error.message)
    }
  }

  // 播放背景音乐（使用生成的简单旋律）- 带错误处理，改进节奏
  playBackgroundMusic(sceneKey) {
    try {
      if (this.backgroundMusic) {
        this.stopBackgroundMusic()
      }

      // 根据场景选择不同的音乐风格和节奏
      const musicConfigs = {
        'MenuScene': {
          creator: this.createMenuMusic.bind(this),
          interval: 1800 // 1.8秒，更活泼的节奏
        },
        'ClassroomScene': {
          creator: this.createCalmMusic.bind(this),
          interval: 3200 // 3.2秒，更慢更舒缓的节奏
        },
        'HallwayScene': {
          creator: this.createTenseMusic.bind(this),
          interval: 1500 // 1.5秒，紧张的节奏
        }
      }

      const config = musicConfigs[sceneKey] || musicConfigs['ClassroomScene']
      
      // 创建循环的音乐（带错误处理）
      this.backgroundMusic = {
        scene: sceneKey,
        interval: setInterval(() => {
          try {
            config.creator()
          } catch (error) {
            console.warn('Background music error:', error)
            // 停止音乐如果出错
            this.stopBackgroundMusic()
          }
        }, config.interval),
        timer: null
      }
    } catch (error) {
      console.warn('Background music initialization failed:', error)
      this.backgroundMusic = null
    }
  }

  // 创建菜单音乐（轻松愉快）- 改进为更活泼的旋律
  createMenuMusic() {
    // 使用大调和弦，创造更愉快的氛围
    const chords = [
      [261.63, 329.63, 392.00], // C, E, G (C大调)
      [293.66, 369.99, 440.00], // D, F#, A (D大调)
      [329.63, 415.30, 493.88], // E, G#, B (E大调)
      [392.00, 493.88, 587.33]  // G, B, D (G大调)
    ]
    
    const chord = chords[Math.floor(Math.random() * chords.length)]
    
    // 播放和弦的各个音符
    chord.forEach((note, index) => {
      setTimeout(() => {
        this.createTone(note, 0.25, 'sine')
      }, index * 40)
    })
  }

  // 创建平静的音乐（教室）- 缓解心理压力的舒缓音乐
  createCalmMusic() {
    // 使用更舒缓的和弦序列，选择平静的小调和弦
    const calmChords = [
      [220.00, 261.63, 329.63],     // Am和弦 (A, C, E) - 柔和
      [196.00, 246.94, 293.66],     // Gm和弦 (G, B, D) - 深沉
      [174.61, 220.00, 261.63],     // Fm和弦 (F, A, C) - 温暖
      [164.81, 207.65, 246.94],     // Em和弦 (E, G, B) - 宁静
      [146.83, 174.61, 220.00]      // Dm和弦 (D, F, A) - 舒缓
    ]
    
    const chordIndex = Math.floor(Math.random() * calmChords.length)
    const chord = calmChords[chordIndex]
    
    // 随机决定是否添加低音背景层（约30%概率）
    if (Math.random() < 0.3) {
      const bassNote = chord[0] * 0.5 // 低一个八度
      setTimeout(() => {
        this.createRelaxingTone(bassNote, 1.2, 'sine') // 更长的低音
      }, 0)
    }
    
    // 更缓慢、更轻柔地播放和弦（使用更长的延迟和更低的音量）
    chord.forEach((note, index) => {
      setTimeout(() => {
        // 使用更柔和的音色和更长的持续时间
        // 不同音符使用略有不同的时长，创造更自然的感觉
        const duration = 0.9 + (index * 0.1) // 逐渐延长的持续时间
        this.createRelaxingTone(note, duration, 'sine')
      }, index * 150) // 更慢的展开，创造流水般的柔和效果
    })
  }
  
  // 创建舒缓的音调（更柔和的音色）
  createRelaxingTone(frequency, duration, type = 'sine') {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) {
        console.warn('Web Audio API not supported')
        return
      }
      
      const audioContext = new AudioContextClass()
      
      if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {
          console.warn('Audio context resume failed')
        })
      }
      
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.value = frequency
      oscillator.type = type
      
      // 更柔和的音量曲线：缓慢淡入，缓慢淡出
      const currentTime = audioContext.currentTime
      const fadeInTime = 0.3  // 淡入时间
      const fadeOutTime = duration - 0.3  // 淡出时间
      
      // 更低的音量（20%的音乐音量，更柔和）
      gainNode.gain.setValueAtTime(0, currentTime)
      gainNode.gain.linearRampToValueAtTime(0.15 * this.musicVolume, currentTime + fadeInTime)
      gainNode.gain.linearRampToValueAtTime(0.15 * this.musicVolume, currentTime + fadeOutTime)
      gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + duration)
      
      oscillator.start(currentTime)
      oscillator.stop(currentTime + duration)
    } catch (error) {
      console.warn('Relaxing tone creation failed:', error.message)
    }
  }

  // 创建紧张的音乐（走廊对抗）
  createTenseMusic() {
    const notes = [146.83, 174.61, 196.00, 220.00] // D, F, G, A (低音)
    const note = notes[Math.floor(Math.random() * notes.length)]
    this.createTone(note, 0.2, 'sawtooth')
  }

  stopBackgroundMusic() {
    if (this.backgroundMusic) {
      if (this.backgroundMusic.interval) {
        clearInterval(this.backgroundMusic.interval)
      }
      if (this.backgroundMusic.timer) {
        clearTimeout(this.backgroundMusic.timer)
      }
      this.backgroundMusic = null
    }
  }

  // 播放音效 - 带错误处理，添加了更多音效类型
  playSound(soundName) {
    try {
      const sounds = {
        // 基础音效
        'step': () => {
          // 脚步声 - 低沉的脚步声，带随机变化
          const baseFreq = 150 + Math.random() * 30
          this.createTone(baseFreq, 0.05, 'square')
        },
        'interact': () => {
          // 交互音效 - 友好的提示音
          this.createTone(400, 0.1, 'sine')
          setTimeout(() => this.createTone(500, 0.08, 'sine'), 50)
        },
        'choice': () => {
          // 选择音效 - 清脆的音调
          this.createTone(523.25, 0.1, 'sine') // C note
        },
        'positive': () => {
          // 正面反馈 - 上升音阶
          this.createTone(523.25, 0.1, 'sine')
          setTimeout(() => this.createTone(659.25, 0.1, 'sine'), 100)
          setTimeout(() => this.createTone(783.99, 0.1, 'sine'), 200)
        },
        'negative': () => {
          // 负面反馈 - 低沉的警告音
          this.createTone(200, 0.2, 'sawtooth')
        },
        'dialogue': () => {
          // 对话音效 - 柔和的提示音
          this.createTone(350, 0.06, 'sine')
        },
        
        // 新增音效
        'notification': () => {
          // 通知显示音效 - 轻微的音调
          this.createTone(440, 0.08, 'sine')
          setTimeout(() => this.createTone(554.37, 0.08, 'sine'), 80)
        },
        'notification_close': () => {
          // 通知关闭音效 - 快速下降
          this.createTone(440, 0.05, 'sine')
        },
        'npc_talk': () => {
          // NPC说话音效 - 温和的音调
          const notes = [300, 350, 400]
          const note = notes[Math.floor(Math.random() * notes.length)]
          this.createTone(note, 0.1, 'sine')
        },
        'door_open': () => {
          // 开门音效 - 模拟门打开的声音
          this.createTone(150, 0.15, 'sawtooth')
          setTimeout(() => this.createTone(180, 0.1, 'sawtooth'), 100)
        },
        'door_close': () => {
          // 关门音效
          this.createTone(180, 0.1, 'sawtooth')
          setTimeout(() => this.createTone(150, 0.15, 'sawtooth'), 80)
        },
        'page_turn': () => {
          // 翻页音效 - 轻微的摩擦声
          this.createTone(250, 0.08, 'sawtooth')
        },
        'bell': () => {
          // 铃声 - 用于重要提示
          this.createTone(523.25, 0.2, 'sine')
          setTimeout(() => this.createTone(659.25, 0.15, 'sine'), 150)
        },
        'whoosh': () => {
          // 快速移动音效
          this.createTone(600, 0.1, 'sine')
          setTimeout(() => this.createTone(400, 0.1, 'sine'), 100)
        },
        'click': () => {
          // 点击音效 - 非常短的音调
          this.createTone(800, 0.03, 'square')
        },
        'hover': () => {
          // 悬停音效 - 非常轻微
          this.createTone(600, 0.04, 'sine')
        },
        'success': () => {
          // 成功音效 - 愉快的音调上升
          this.createTone(523.25, 0.12, 'sine')
          setTimeout(() => this.createTone(659.25, 0.12, 'sine'), 120)
          setTimeout(() => this.createTone(783.99, 0.12, 'sine'), 240)
        },
        'error': () => {
          // 错误音效 - 低沉的警告
          this.createTone(200, 0.2, 'sawtooth')
        }
      }

      const soundFunc = sounds[soundName]
      if (soundFunc) {
        soundFunc()
      } else {
        console.warn(`Sound ${soundName} not found`)
      }
    } catch (error) {
      // 音效失败不影响游戏
      console.warn(`Sound ${soundName} failed:`, error)
    }
  }

  setMusicVolume(volume) {
    this.musicVolume = Phaser.Math.Clamp(volume, 0, 1)
  }

  setSFXVolume(volume) {
    this.sfxVolume = Phaser.Math.Clamp(volume, 0, 1)
  }
}

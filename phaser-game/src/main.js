import Phaser from 'phaser'
import BootScene from './scenes/BootScene'
import MenuScene from './scenes/MenuScene'
import SchoolScene from './scenes/SchoolScene'
import ClassroomScene from './scenes/ClassroomScene'
import HallwayScene from './scenes/HallwayScene'
import UIScene from './scenes/UIScene'

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 750, // 进一步增加高度，让场景区域更高
  parent: 'game-container',
  pixelArt: true,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scene: [BootScene, MenuScene, SchoolScene, ClassroomScene, HallwayScene, UIScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
}

const game = new Phaser.Game(config)

// Global game state - 初始化全局游戏状态
window.gameState = {
  empathyScore: 100,
  mentalHealth: 100,
  mentalHealthScore: 100, // 兼容两种命名
  currentTime: 'morning',
  storyProgress: [],
  playerName: 'Stan',
  selectedCharacter: 'stan'
}

export default game


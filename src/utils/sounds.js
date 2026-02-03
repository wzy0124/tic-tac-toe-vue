// 简单的音效（使用 Web Audio API）
export class GameSounds {
  constructor() {
    this.audioContext = null
    this.soundsEnabled = localStorage.getItem('ticTacToe_sounds') !== 'false'
  }

  init() {
    if (!this.audioContext && typeof window.AudioContext !== 'undefined') {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    }
  }

  playTone(frequency, duration) {
    if (!this.soundsEnabled || !this.audioContext) return

    try {
      const oscillator = this.audioContext.createOscillator()
      const gainNode = this.audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(this.audioContext.destination)

      oscillator.frequency.value = frequency
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration)

      oscillator.start(this.audioContext.currentTime)
      oscillator.stop(this.audioContext.currentTime + duration)
    } catch (error) {
      console.log('音效播放失败:', error)
    }
  }

  playMoveSound() {
    this.playTone(523.25, 0.1) // C5
  }

  playWinSound() {
    this.playTone(659.25, 0.5) // E5
  }

  playDrawSound() {
    this.playTone(392.00, 0.3) // G4
  }

  toggleSounds(enabled) {
    this.soundsEnabled = enabled
    localStorage.setItem('ticTacToe_sounds', enabled)
  }
}

// 导出单例
export const gameSounds = new GameSounds()

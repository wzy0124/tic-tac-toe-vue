<template>
  <div class="game-container">
    <!-- 游戏设置按钮 -->
    <button class="settings-toggle" @click="showSettings = !showSettings">
      ⚙️ 设置
    </button>

    <!-- 设置面板 -->
    <GameSettings v-if="showSettings" />

    <!-- 玩家统计 -->
    <div class="player-stats">
      <div class="stat-item">
        <div class="stat-value" style="color: var(--x-color, #e74c3c);">{{ stats.xWins }}</div>
        <div class="stat-label">X 获胜</div>
      </div>
      <div class="stat-item">
        <div class="stat-value" style="color: #9b59b6;">{{ stats.draws }}</div>
        <div class="stat-label">平局</div>
      </div>
      <div class="stat-item">
        <div class="stat-value" style="color: var(--o-color, #2ecc71);">{{ stats.oWins }}</div>
        <div class="stat-label">O 获胜</div>
      </div>
    </div>

    <!-- 游戏状态显示 -->
    <div class="game-status" :class="statusClass">
      {{ statusMessage }}
    </div>

    <!-- 棋盘组件 -->
    <TicTacToeBoard :board="board"
                    :winning-line="winningLine"
                    :symbol-style="symbolStyle"
                    @cell-click="onCellClick" />

    <!-- 控制按钮 -->
    <div class="game-controls">
      <button class="btn btn-primary"
              @click="resetGame">
        🔄 重新开始
      </button>

      <button class="btn btn-secondary"
              @click="undoMove"
              :disabled="!canUndo">
        ↩️ 撤销一步
      </button>
    </div>

    <!-- 游戏模式切换 -->
    <div class="game-mode">
      <label>游戏模式：</label>
      <div class="mode-buttons">
        <button class="mode-btn"
                :class="{ active: gameMode === 'pvp' }"
                @click="setGameMode('pvp')">
          👥 双人对战
        </button>
        <button class="mode-btn"
                :class="{ active: gameMode === 'pvc' }"
                @click="setGameMode('pvc')">
          🤖 对战 AI
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import TicTacToeBoard from './TicTacToeBoard.vue'
import GameSettings from './GameSettings.vue'
import { gameSounds } from '../utils/sounds'

// 游戏核心状态
const board = ref(Array(9).fill(''))
const currentPlayer = ref('X')
const winner = ref(null)
const winningLine = ref([])
const moveHistory = ref([])
const stats = ref({ xWins: 0, oWins: 0, draws: 0 })
const showSettings = ref(false)
const gameMode = ref('pvp') // 'pvp' 或 'pvc'
const symbolStyle = ref('default')

// 计算属性
const statusMessage = computed(() => {
  if (winner.value === 'X') return '🎉 X 获胜！'
  if (winner.value === 'O') return '🎉 O 获胜！'
  if (winner.value === 'draw') return '🤝 平局！'
  return `${currentPlayer.value === 'X' ? '❌' : '⭕'} 轮到：${currentPlayer.value}`
})

const statusClass = computed(() => {
  if (winner.value === 'X') return 'status-x-wins'
  if (winner.value === 'O') return 'status-o-wins'
  if (winner.value === 'draw') return 'status-draw'
  return 'status-playing'
})

const xWins = computed(() => stats.value.xWins)
const oWins = computed(() => stats.value.oWins)
const draws = computed(() => stats.value.draws)
const canUndo = computed(() => moveHistory.value.length > 0 && !winner.value)

// 获胜组合
const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // 横
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // 竖
  [0, 4, 8], [2, 4, 6] // 斜
]

// 初始化音效
onMounted(() => {
  gameSounds.init()
  loadStats()
  loadSettings()

  // 监听设置变化
  window.addEventListener('ticTacToeSettingsChanged', handleSettingsChange)
})

onUnmounted(() => {
  window.removeEventListener('ticTacToeSettingsChanged', handleSettingsChange)
})

function handleSettingsChange(event) {
  if (event.detail.symbolStyle) {
    symbolStyle.value = event.detail.symbolStyle
  }
}

function loadSettings() {
  const savedSymbolStyle = localStorage.getItem('ticTacToe_symbolStyle')
  if (savedSymbolStyle) {
    symbolStyle.value = savedSymbolStyle
  }
}

// 处理格子点击
function onCellClick(index) {
  if (board.value[index] || winner.value) return

  // 记录这一步
  moveHistory.value.push({
    board: [...board.value],
    player: currentPlayer.value,
    position: index
  })

  // 落子
  board.value[index] = currentPlayer.value

  // 播放音效
  gameSounds.playMoveSound()

  // 检查胜负
  checkWinner()

  // 如果没有赢家，切换玩家
  if (!winner.value) {
    currentPlayer.value = currentPlayer.value === 'X' ? 'O' : 'X'

    // 如果是AI模式且轮到AI
    if (gameMode.value === 'pvc' && currentPlayer.value === 'O' && !winner.value) {
      // 稍后实现AI
      setTimeout(() => {
        makeAiMove()
      }, 500)
    }
  }
}

// AI移动（简单随机AI，第三阶段会完善）
function makeAiMove() {
  if (winner.value) return

  // 找到所有空位
  const emptyCells = board.value
    .map((cell, index) => cell === '' ? index : -1)
    .filter(index => index !== -1)

  if (emptyCells.length === 0) return

  // 随机选择一个空位
  const randomIndex = Math.floor(Math.random() * emptyCells.length)
  const aiMoveIndex = emptyCells[randomIndex]

  // 执行AI落子
  onCellClick(aiMoveIndex)
}

// 检查胜负
function checkWinner() {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line
    if (board.value[a] && board.value[a] === board.value[b] && board.value[a] === board.value[c]) {
      winner.value = board.value[a]
      winningLine.value = line

      // 更新统计
      if (winner.value === 'X') {
        stats.value.xWins++
      } else {
        stats.value.oWins++
      }

      // 播放获胜音效
      gameSounds.playWinSound()

      // 保存到本地存储
      saveStats()
      return
    }
  }

  // 平局检查
  if (!board.value.includes('')) {
    winner.value = 'draw'
    winningLine.value = []
    stats.value.draws++
    gameSounds.playDrawSound()
    saveStats()
  }
}

// 撤销一步
function undoMove() {
  if (moveHistory.value.length === 0 || winner.value) return

  const lastMove = moveHistory.value.pop()
  board.value = lastMove.board
  currentPlayer.value = lastMove.player
  winner.value = null
  winningLine.value = []
}

// 重置游戏
function resetGame() {
  board.value = Array(9).fill('')
  currentPlayer.value = 'X'
  winner.value = null
  winningLine.value = []
  moveHistory.value = []
}

// 设置游戏模式
function setGameMode(mode) {
  gameMode.value = mode
  localStorage.setItem('ticTacToe_gameMode', mode)
  resetGame()
}

// 保存/加载统计
function saveStats() {
  localStorage.setItem('ticTacToe_stats', JSON.stringify(stats.value))
}

function loadStats() {
  const saved = localStorage.getItem('ticTacToe_stats')
  if (saved) {
    stats.value = JSON.parse(saved)
  }
}

// 监听游戏结束
watch(winner, (newWinner) => {
  if (newWinner) {
    console.log(`游戏结束！${newWinner === 'draw' ? '平局' : `获胜者：${newWinner}`}`)
  }
})

// 加载保存的游戏模式
const savedGameMode = localStorage.getItem('ticTacToe_gameMode')
if (savedGameMode) {
  gameMode.value = savedGameMode
}
</script>

<style scoped>
  .game-container {
    position: relative;
    max-width: 400px;
    margin: 0 auto;
  }

  .settings-toggle {
    position: absolute;
    top: -50px;
    right: 0;
    background: white;
    border: 1px solid #ddd;
    border-radius: 20px;
    padding: 5px 15px;
    cursor: pointer;
    font-size: 0.9em;
    transition: all 0.3s;
  }

    .settings-toggle:hover {
      background: #f0f0f0;
    }

  .player-stats {
    display: flex;
    justify-content: space-between;
    width: 100%;
    margin: 15px 0;
    padding: 15px;
    background: #f8f9fa;
    border-radius: 10px;
  }

  .stat-item {
    text-align: center;
    flex: 1;
  }

  .stat-value {
    font-size: 1.8em;
    font-weight: bold;
  }

  .stat-label {
    font-size: 0.9em;
    color: #7f8c8d;
    margin-top: 5px;
  }

  .game-status {
    font-size: 1.3em;
    font-weight: bold;
    margin: 20px 0;
    text-align: center;
    padding: 15px;
    border-radius: 10px;
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    transition: all 0.3s;
  }

  .status-playing {
    color: #3498db;
    border-left: 4px solid #3498db;
  }

  .status-x-wins {
    color: #e74c3c;
    background: linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%);
    animation: pulse 0.5s ease infinite alternate;
  }

  .status-o-wins {
    color: #2ecc71;
    background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
    animation: pulse 0.5s ease infinite alternate;
  }

  .status-draw {
    color: #9b59b6;
    background: linear-gradient(135deg, #d8bfd8 0%, #eee 100%);
  }

  @keyframes pulse {
    from {
      transform: scale(1);
    }

    to {
      transform: scale(1.02);
    }
  }

  .game-controls {
    margin: 25px 0;
    display: flex;
    gap: 15px;
    justify-content: center;
  }

  .btn {
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    font-size: 1em;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.2s;
    min-width: 120px;
  }

  .btn-primary {
    background: var(--x-color, #3498db);
    color: white;
  }

    .btn-primary:hover {
      opacity: 0.9;
    }

  .btn-secondary {
    background: #95a5a6;
    color: white;
  }

    .btn-secondary:hover {
      background: #7f8c8d;
    }

    .btn-secondary:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }

  .game-mode {
    margin-top: 25px;
    padding: 15px;
    background: #f8f9fa;
    border-radius: 10px;
  }

    .game-mode label {
      display: block;
      margin-bottom: 10px;
      color: #2c3e50;
      font-weight: bold;
    }

  .mode-buttons {
    display: flex;
    gap: 10px;
  }

  .mode-btn {
    flex: 1;
    padding: 12px;
    border: 2px solid #ddd;
    background: white;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s;
  }

    .mode-btn:hover {
      border-color: #3498db;
    }

    .mode-btn.active {
      background: #3498db;
      color: white;
      border-color: #3498db;
    }
</style>

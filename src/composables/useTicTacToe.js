import { ref, computed } from 'vue'

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
]

export function useTicTacToe() {
  const board = ref(Array(9).fill(null))
  const currentPlayer = ref('X')
  const winner = ref(null)
  const winningLine = ref([])
  const moveHistory = ref([])
  const stats = ref({
    xWins: parseInt(localStorage.getItem('ticTacToe_xWins')) || 0,
    oWins: parseInt(localStorage.getItem('ticTacToe_oWins')) || 0,
    draws: parseInt(localStorage.getItem('ticTacToe_draws')) || 0
  })

  const statusMessage = computed(() => {
    if (winner.value) {
      return winner.value === 'draw' ? '🤝 平局！' : `🎉 获胜者：${winner.value}`
    }
    return `${currentPlayer.value === 'X' ? '❌' : '⭕'} 轮到：${currentPlayer.value}`
  })

  const canUndo = computed(() => moveHistory.value.length > 0 && !winner.value)

  function makeMove(index) {
    if (board.value[index] || winner.value) return false

    moveHistory.value.push({
      board: [...board.value],
      player: currentPlayer.value,
      position: index
    })

    board.value[index] = currentPlayer.value

    if (checkWinner()) {
      updateStats()
      return true
    }

    if (isDraw()) {
      winner.value = 'draw'
      stats.value.draws++
      updateStats()
      return true
    }

    currentPlayer.value = currentPlayer.value === 'X' ? 'O' : 'X'
    return true
  }

  function checkWinner() {
    for (const line of WINNING_LINES) {
      const [a, b, c] = line
      if (board.value[a] && board.value[a] === board.value[b] && board.value[a] === board.value[c]) {
        winner.value = board.value[a]
        winningLine.value = line
        return true
      }
    }
    return false
  }

  function isDraw() {
    return !board.value.includes(null) && !winner.value
  }

  function undoMove() {
    if (moveHistory.value.length === 0) return false

    const lastMove = moveHistory.value.pop()
    board.value = lastMove.board
    currentPlayer.value = lastMove.player
    winner.value = null
    winningLine.value = []
    return true
  }

  function resetGame() {
    board.value = Array(9).fill(null)
    currentPlayer.value = 'X'
    winner.value = null
    winningLine.value = []
    moveHistory.value = []
  }

  function updateStats() {
    if (winner.value === 'X') {
      stats.value.xWins++
    } else if (winner.value === 'O') {
      stats.value.oWins++
    }

    // 保存到localStorage
    localStorage.setItem('ticTacToe_xWins', stats.value.xWins)
    localStorage.setItem('ticTacToe_oWins', stats.value.oWins)
    localStorage.setItem('ticTacToe_draws', stats.value.draws)
  }

  return {
    // 状态
    board,
    currentPlayer,
    winner,
    winningLine,
    stats,

    // 计算属性
    statusMessage,
    canUndo,

    // 方法
    makeMove,
    undoMove,
    resetGame
  }
}

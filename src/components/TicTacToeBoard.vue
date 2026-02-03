<template>
  <div class="board">
    <div class="grid-container">
      <div v-for="(cell, index) in board"
           :key="index"
           class="grid-cell"
           :class="{
          'cell-x': cell === 'X',
          'cell-o': cell === 'O',
          'winning-cell': isWinningCell(index)
        }"
           @click="$emit('cell-click', index)">
        <div class="cell-content">
          <span v-if="cell === 'X'" class="symbol-x">
            {{ getSymbol('X') }}
          </span>
          <span v-else-if="cell === 'O'" class="symbol-o">
            {{ getSymbol('O') }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { computed } from 'vue'

  const props = defineProps({
    board: {
      type: Array,
      required: true
    },
    winningLine: {
      type: Array,
      default: () => []
    },
    symbolStyle: {
      type: String,
      default: 'default'
    }
  })

  defineEmits(['cell-click'])

  const isWinningCell = (index) => {
    return props.winningLine && props.winningLine.includes(index)
  }

  const getSymbol = (player) => {
    if (props.symbolStyle === 'emoji') {
      return player === 'X' ? '❌' : '⭕'
    } else if (props.symbolStyle === 'simple') {
      return player
    } else {
      // default
      return player === 'X' ? '×' : '○'
    }
  }
</script>

<style scoped>
  /* 保持原有样式，但使用CSS变量 */
  .board {
    width: 100%;
    max-width: 320px;
    margin: 0 auto;
    padding: 10px;
  }

  .grid-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-gap: 8px;
    background-color: var(--board-bg, #34495e);
    padding: 10px;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }

  .grid-cell {
    aspect-ratio: 1 / 1;
    background: var(--cell-bg, white);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }

    .grid-cell:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }

  .cell-x {
    background: linear-gradient(135deg, var(--x-color, #ff6b6b) 0%, #ff8e8e 100%);
  }

  .cell-o {
    background: linear-gradient(135deg, var(--o-color, #4ecdc4) 0%, #44a08d 100%);
  }

  .cell-content {
    font-size: 3.5em;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  .symbol-x {
    color: var(--x-color, #c0392b);
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  }

  .symbol-o {
    color: var(--o-color, #27ae60);
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  }

  /* 保持原有的动画效果 */
  .winning-cell {
    animation: winPulse 1s ease infinite;
  }

  @keyframes winPulse {
    0%, 100% {
      transform: scale(1);
    }

    50% {
      transform: scale(1.05);
    }
  }

  .cell-content span {
    animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  @keyframes popIn {
    from {
      transform: scale(0);
      opacity: 0;
    }

    to {
      transform: scale(1);
      opacity: 1;
    }
  }
</style>

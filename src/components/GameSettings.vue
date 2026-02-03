<template>
  <div class="settings-panel">
    <h3>游戏设置</h3>

    <div class="setting-item">
      <label>
        <input type="checkbox" v-model="soundsEnabled" @change="toggleSounds">
        启用音效
      </label>
    </div>

    <div class="setting-item">
      <label>
        <input type="checkbox" v-model="animationsEnabled" @change="toggleAnimations">
        启用动画
      </label>
    </div>

    <div class="setting-item">
      <label>棋盘主题：</label>
      <select v-model="theme" @change="changeTheme">
        <option value="classic">经典蓝色</option>
        <option value="dark">深色模式</option>
        <option value="nature">自然绿色</option>
        <option value="warm">温暖橙色</option>
      </select>
    </div>

    <div class="setting-item">
      <label>棋子样式：</label>
      <select v-model="symbolStyle" @change="changeSymbolStyle">
        <option value="default">默认 (×/○)</option>
        <option value="emoji">Emoji (❌/⭕)</option>
        <option value="simple">简洁 (X/O)</option>
      </select>
    </div>
  </div>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import { gameSounds } from '../utils/sounds'

  const soundsEnabled = ref(true)
  const animationsEnabled = ref(true)
  const theme = ref('classic')
  const symbolStyle = ref('default')

  onMounted(() => {
    // 从本地存储加载设置
    const savedSounds = localStorage.getItem('ticTacToe_sounds')
    if (savedSounds !== null) {
      soundsEnabled.value = savedSounds === 'true'
    }

    const savedAnimations = localStorage.getItem('ticTacToe_animations')
    if (savedAnimations !== null) {
      animationsEnabled.value = savedAnimations === 'true'
    }

    const savedTheme = localStorage.getItem('ticTacToe_theme')
    if (savedTheme) {
      theme.value = savedTheme
    }

    const savedSymbolStyle = localStorage.getItem('ticTacToe_symbolStyle')
    if (savedSymbolStyle) {
      symbolStyle.value = savedSymbolStyle
    }
  })

  function toggleSounds() {
    gameSounds.toggleSounds(soundsEnabled.value)
    localStorage.setItem('ticTacToe_sounds', soundsEnabled.value)
  }

  function toggleAnimations() {
    localStorage.setItem('ticTacToe_animations', animationsEnabled.value)
    // 触发事件让其他组件知道动画设置改变了
    window.dispatchEvent(new CustomEvent('ticTacToeSettingsChanged', {
      detail: { animations: animationsEnabled.value }
    }))
  }

  function changeTheme() {
    localStorage.setItem('ticTacToe_theme', theme.value)
    applyTheme()
  }

  function changeSymbolStyle() {
    localStorage.setItem('ticTacToe_symbolStyle', symbolStyle.value)
    // 触发事件
    window.dispatchEvent(new CustomEvent('ticTacToeSettingsChanged', {
      detail: { symbolStyle: symbolStyle.value }
    }))
  }

  function applyTheme() {
    const root = document.documentElement

    // 移除所有主题类
    root.classList.remove('theme-classic', 'theme-dark', 'theme-nature', 'theme-warm')

    // 添加当前主题类
    root.classList.add(`theme-${theme.value}`)

    // 设置CSS变量
    const themes = {
      classic: {
        '--bg-color': '#f5f7fa',
        '--board-bg': '#34495e',
        '--cell-bg': 'white',
        '--x-color': '#e74c3c',
        '--o-color': '#2ecc71'
      },
      dark: {
        '--bg-color': '#1a1a2e',
        '--board-bg': '#16213e',
        '--cell-bg': '#0f3460',
        '--x-color': '#e94560',
        '--o-color': '#64dfdf'
      },
      nature: {
        '--bg-color': '#f1f8e9',
        '--board-bg': '#33691e',
        '--cell-bg': '#dcedc8',
        '--x-color': '#d32f2f',
        '--o-color': '#388e3c'
      },
      warm: {
        '--bg-color': '#fff3e0',
        '--board-bg': '#e65100',
        '--cell-bg': '#ffe0b2',
        '--x-color': '#c2185b',
        '--o-color': '#f57c00'
      }
    }

    const currentTheme = themes[theme.value]
    Object.entries(currentTheme).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })
  }

  // 初始化时应用主题
  applyTheme()
</script>

<style scoped>
  .settings-panel {
    background: white;
    border-radius: 10px;
    padding: 15px;
    margin: 20px 0;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  }

    .settings-panel h3 {
      color: #2c3e50;
      margin-top: 0;
      margin-bottom: 15px;
      font-size: 1.1em;
    }

  .setting-item {
    margin: 10px 0;
    padding: 8px 0;
    border-bottom: 1px solid #eee;
  }

    .setting-item:last-child {
      border-bottom: none;
    }

    .setting-item label {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #555;
      cursor: pointer;
    }

    .setting-item input[type="checkbox"] {
      width: 18px;
      height: 18px;
    }

    .setting-item select {
      padding: 5px 10px;
      border-radius: 5px;
      border: 1px solid #ddd;
      background: white;
      color: #333;
      margin-top: 5px;
      width: 100%;
    }
</style>

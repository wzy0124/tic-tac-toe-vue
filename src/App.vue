<template>
  <div id="app">
    <h1>井字棋 Tic-Tac-Toe</h1>
    <TicTacToeGame />
  </div>
</template>

<script setup>
import TicTacToeGame from './components/TicTacToeGame.vue'
</script>

<style>
  #app {
    max-width: 500px;
    margin: 0 auto;
    padding: 20px;
    text-align: center;
  }
</style>

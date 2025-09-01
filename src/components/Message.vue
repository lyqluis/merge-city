<script setup lang="ts">
import { message } from '../utils/message'
</script>

<template>
  <!-- Message display -->
  <div v-if="message"
    class="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-opacity duration-300">
    {{ message }}
  </div>
</template>
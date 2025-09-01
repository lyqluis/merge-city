<script setup lang="ts">
import { computed } from 'vue'
import { getNextCityState } from '../gameSettings/cityStates'
import { gameState } from '../utils/state'
import { isDevelopment } from '../utils/dev'
import { formatPercent } from '../utils/num'

const nextCityState = computed(() => {
  const { population } = gameState
  return getNextCityState(population)
})

</script>

<template>
  <!-- progress -->
  <div class="w-full p-5">
    <div class="flex justify-between mb-2">
      <!-- current state -->
      <div class="flex flex-col items-start">
        <span class="text-base font-medium text-blue-700 dark:text-white">{{ gameState.cityState?.name }}</span>
        <span class="text-base font-medium text-blue-700 dark:text-white">人口：{{ gameState.population }}</span>
        <span class="text-base font-medium text-blue-700 dark:text-white">幸福度：{{
          formatPercent(gameState.happiness) }}</span>
        <span v-if="isDevelopment()" class="text-base font-medium text-blue-700 dark:text-white">满意度：{{
          gameState.satisfaction }}</span>
      </div>
      <!-- next state -->
      <div class="flex flex-col items-start">
        <span class="text-base font-medium text-blue-700 dark:text-white">{{ nextCityState?.name }}</span>
        <span class="text-base font-medium text-blue-700 dark:text-white">人口：{{ nextCityState?.minPopulation }}</span>
        <span class="text-base font-medium text-blue-700 dark:text-white">幸福度：{{ nextCityState?.minHappiness
          * 100 }}%</span>
      </div>
    </div>

    <div class="w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700">
      <div class="bg-blue-600 h-4 rounded-full transition-all duration-500 ease-in-out"
        :style="{ width: gameState.population / nextCityState?.minPopulation * 100 + '%' }"></div>
    </div>
  </div>
</template>
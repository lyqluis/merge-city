<script setup lang="ts">
import { ref } from "vue"
import { isValidSkill, type Skill } from "../utils/skills"
import { gameState } from "../utils/state";

// Props
const props = defineProps<{
  skills: Skill[]
}>()

// Events
const emit = defineEmits<{
  (e: 'useSkill', skill: Skill): void
}>()

// Skill details modal
const showSkillDetailsModal = ref(false)
const selectedSkillDetails = ref<Skill | null>(null)
const tooltipStyle = ref({
  top: '0px',
  left: '0px'
})

// Show skill details
const showSkillDetails = (skill: Skill, event: MouseEvent) => {
  selectedSkillDetails.value = skill
  showSkillDetailsModal.value = true

  // Position the tooltip in the center of the screen
  tooltipStyle.value = {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)'
  }

  // Prevent event from bubbling up
  event.stopPropagation()
}

// Use skill from tooltip
const triggerSkill = () => {
  if (selectedSkillDetails.value) {
    emit('useSkill', selectedSkillDetails.value)
    showSkillDetailsModal.value = false
  }
}
</script>

<template>
  <div class="mt-6 w-full max-w-md">
    <h2 class="text-lg font-bold mb-2 text-gray-800">政策</h2>
    <div class="flex flex-wrap gap-2">
      <button v-for="skill in skills" :key="skill.id"
        class="w-12 h-12 rounded-md flex items-center justify-center cursor-pointer transition-all duration-300 bg-white shadow-sm hover:shadow-md hover:scale-105"
        @click="(event) => showSkillDetails(skill, event)">
        <span class="text-xl">{{ skill.icon }}</span>
      </button>
    </div>
  </div>

  <!-- Skill Details Tooltip -->
  <div v-if="showSkillDetailsModal" class="fixed inset-0 z-50">
    <!-- Overlay layer to freeze background -->
    <div class="absolute inset-0 bg-black opacity-20"></div>

    <!-- Tooltip content -->
    <div class="absolute bg-white rounded-lg p-4 shadow-lg border border-gray-200 max-w-xs" :style="tooltipStyle">
      <h3 class="font-bold text-gray-800">
        <span class="text-lg mr-2">{{ selectedSkillDetails?.icon }}</span>
        {{ selectedSkillDetails?.name }}
      </h3>
      <p class="text-sm text-gray-600 mt-1">{{ selectedSkillDetails?.description }}</p>
      <div class="flex flex-col items-start mt-2">
        <span class="text-xs text-gray-500">
          消耗：{{ selectedSkillDetails?.cost[0] }} 资金，{{ selectedSkillDetails?.cost[1] }} 能源
        </span>
        <span class="text-xs text-gray-500">
          {{ selectedSkillDetails?.type === 'one_time' ? '一次性' : '可重复使用' }}
        </span>
      </div>
      <div class="flex justify-between mt-3">
        <button
          class="bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold py-1 px-3 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="!isValidSkill(selectedSkillDetails, gameState)" @click="triggerSkill">
          使用技能
        </button>
        <button class="bg-gray-500 hover:bg-gray-600 text-white text-sm font-bold py-1 px-3 rounded transition-colors"
          @click="showSkillDetailsModal = false">
          关闭
        </button>
      </div>
    </div>
  </div>
</template>

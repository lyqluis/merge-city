<script setup lang="ts">
import { nextSkillThreshold, canGetSkill } from '../utils/skills'
import { gameState } from '../utils/state'

defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void
}>()

const showSkillSelection = () => {
  emit("update:modelValue", true)
}
</script>

<template>
  <button
    class="flex flex-col justify-center bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors disabled:opacity-50"
    :disabled="!canGetSkill" @click="showSkillSelection">
    <span>新政策</span>
    <span v-if="!canGetSkill">（距离解锁下个政策还有{{ nextSkillThreshold - gameState.satisfaction }}满意度）</span>
  </button>
</template>
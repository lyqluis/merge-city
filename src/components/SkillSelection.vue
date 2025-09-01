<script setup lang="ts">
import { computed } from "vue"
import { selectNewSkill, skills, type Skill } from "../utils/skills"

// Props
const props = defineProps<{
	modelValue: boolean
	selectedSkills: Skill[]
}>()

// Emits
const emit = defineEmits<{
	(e: "update:modelValue", value: boolean): void
	(e: "skillSelected", skill: Skill): void
}>()

// Reactive state
const showSkillSelection = computed({
	get: () => props.modelValue,
	set: (value) => emit("update:modelValue", value)
})

// Function to get 3 random skills for selection
// TODO: 从符合 requiredPopulation 中的 skill 中随机选择
const getRandomSkills = () => {
	const availableSkills = skills.filter(skill =>
		!props.selectedSkills.some(selected => selected.id === skill.id)
	)

	// Shuffle array and take first 3
	const shuffled = [...availableSkills].sort(() => 0.5 - Math.random())
	return shuffled.slice(0, 3)
}

// Computed property for random skills
const randomSkills = computed(() => getRandomSkills())

// Function to select a skill (emit to parent)
// handle select
const handleSelect = (skill: Skill) => {
	selectNewSkill(skill)
	emit("skillSelected", skill)	// emit skillSelected event to parent
	showSkillSelection.value = false
}

// Function to close the modal
const closeSkillSelection = () => {
	showSkillSelection.value = false
}
</script>

<template>
	<!-- Skill Selection Modal -->
	<div v-if="showSkillSelection" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
		<div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
			<h2 class="text-2xl font-bold mb-4 text-gray-800">选择一个技能</h2>
			<p class="text-gray-600 mb-4">从以下技能中选择一个加入你的技能树</p>

			<!-- Skills grid -->
			<div class="grid grid-cols-1 gap-4">
				<div v-for="skill in randomSkills" :key="skill.id"
					class="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
					@click="handleSelect(skill)">
					<div class="flex items-center">
						<span class="text-2xl mr-3">{{ skill.icon }}</span>
						<div class="flex-1">
							<h3 class="font-bold text-lg text-gray-800">
								{{ skill.name }}
								<span v-if="skill.type === 'one_time'"
									class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded ml-2">一次性</span>
							</h3>
							<p class="text-gray-600">{{ skill.description }}</p>
							<!-- <p class="text-xs text-gray-500 mt-1">需要人口：{{ skill.requiredPopulation }}</p> -->
						</div>
					</div>
				</div>
			</div>

			<!-- Close button -->
			<button
				class="mt-4 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors w-full"
				@click="closeSkillSelection">
				取消
			</button>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watchEffect } from "vue"
import {
	findConnectedMatches,
	generateNewTiles,
	getEmptyPositions,
	countRequiredTiles,
	Tile,
	type Position,
} from "../utils/gameLogic"
import {
	gameGrid,
	selectedTile,
	movedTile,
	showSkills,
	generateInitialBlockTiles
} from "../utils/board"
import { mySkills, skills, type Skill } from "../utils/skills"
import SkillSelection from "./SkillSelection.vue"
import SkillList from "./SkillList.vue"

// Game state
import { caculateGridHappiness, gameState, resetGameState } from "../utils/state"
import { generateBlockInTile } from "../utils/board"
import { randomGenerator } from "../utils/random"
import {
	getBlockByTypeAndLevel,
	type BlockType,
} from "../utils/block"
import NextLevel from "./NextLevel.vue"
import { formatPercent } from "../utils/num"
import { showMessage } from "../utils/message"
import Message from "./Message.vue"
import SkillSelectButton from './SkillSelectButton.vue'

let tileId = 0

const blockTypeGenerator = computed(() => {
	const { requiredBlocks } = gameState.cityState
	console.log('computed requiredBlocks', requiredBlocks)
	return randomGenerator<BlockType>(requiredBlocks)
})

const initializeGrid = () => {
	// Use the grid size from the current city state
	const currentGridSize = gameState.cityState.grid

	// Create an empty grid with tiles first
	const newGrid: Tile[][] = []
	for (let i = 0; i < currentGridSize; i++) {
		const row: Tile[] = []
		for (let j = 0; j < currentGridSize; j++) {
			const emptyTile: Tile = {
				color: "bg-gray-300",
				type: 0, // Mark as empty
				id: tileId++,
				name: "Empty",
			}
			row.push(emptyTile)
		}
		newGrid.push(row)
	}
	gameGrid.value = newGrid

	// Generate random initial tiles (about 50% of the grid)
	const numInitialTiles = Math.floor(currentGridSize * currentGridSize * 0.5)
	generateInitialBlockTiles(numInitialTiles)
}

// Reset game state
const resetGame = () => {
	// Reset game state
	resetGameState()

	// Reset tile ID counter
	tileId = 0

	// Reset selected and moved tiles
	selectedTile.value = null
	movedTile.value = null

	// Reinitialize the grid
	initializeGrid()
}

const generateAndFindAndRemoveTiles = () => {
  
}

// Remove matched tiles and generate new tiles
const removeMatches = (matches: Position[]) => {
	// Count population tiles that are being removed for population calculation
	const res = { population: 0, energy: 0, happiness: 0, money: 0 }
	// 结算
	matches.forEach((pos) => {
		const tile = gameGrid.value[pos.row][pos.col]
		const block = tile.block
		if (block) {
			const type = block.type as BlockType
			res[type] += block.value ?? 0
		}
	})

	// Remove tiles (except the moved tile)
	matches.forEach((pos) => {
		// Don't remove the moved tile
		if (
			movedTile.value &&
			movedTile.value.row === pos.row &&
			movedTile.value.col === pos.col
		) {
			console.log(`Preserving moved tile at row: ${pos.row}, col: ${pos.col}`)
			return
		}

		// Remove the tile
		gameGrid.value[pos.row][pos.col].block = undefined
		gameGrid.value[pos.row][pos.col].type = 0
	})

	return res
}

// Track used one-time skills
const usedOneTimeSkills = ref<string[]>([])

// State for skill selection modal
const showSkillSelection = ref(false)

// TODO: remove
// Check for skill triggers based on population
const checkSkillTriggers = () => {
	// Check if any skills are available based on current population
	const availableSkills = skills.filter(
		(skill) => {
			// Check if skill requirements are met
			const requirementsMet = gameState.population >= skill.requiredPopulation

			// Check if one-time skill has already been used
			const isOneTimeSkill = skill.type === 'one_time'
			const alreadyUsed = usedOneTimeSkills.value.includes(skill.id)

			return requirementsMet && (!isOneTimeSkill || !alreadyUsed)
		}
	)

	// If there are available skills, show the skills panel
	if (availableSkills.length > 0) {
		// showSkills.value = true
	}
}

// Find and remove matches
const findAndRemoveMatches = () => {
	const matches = findConnectedMatches(gameGrid, gameState.cityState.grid)
	console.log('find remove matches', matches)

	if (matches.length > 0) {
		// TODO: 连击奖励？
		console.log(`Found ${matches.length} matching tiles`)
		const res = removeMatches(matches)
		gameState.population += res.population
		gameState.energy += res.energy
		gameState.money += res.money
		gameState.satisfaction += res.happiness	// 满意度

		// Check for skill triggers after updating population
		// checkSkillTriggers()
		// TODO: update skill threshold index
	}

	// Clear moved tile after processing
	movedTile.value = null
}

watchEffect(() => {
	// Recalculate happiness whenever gameGrid or gameState changes
	// 幸福度 = 棋盘宜居度 + 三消积累的满意度
	const satisfaction = gameState.population ? (gameState.satisfaction / gameState.population * 0.5) : 0
	const gridHappiness = caculateGridHappiness(gameGrid.value.flat())
	gameState.happiness = gridHappiness + satisfaction
	console.log('happiness', gridHappiness, satisfaction)
})

// Handle tile click
const handleTileClick = (row: number, col: number) => {
	// If in skill targeting mode, select the target
	if (skillTargetingMode.value && currentSkill.value) {
		// Apply the skill effect with the selected target
		const skill = currentSkill.value
		// skill effect here always be tile effect, no need to check effect type
		// if (skill.effectType === 'target_tile') {
		skill.tileEffect && skill.tileEffect(gameGrid, row, col)
		// } else if (skill.effectType === 'row') {
		// 	skill.effect(gameGrid, gameState.cityState.grid, gameState.population, row)
		// } else if (skill.effectType === 'column') {
		// 	skill.effect(gameGrid, gameState.cityState.grid, gameState.population, undefined, col)
		// }

		gameState.money -= skill?.cost?.[0] ?? 0
		gameState.energy -= skill?.cost?.[1] ?? 0

		// If this is a one-time skill, mark it as used
		if (skill.type === 'one_time') {
			usedOneTimeSkills.value.push(skill.id)
		}

		// Exit targeting mode and reset highlight/mask arrays
		skillTargetingMode.value = false
		currentSkill.value = null
		showSkills.value = false
		highlightedTiles.value = []
		maskedTiles.value = []

		// Show feedback message
		showMessage(`使用了技能：${skill.name}`)

		return
	}

	// If clicking on an empty tile
	if (!gameGrid.value[row][col].type) {
		// If a tile is selected and the empty position is adjacent, move the tile there
		if (selectedTile.value) {
			// Check if the empty position is adjacent to the selected tile
			const isAdjacent =
				(Math.abs(selectedTile.value.row - row) === 1 &&
					selectedTile.value.col === col) ||
				(Math.abs(selectedTile.value.col - col) === 1 &&
					selectedTile.value.row === row)

			if (isAdjacent) {
				// Move the selected tile to the empty position
				movedTile.value = { row, col }
				swapTiles(
					selectedTile.value.row,
					selectedTile.value.col,
					row,
					col
				)
				findAndRemoveMatches() // => movedTile.value = null
				// TODO: 结算
				selectedTile.value = null
				return
			} else {
				// ?? maybe do nothing, return
				// deselect the tile
				selectedTile.value = null
				console.log("Deselected tile")
			}
		}
		// If no tile is selected or not adjacent, do nothing
		return
	}

	// If clicking on a tile (non-empty)
	// If no tile is currently selected, select this tile
	if (!selectedTile.value) {
		selectedTile.value = { row, col }
		console.log(`Selected tile at row: ${row}, col: ${col}`)
		return
	}

	// If clicking the same tile, deselect it
	if (selectedTile.value.row === row && selectedTile.value.col === col) {
		selectedTile.value = null
		console.log("Deselected tile")
		return
	}

	// Check if tiles are adjacent (horizontally or vertically)
	const isAdjacent =
		(Math.abs(selectedTile.value.row - row) === 1 &&
			selectedTile.value.col === col) ||
		(Math.abs(selectedTile.value.col - col) === 1 &&
			selectedTile.value.row === row)

	if (isAdjacent) {
		// Swap with existing tile
		movedTile.value = { row, col }
		swapTiles(selectedTile.value.row, selectedTile.value.col, row, col)
		findAndRemoveMatches() // => movedTile.value = null
		selectedTile.value = null
	} else {
		// Select the new tile instead
		selectedTile.value = { row, col }
		console.log(`Selected new tile at row: ${row}, col: ${col}`)
	}
}

// Swap two tiles
const swapTiles = (
	fromRow: number,
	fromCol: number,
	toRow: number,
	toCol: number
) => {
	// swap tile.block & tile.type
	const fromTile = gameGrid.value[fromRow][fromCol]
	const targetTile = gameGrid.value[toRow][toCol]
	gameGrid.value[toRow][toCol] = { ...targetTile, block: fromTile.block, type: fromTile.type }
	gameGrid.value[fromRow][fromCol] = { ...fromTile, block: targetTile.block, type: targetTile.type }
	console.log(
		`Swapped tiles at (${fromRow},${fromCol}) and (${toRow},${toCol})`
	)

	// * decrease energy
	gameState.energy -= gameState.cityState.energyCost

	// TODO: generate new random tile within random block
	// 1. 生成数量不超过剩余空格数量
	// 2. 剩余的格数越少，生成的数量越少
	// 3. 生成的 block 均匀匹配在场的 block
	const n = Math.floor(Math.random() * 2 + 1)
	generateInitialBlockTiles(n)
	// console.table(gameGrid.value.map(r => r.map(t => t.type)))
}

// Generate a new tile at a random empty position (for testing purposes)
const generateNewTile1 = () => {
	// Get all empty positions
	const emptyPositions = getEmptyPositions(gameGrid, gameState.cityState.grid)

	// If there are empty positions, randomly select one
	if (emptyPositions.length > 0) {
		const randomIndex = Math.floor(Math.random() * emptyPositions.length)
		const { row, col } = emptyPositions[randomIndex]
		const targetTile = gameGrid.value[row][col]

		// randomly select a required tile type (level 1)
		const randomBlockType = blockTypeGenerator.value.next().value

		// generate the tile within random block
		const randomBlock = getBlockByTypeAndLevel(randomBlockType, 1)
		console.log('generate tile at', row, col, randomBlock.type)
		const tile = generateBlockInTile(targetTile, randomBlock)
		gameGrid.value[row][col] = tile

		// Check for matches after generating new tile
		findAndRemoveMatches()

	}
}

// Shuffle tiles (for testing purposes)
const shuffleTiles = () => {
	// Get all non-empty tiles
	const tiles: Tile[] = []
	const positions: Position[] = []

	for (let row = 0; row < gameState.cityState.grid; row++) {
		for (let col = 0; col < gameState.cityState.grid; col++) {
			if (gameGrid.value[row][col].type !== 0) {
				tiles.push({ ...gameGrid.value[row][col] })
				positions.push({ row, col })
			}
		}
	}

	// Shuffle tiles array
	for (let i = tiles.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
			;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
	}

	// Place shuffled tiles back on the grid
	positions.forEach((pos, index) => {
		gameGrid.value[pos.row][pos.col] = tiles[index]
	})

	// Check for matches after shuffling
	findAndRemoveMatches()
}

// Selected target for skills that require it
const skillTargetingMode = ref(false)
const currentSkill = ref<Skill | null>(null)

// Skill targeting highlight and mask
const highlightedTiles = ref<Position[]>([])
const maskedTiles = ref<Position[]>([])

// Function to handle skill selection from the modal
const handleSkillSelected = (skill: Skill) => {
	// Show feedback message
	showMessage(`获得了技能：${skill.name}`)
}

// Use a skill
const useSkill = (skill: Skill) => {
	// Check if the skill requires target selection
	if (skill.effectType.includes('tile') && skill.effectType !== 'all_tiles') {
		// Enter targeting mode
		skillTargetingMode.value = true
		currentSkill.value = skill

		// Calculate highlighted and masked tiles based on skill effect type
		calculateHighlightedAndMaskedTiles(skill)

		showMessage(`请选择目标位置使用技能：${skill.name}`)
		return
		// rest logic is in the handleTileClick
	}

	if (skill.effectType === 'state') {
		// Apply the state effect
		skill.effect && skill.effect(gameState)
	} else {
		// Apply the tile effect on all tiles
		skill.tileEffect && skill.tileEffect(gameGrid)
	}

	// 结算消耗
	gameState.money -= skill?.cost?.[0] ?? 0
	gameState.energy -= skill?.cost?.[1] ?? 0

	// If this is a one-time skill, remove it from player's skill list
	if (skill.type === 'one_time') {
		mySkills.value = mySkills.value.filter(s => s !== skill)
	}

	// Hide the skills panel
	showSkills.value = false

	// Show feedback message
	showMessage(`使用了技能：${skill.name}`)

	// Check for matches after applying the skill
	// nextTick(() => {
	findAndRemoveMatches()
	// })
}

// Check if a tile is selected
const isSelected = (row: number, col: number) => {
	return (
		selectedTile.value &&
		selectedTile.value.row === row &&
		selectedTile.value.col === col
	)
}

// Calculate which tiles should be highlighted or masked based on skill type
const calculateHighlightedAndMaskedTiles = (skill: Skill) => {
	// Reset arrays
	highlightedTiles.value = []
	maskedTiles.value = []

	// For target_tile skills, use the isValidTarget function if provided
	if (skill.effectType === 'target_tile' && skill.isValidTarget) {
		for (let row = 0; row < gameState.cityState.grid; row++) {
			for (let col = 0; col < gameState.cityState.grid; col++) {
				const tile = gameGrid.value[row][col]
				if (skill.isValidTarget(tile, row, col, gameGrid)) {
					highlightedTiles.value.push({ row, col })
				} else {
					maskedTiles.value.push({ row, col })
				}
			}
		}
	} else if (skill.effectType === 'target_tile') {
		// Fallback: highlight all non-empty tiles if no isValidTarget function is provided
		for (let row = 0; row < gameState.cityState.grid; row++) {
			for (let col = 0; col < gameState.cityState.grid; col++) {
				if (gameGrid.value[row][col].type !== 0) {
					highlightedTiles.value.push({ row, col })
				} else {
					maskedTiles.value.push({ row, col })
				}
			}
		}
	}
	// For row/column skills, we might want to highlight entire rows/columns
	// This would need more complex logic based on specific skill requirements
}

// Check if a tile is the moved tile
const isMovedTile = (row: number, col: number) => {
	return (
		movedTile.value &&
		movedTile.value.row === row &&
		movedTile.value.col === col
	)
}

// Check if a position is empty
const isEmpty = (row: number, col: number) => {
	return gameGrid.value[row][col].type === 0
}

// Check if a tile is adjacent to the selected tile
const isAdjacentToSelected = (row: number, col: number) => {
	if (!selectedTile.value) return false

	const { row: selectedRow, col: selectedCol } = selectedTile.value
	return (
		(Math.abs(selectedRow - row) === 1 && selectedCol === col) ||
		(Math.abs(selectedCol - col) === 1 && selectedRow === row)
	)
}

// Check if a tile should be highlighted during skill targeting
const isHighlightedTile = (row: number, col: number) => {
	return highlightedTiles.value.some(
		tile => tile.row === row && tile.col === col
	)
}

// Check if a tile should be masked during skill targeting
const isMaskedTile = (row: number, col: number) => {
	return maskedTiles.value.some(
		tile => tile.row === row && tile.col === col
	)
}

// Get required tiles counts
const requiredTilesCounts = () => {
	return countRequiredTiles(
		gameGrid,
		gameState.cityState.grid,
		gameState.cityState.requiredBlocks
	)
}

// Initialize the grid
initializeGrid()
</script>

<template>
	<div class="w-full flex flex-col items-center min-h-screen bg-gray-100 p-4">
		<!-- <h1 class="text-lg font-bold mb-5 text-gray-800">Merge City</h1> -->

		<NextLevel></NextLevel>

		<Message></Message>

		<!-- Game info section -->
		<div class="w-full max-w-md flex justify-between items-center mb-4">
			<div class="bg-white rounded-lg shadow-md p-3" v-for="(resource, index) in gameState.cityState.requiredBlocks"
				:key="resource + index">
				<p class="text-sm text-gray-600">{{ resource }}</p>
				<p class="text-xl font-bold text-gray-800">{{ resource === 'happiness' ? formatPercent(gameState[resource])
					: gameState[resource] }}</p>
			</div>
		</div>

		<!-- Game grid -->
		<div class="grid gap-1 bg-gray-300 p-2 rounded-lg shadow-lg relative" :style="{
			gridTemplateColumns: `repeat(${gameState.cityState.grid}, minmax(0, 1fr))`,
		}">
			<template v-for="(row, rowIndex) in gameGrid" :key="rowIndex">
				<div v-for="(tile, colIndex) in row" :key="tile.id" :class="[
					'w-12 h-12 rounded-md flex items-center justify-center cursor-pointer transition-all duration-300',
					tile?.block?.color ?? tile.color,
					'shadow-sm',
					isSelected(rowIndex, colIndex)
						? 'ring-4 ring-white ring-opacity-80 scale-90'
						: '',
					isMovedTile(rowIndex, colIndex)
						? 'ring-4 ring-yellow-400 ring-opacity-80 animate-pulse'
						: '',
					isEmpty(rowIndex, colIndex) ? 'bg-gray-200' : '',
					isAdjacentToSelected(rowIndex, colIndex)
						? 'opacity-90 ring-2 ring-white'
						: 'hover:opacity-90',
					skillTargetingMode
						? 'cursor-crosshair'
						: '',
					// Highlight valid target tiles during skill targeting mode
					skillTargetingMode && isHighlightedTile(rowIndex, colIndex)
						? 'ring-2 ring-green-500 ring-opacity-80 ring-inset'
						: '',
					// Mask invalid target tiles during skill targeting mode
					skillTargetingMode && isMaskedTile(rowIndex, colIndex)
						? 'opacity-50 grayscale cursor-not-allowed pointer-events-none'
						: '',
				]" @click="() => handleTileClick(rowIndex, colIndex)">
					<!-- You can add icons or images here for different tile types -->
					<span class="text-white font-bold text-xs"></span>
				</div>
			</template>

			<!-- Game Over Overlay -->
			<div v-if="gameState.gameOver"
				class="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center rounded-lg">
				<div class="text-white text-center p-4">
					<h2 class="text-3xl font-bold mb-2">Game Over</h2>
					<p class="text-xl mb-4">
						Final Population: {{ gameState.population }}
					</p>
					<p class="text-xl mb-4">Final Tax: {{ gameState.money }}</p>
					<p class="text-xl mb-4">Final Energy: {{ gameState.energy }}</p>
					<p class="text-xl mb-4">
						Final City State: {{ gameState.cityState.name }}
					</p>
					<button
						class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
						@click="resetGame">
						Play Again
					</button>
				</div>
			</div>
		</div>

		<!-- Game controls -->
		<div class="mt-6 flex gap-3 flex-wrap">
			<!-- <button class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
				@click="generateNewTile1">
				Generate New Tile
			</button> -->
			<!-- <button class="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
				@click="shuffleTiles">
				Shuffle
			</button> -->
			<!-- <button class="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
				@click="resetGame">
				Reset
			</button> -->

			<SkillSelectButton v-model="showSkillSelection"></SkillSelectButton>
		</div>

		<!-- Skill Selection Modal -->
		<SkillSelection v-model="showSkillSelection" :selectedSkills="mySkills" @skillSelected="handleSkillSelected" />

		<!-- Skill List Component -->
		<SkillList :skills="mySkills" @use-skill="useSkill" />
	</div>
</template>

<style scoped>
/* Add any additional styles here if needed */
</style>

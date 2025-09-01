import { computed, reactive, watchEffect } from "vue"
import { getCurrentCityState } from "../gameSettings/cityStates"
import type { Tile } from "../gameSettings/tile"

// Game state
interface GameState {
	level: number
	population: number
	money: number
	energy: number
	happiness: number // 幸福度
	satisfaction: number // 满意度（通过三消积累）
	gameOver: boolean
	cityState: ReturnType<typeof getCurrentCityState>
}
const initialState: GameState = {
	level: 1,
	population: 0, // Add population property
	money: 0, // Add tax property
	energy: 30,
	happiness: 0, // 幸福度
	satisfaction: 0, // 满意度（通过三消积累）
	gameOver: false, // Add game over property
	cityState: getCurrentCityState(0), // Add city state property
}
export const gameState = reactive(initialState)

export const resetGameState = () => {
	// gameState.level = 1
	// gameState.energy = 30
	// gameState.population = 0
	// gameState.money = 0
	// gameState.gameOver = false
	// gameState.cityState = getCurrentCityState(0)
	// gameState.satisfaction = 0 // 满意度（通过三消积累）
	Object.assign(gameState, initialState)
}

watchEffect(() => {
	gameState.cityState = getCurrentCityState(gameState.population)
})

export const caculateStates = (tiles: Tile[], {}) => {}

// 棋盘宜居度
export const caculateGridHappiness = (tiles: Tile[]): number => {
	let happiness = 0
	for (const tile of tiles) {
		const block = tile.block
		if (!block) continue
		if (block.type === "happiness") {
			happiness += block.value ?? 0
		} else {
			happiness += block.happiness ?? 0
		}
	}
	return (happiness / tiles.length) * 0.5
}

import { ref, type Ref } from "vue"
import { type Position } from "./gameLogic"
import { tileWithinBlockTypes, type Tile } from "../gameSettings/tile"
import { getBlockByTypeAndLevel, type Block } from "./block"

// Define refs before functions that use them
export const gameGrid = ref<Tile[][]>([])
export const selectedTile = ref<{ row: number; col: number } | null>(null)
export const movedTile = ref<{ row: number; col: number } | null>(null)
export const showSkills = ref(false)

let tileId = 0

// Generate a new tile at a random empty position
export const generateNewTile = (
	gameGrid: Ref<Tile[][]>,
	position: Position,
	newTile: Tile,
	tileId: number // ?? is necessary?
) => {
	if (position) {
		const { row, col } = position
		gameGrid.value[row][col] = {
			id: tileId++,
			...newTile,
			type: 0,
		}
	}
	// Check for matches after generating new tile
}

export const generateBlockInTile = (tile: Tile, block: Block): Tile => {
	const { type, level } = block
	return {
		...tile,
		block,
		type: parseInt(`${tileWithinBlockTypes[type]}${level ?? ""}`), // Mark tile as within block
	}
}

export const generateInitialBlockTiles = (numTiles: number) => {}

// Generate random block tiles
export const generateRandomBlockTiles = (
	gridSize: number,
	blockTypeGenerator: Ref<Generator<string, void, unknown>>,
	numTiles: number
) => {
	let tilesGenerated = 0

	// Get the current grid size from the city state
	const currentGridSize = gridSize
	// Select only population and energy tile types for initial generation
	// const { requiredBlocks } = gameState.cityState
	// const blockTypeGenerator = randomGenerator<BlockType>(requiredBlocks)

	while (tilesGenerated < numTiles) {
		// Pick a random position
		const row = Math.floor(Math.random() * currentGridSize)
		const col = Math.floor(Math.random() * currentGridSize)

		const targetTile = gameGrid.value[row][col]
		// If position is empty, generate a tile there
		if (!targetTile.type) {
			const randomBlockType = blockTypeGenerator.value.next().value
			const randomBlock = getBlockByTypeAndLevel(randomBlockType, 1)
			console.log("generate tile at", row, col, randomBlock.type)
			const tile = generateBlockInTile(targetTile, randomBlock)
			gameGrid.value[row][col] = tile
			tilesGenerated++
		}
	}

	// Check for matches after initial tile generation
	// TODO: findAndRemoveMatches()
}

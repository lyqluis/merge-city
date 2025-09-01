// src/utils/gameLogic.ts
import type { Ref } from "vue"
import type { Tile } from "../gameSettings/tile"
import { tileTypes } from "../gameSettings/tile"

export interface Position {
	row: number
	col: number
}

// Count the number of tiles of each type on the board
export const countTileTypes = (
	gameGrid: Ref<Tile[][]>,
	gridSize: number
): number[] => {
	const counts = new Array(tileTypes.length).fill(0)

	for (let row = 0; row < gridSize; row++) {
		for (let col = 0; col < gridSize; col++) {
			const tileType = gameGrid.value[row][col].type
			if (tileType !== 0) {
				// Skip empty positions
				counts[tileType]++
			}
		}
	}

	return counts
}

// Find a tile type that would create a match if one more tile of that type is added
export const findTypeForPotentialMatch = (
	gameGrid: Ref<Tile[][]>,
	gridSize: number
): number | null => {
	// First check if there are any existing pairs that could form a match with one more tile
	for (let row = 0; row < gridSize; row++) {
		for (let col = 0; col < gridSize; col++) {
			const tileType = gameGrid.value[row][col].type
			if (tileType === 0) continue // Skip empty positions

			// Check horizontal pairs
			if (
				col < gridSize - 1 &&
				gameGrid.value[row][col + 1].type === tileType
			) {
				return tileType // Found a horizontal pair
			}

			// Check vertical pairs
			if (
				row < gridSize - 1 &&
				gameGrid.value[row + 1][col].type === tileType
			) {
				return tileType // Found a vertical pair
			}
		}
	}

	// If no pairs found, return null
	return null
}

// Check if there are any possible matches on the board
export const hasPossibleMatches = (
	gameGrid: Ref<Tile[][]>,
	gridSize: number
): boolean => {
	// Check each position in the grid
	for (let row = 0; row < gridSize; row++) {
		for (let col = 0; col < gridSize; col++) {
			const tileType = gameGrid.value[row][col].type
			if (tileType === 0) continue // Skip empty positions

			// Check if this tile can form a match with adjacent tiles
			// Check horizontal possibilities
			if (col < gridSize - 2) {
				// Check right side for potential matches
				if (
					gameGrid.value[row][col + 1].type === tileType &&
					gameGrid.value[row][col + 2].type === tileType
				) {
					return true // Found a horizontal match
				}
				// Check for L-shape or T-shape patterns
				if (
					row > 0 &&
					gameGrid.value[row - 1][col + 1].type === tileType &&
					gameGrid.value[row][col + 1].type === tileType
				) {
					return true // Potential match with tile above
				}
				if (
					row < gridSize - 1 &&
					gameGrid.value[row + 1][col + 1].type === tileType &&
					gameGrid.value[row][col + 1].type === tileType
				) {
					return true // Potential match with tile below
				}
			}

			// Check vertical possibilities
			if (row < gridSize - 2) {
				// Check bottom side for potential matches
				if (
					gameGrid.value[row + 1][col].type === tileType &&
					gameGrid.value[row + 2][col].type === tileType
				) {
					return true // Found a vertical match
				}
				// Check for L-shape or T-shape patterns
				if (
					col > 0 &&
					gameGrid.value[row + 1][col - 1].type === tileType &&
					gameGrid.value[row + 1][col].type === tileType
				) {
					return true // Potential match with tile to the left
				}
				if (
					col < gridSize - 1 &&
					gameGrid.value[row + 1][col + 1].type === tileType &&
					gameGrid.value[row + 1][col].type === tileType
				) {
					return true // Potential match with tile to the right
				}
			}
		}
	}

	// If we get here, check for possible moves that could create matches
	for (let row = 0; row < gridSize; row++) {
		for (let col = 0; col < gridSize; col++) {
			if (gameGrid.value[row][col].type === 0) continue // Skip empty positions

			// Check if swapping this tile with adjacent empty positions could create a match
			// Check up
			if (row > 0 && gameGrid.value[row - 1][col].type === 0) {
				// Simulate the swap and check for matches
				if (wouldCreateMatch(gameGrid, row, col, row - 1, col, gridSize))
					return true
			}
			// Check down
			if (row < gridSize - 1 && gameGrid.value[row + 1][col].type === 0) {
				// Simulate the swap and check for matches
				if (wouldCreateMatch(gameGrid, row, col, row + 1, col, gridSize))
					return true
			}
			// Check left
			if (col > 0 && gameGrid.value[row][col - 1].type === 0) {
				// Simulate the swap and check for matches
				if (wouldCreateMatch(gameGrid, row, col, row, col - 1, gridSize))
					return true
			}
			// Check right
			if (col < gridSize - 1 && gameGrid.value[row][col + 1].type === 0) {
				// Simulate the swap and check for matches
				if (wouldCreateMatch(gameGrid, row, col, row, col + 1, gridSize))
					return true
			}
		}
	}

	return false // No possible matches found
}

// Helper function to check if swapping two positions would create a match
const wouldCreateMatch = (
	gameGrid: Ref<Tile[][]>,
	row1: number,
	col1: number,
	row2: number,
	col2: number,
	gridSize: number
): boolean => {
	// Temporarily swap the tiles
	const temp = gameGrid.value[row1][col1]
	gameGrid.value[row1][col1] = gameGrid.value[row2][col2]
	gameGrid.value[row2][col2] = temp

	// Check for matches at both positions
	const horizontalMatches1 = findHorizontalMatches(
		gameGrid,
		row1,
		col1,
		gameGrid.value[row1][col1].type,
		gridSize
	)
	const verticalMatches1 = findVerticalMatches(
		gameGrid,
		row1,
		col1,
		gameGrid.value[row1][col1].type
	)
	const horizontalMatches2 = findHorizontalMatches(
		gameGrid,
		row2,
		col2,
		gameGrid.value[row2][col2].type,
		gridSize
	)
	const verticalMatches2 = findVerticalMatches(
		gameGrid,
		row2,
		col2,
		gameGrid.value[row2][col2].type
	)

	// Restore the original positions
	const temp2 = gameGrid.value[row1][col1]
	gameGrid.value[row1][col1] = gameGrid.value[row2][col2]
	gameGrid.value[row2][col2] = temp2

	// Check if any matches were found
	return (
		horizontalMatches1.length >= 3 ||
		verticalMatches1.length >= 3 ||
		horizontalMatches2.length >= 3 ||
		verticalMatches2.length >= 3
	)
}

/**
 * 查找所有连接的匹配，使用BFS算法
 */
export const findConnectedMatches = (
	gameGrid: Ref<Tile[][]>,
	gridSize: number
): Position[] => {
	const allMatches: Position[] = []
	const visited = Array(gridSize)
		.fill(null)
		.map(() => Array(gridSize).fill(false))

	// 遍历网格中的每个单元格
	for (let row = 0; row < gridSize; row++) {
		for (let col = 0; col < gridSize; col++) {
			const tileType = gameGrid.value[row][col].type
			if (tileType === 0) continue // 跳过空格
			if (visited[row][col]) continue // 跳过已访问的格子

			// 使用BFS查找连通区域
			const region = findConnectedRegion(
				gameGrid,
				row,
				col,
				tileType,
				gridSize,
				visited
			)

			// 如果连通区域大小≥3，则加入匹配结果
			if (region.length >= 3) {
				allMatches.push(...region)
				// 标记为已访问
				region.forEach((pos) => {
					visited[pos.row][pos.col] = true
				})
			}
		}
	}

	return allMatches
}

/**
 * 使用BFS查找连通区域
 */
const findConnectedRegion = (
	gameGrid: Ref<Tile[][]>,
	startRow: number,
	startCol: number,
	tileType: number,
	gridSize: number,
	visited: boolean[][]
): Position[] => {
	const queue: Position[] = [{ row: startRow, col: startCol }]
	const region: Position[] = []
	const visitedLocal: boolean[][] = Array(gridSize)
		.fill(null)
		.map(() => Array(gridSize).fill(false))

	visitedLocal[startRow][startCol] = true

	// 定义四个方向：上、下、左、右
	const directions: Position[] = [
		{ row: -1, col: 0 }, // 上
		{ row: 1, col: 0 }, // 下
		{ row: 0, col: -1 }, // 左
		{ row: 0, col: 1 }, // 右
	]

	while (queue.length > 0) {
		const { row, col } = queue.shift() as Position
		region.push({ row, col })

		// 检查四个方向
		for (const dir of directions) {
			const newRow = row + dir.row
			const newCol = col + dir.col

			// 检查边界和是否已访问，以及是否与目标值相同
			if (
				newRow >= 0 &&
				newRow < gridSize &&
				newCol >= 0 &&
				newCol < gridSize &&
				!visitedLocal[newRow][newCol] &&
				gameGrid.value[newRow][newCol].type === tileType
			) {
				visitedLocal[newRow][newCol] = true
				queue.push({ row: newRow, col: newCol })
			}
		}
	}

	return region
}

// Get all empty positions in the grid
export const getEmptyPositions = (
	gameGrid: Ref<Tile[][]>,
	gridSize: number
): Position[] => {
	const emptyPositions: Position[] = []

	for (let row = 0; row < gridSize; row++) {
		for (let col = 0; col < gridSize; col++) {
			if (gameGrid.value[row][col].type === 0) {
				emptyPositions.push({ row, col })
			}
		}
	}

	return emptyPositions
}

// Generate new tiles with intelligent logic
export const generateNewTiles = (
	gameGrid: Ref<Tile[][]>,
	positions: Position[],
	tileId: number,
	findAndRemoveMatches: () => void,
	gridSize: number
): number => {
	// Get all empty positions in the grid
	const emptyPositions = getEmptyPositions(gameGrid, gridSize)

	// If no empty positions, return
	if (emptyPositions.length === 0) {
		return tileId
	}

	// Check if there are possible matches on the board
	let hasMatches = hasPossibleMatches(gameGrid, gridSize)

	// If there are no possible matches, generate 1-2 tiles to create potential matches
	let numNewTiles = 0
	if (!hasMatches) {
		// Generate 1-2 tiles to create potential matches
		numNewTiles = Math.min(
			emptyPositions.length,
			Math.floor(Math.random() * 2) + 1
		)
	} else {
		// Calculate probability of generating new tiles based on empty positions
		if (emptyPositions.length <= 3) {
			// When there are very few empty positions, rarely generate new tiles
			if (Math.random() < 0.5) {
				// 50% chance to generate 0 tiles
				numNewTiles = 0
			} else {
				// 50% chance to generate 1-2 tiles
				numNewTiles = Math.min(
					emptyPositions.length,
					Math.floor(Math.random() * 2) + 1
				)
			}
		} else if (emptyPositions.length <= 6) {
			// When there are few empty positions, sometimes generate new tiles
			const probability = 0.3 + emptyPositions.length / 10 // 30-60% chance
			if (Math.random() < probability) {
				numNewTiles = Math.min(
					emptyPositions.length,
					Math.floor(Math.random() * 3)
				) // 0-2 tiles
			} else {
				numNewTiles = 0
			}
		} else {
			// When there are many empty positions, often generate new tiles
			numNewTiles = Math.min(
				emptyPositions.length,
				Math.floor(Math.random() * 3)
			) // 0-2 tiles
		}
	}

	console.log(
		`Empty positions: ${emptyPositions.length}, Generating ${numNewTiles} new tiles`
	)

	// Generate new tiles in random empty positions
	const shuffledEmptyPositions = [...emptyPositions].sort(
		() => Math.random() - 0.5
	)

	// If we need to ensure a possible match, generate 1-2 tiles that could create a match
	if (!hasMatches && numNewTiles >= 1) {
		// Find a tile type that would create a match if added
		let tileType = findTypeForPotentialMatch(gameGrid, gridSize)

		// If no pairs found, select a random type from existing tiles
		if (tileType === null) {
			const tileCounts = countTileTypes(gameGrid, gridSize)
			const existingTypes = tileCounts
				.map((count, index) => (count > 0 ? index : -1))
				.filter((index) => index !== -1)
			if (existingTypes.length > 0) {
				tileType =
					existingTypes[Math.floor(Math.random() * existingTypes.length)]
			} else {
				// Fallback to random type (only red or yellow)
				tileType = Math.floor(Math.random() * 2) // 0 or 1
			}
		}

		// Ensure tileType is valid
		if (tileType === null || tileType < 0 || tileType >= tileTypes.length) {
			tileType = Math.floor(Math.random() * 2) // Fallback to red or yellow
		}

		// Generate 1-2 tiles of the selected type in specific positions to create potential matches
		for (
			let i = 0;
			i < Math.min(numNewTiles, shuffledEmptyPositions.length);
			i++
		) {
			const pos = shuffledEmptyPositions[i]
			// Find the tile type in our new system
			let selectedTileType = tileTypes.find(
				(t) => t.kind === "population" && t.level === 1
			)
			if (tileType === 1) {
				selectedTileType = tileTypes.find(
					(t) => t.kind === "energy" && t.level === 1
				)
			}

			if (selectedTileType) {
				gameGrid.value[pos.row][pos.col] = {
					color: selectedTileType.color,
					type: tileTypes.indexOf(selectedTileType),
					id: tileId++,
					kind: selectedTileType.kind,
					level: selectedTileType.level,
					name: selectedTileType.name,
				}
				console.log(`Generated new tile at row: ${pos.row}, col: ${pos.col}`)
			}
		}

		// If we only generated one tile, try to generate a second tile adjacent to it to create a pair
		if (numNewTiles >= 1 && shuffledEmptyPositions.length >= 1) {
			const firstPos = shuffledEmptyPositions[0]
			// Find an adjacent empty position
			const adjacentPositions = [
				{ row: firstPos.row - 1, col: firstPos.col },
				{ row: firstPos.row + 1, col: firstPos.col },
				{ row: firstPos.row, col: firstPos.col - 1 },
				{ row: firstPos.row, col: firstPos.col + 1 },
			].filter(
				(adjPos) =>
					adjPos.row >= 0 &&
					adjPos.row < gridSize &&
					adjPos.col >= 0 &&
					adjPos.col < gridSize &&
					gameGrid.value[adjPos.row][adjPos.col].type === 0
			)

			// If we have adjacent empty positions and only generated one tile, generate a second tile
			if (adjacentPositions.length > 0 && numNewTiles === 1) {
				const adjPos =
					adjacentPositions[
						Math.floor(Math.random() * adjacentPositions.length)
					]
				// Find the tile type in our new system
				let selectedTileType = tileTypes.find(
					(t) => t.kind === "population" && t.level === 1
				)
				if (tileType === 1) {
					selectedTileType = tileTypes.find(
						(t) => t.kind === "energy" && t.level === 1
					)
				}

				if (selectedTileType) {
					gameGrid.value[adjPos.row][adjPos.col] = {
						color: selectedTileType.color,
						type: tileTypes.indexOf(selectedTileType),
						id: tileId++,
						kind: selectedTileType.kind,
						level: selectedTileType.level,
						name: selectedTileType.name,
					}
					console.log(
						`Generated adjacent tile at row: ${adjPos.row}, col: ${adjPos.col}`
					)
				}
			}
		}
	} else {
		// Normal tile generation (only population or energy tiles)
		for (let i = 0; i < numNewTiles && i < shuffledEmptyPositions.length; i++) {
			const pos = shuffledEmptyPositions[i]
			// Randomly select between population and energy tiles (level 1)
			const isPopulation = Math.random() < 0.5
			const tileType = isPopulation
				? tileTypes.find((t) => t.kind === "population" && t.level === 1)
				: tileTypes.find((t) => t.kind === "energy" && t.level === 1)

			if (tileType) {
				gameGrid.value[pos.row][pos.col] = {
					color: tileType.color,
					type: tileTypes.indexOf(tileType),
					id: tileId++,
					kind: tileType.kind,
					level: tileType.level,
					name: tileType.name,
				}
				console.log(`Generated new tile at row: ${pos.row}, col: ${pos.col}`)
			}
		}
	}

	// Check for matches after generating new tiles
	if (numNewTiles > 0) {
		setTimeout(() => {
			findAndRemoveMatches()
		}, 100)
	}

	return tileId
}

// Count the number of each required tile type on the board
export const countRequiredTiles = (
	gameGrid: Ref<Tile[][]>,
	gridSize: number,
	requiredTiles: string[]
): Record<string, number> => {
	const counts: Record<string, number> = {}

	// Initialize counts for all required tiles
	requiredTiles.forEach((tileKind) => {
		counts[tileKind] = 0
	})

	// Count tiles on the board
	for (let row = 0; row < gridSize; row++) {
		for (let col = 0; col < gridSize; col++) {
			const tile = gameGrid.value[row][col]
			if (tile.kind && requiredTiles.includes(tile.kind)) {
				counts[tile.kind]++
			}
		}
	}

	return counts
}

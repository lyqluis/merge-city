// src/gameSettings/tile.ts
// Tile configuration file
export interface Tile {
	color: string
	type?: number
	id?: number
	name?: string
	kind: "population" | "energy" | "happiness" | "money" // Tile kind
	level?: number // Optional level property (default 1)
	happiness?: number // 宜居度
	value?: number // Value contributed by the tile (e.g., population count)
}

export type TileKind = "population" | "energy" | "happiness" | "money"

// Tile type definition for configuration
export interface TileTypeConfig {
	color: string
	name: string
	kind?: string
	level?: number
}

// Tile levels
export const TileLevels = {
	LEVEL_1: 1,
	LEVEL_2: 2,
	LEVEL_3: 3,
} as const

// Tile types configuration
export const tileTypes: Tile[] = []

const tilesMap: Record<string, Record<number, Tile>> = {
	// [level]: Tile
	population: {
		// 人口
		1: {
			color: "bg-red-500",
			name: "house", // 小屋
			kind: "population",
			level: 1,
			value: 3, // 人口值
		},
		2: {
			color: "bg-red-700",
			name: "flat building", // 公寓楼
			kind: "population",
			level: 2,
			value: 20, // 人口值
		},
		3: {
			color: "bg-red-900",
			name: "tall building", // 高层建筑
			kind: "population",
			level: 3,
			value: 80, // 人口值
		},
		4: {
			color: "bg-red-900",
			name: "tall building", // 摩天大楼
			kind: "population",
			level: 4,
			value: 300, // 人口值
		},
		5: {
			color: "bg-red-900",
			name: "tall building", // 地标摩天大楼
			kind: "population",
			level: 5,
			value: 1000, // 人口值
		},
	},
	money: {
		// 商业
		// 杂货店 -> 便利店 -> 超市 -> CBD 商业大厦 -> 国际金融中心
		1: {
			color: "bg-yellow-500",
			name: "杂货店",
			kind: "money",
			level: 1,
			value: 3, // 金钱值
			happiness: 1, // 宜居度
		},
		2: {
			color: "bg-yellow-700",
			name: "便利店",
			kind: "money",
			level: 2,
			value: 15, // 金钱值
			happiness: 2, // 宜居度
		},
		// ...
	},
	happiness: {
		// 绿化
		1: {
			color: "bg-green-500",
			name: "草坪",
			kind: "happiness",
			level: 1,
			value: 3, // 宜居度
		},
	},
	energy: {
		// 能源
		1: {
			color: "bg-grey-500",
			name: "小型风力发电机",
			kind: "energy",
			level: 1,
			value: 3, // 能源值
			happiness: 1, // 宜居度
		},
		2: {
			color: "bg-grey-700",
			name: "大型风力发电机",
			kind: "energy",
			level: 2,
			value: 15, // 能源值
			happiness: 2, // 宜居度
		},
		// ...
	},
}

// Initialize tileTypes from tilesMap
Object.keys(tilesMap).forEach((kind) => {
	const kindTiles = tilesMap[kind as keyof typeof tilesMap]
	Object.keys(kindTiles).forEach((level) => {
		const tile = kindTiles[parseInt(level)]
		tileTypes.push({
			...tile,
		})
	})
})

// Get tile type by kind and level
export const getTileTypeByKindAndLevel = (
	kind: string,
	level: number
): Tile | undefined => {
	const kindTiles = tilesMap[kind as keyof typeof tilesMap]
	if (kindTiles && kindTiles[level]) {
		return {
			...kindTiles[level],
			type: tileTypes.findIndex((t) => t.kind === kind && t.level === level),
		}
	}
	return undefined
}

// Get all tile types for a specific kind
export const getTileTypesByKind = (kind: string): Tile[] => {
	const kindTiles = tilesMap[kind as keyof typeof tilesMap]
	if (!kindTiles) return []

	return Object.keys(kindTiles).map((level) => {
		const tile = kindTiles[parseInt(level)]
		return {
			...tile,
			type: tileTypes.findIndex(
				(t) => t.kind === kind && t.level === parseInt(level)
			),
		}
	})
}

// Get tile type by color
export const getTileTypeByColor = (color: string): Tile | undefined => {
	// First try to find in tileTypes
	const foundInTileTypes = tileTypes.find((tile) => tile.color === color)
	if (foundInTileTypes) {
		return foundInTileTypes
	}

	// If not found, search in tilesMap
	for (const kind in tilesMap) {
		const kindTiles = tilesMap[kind as keyof typeof tilesMap]
		for (const level in kindTiles) {
			const tile = kindTiles[parseInt(level)]
			if (tile.color === color) {
				return {
					...tile,
					type: tileTypes.findIndex(
						(t) => t.kind === kind && t.level === parseInt(level)
					),
				}
			}
		}
	}

	return undefined
}

// Check if a tile is a population tile
export const isPopulationTile = (tile: Tile): boolean => {
	return tile.kind === "population"
}

// Check if a tile is an energy tile
export const isEnergyTile = (tile: Tile): boolean => {
	return tile.kind === "energy"
}

// Get the next level tile for a given tile
export const getNextLevelTile = (tile: Tile): Tile | undefined => {
	if (!tile.kind || !tile.level) return undefined
	return getTileTypeByKindAndLevel(tile.kind, tile.level + 1)
}

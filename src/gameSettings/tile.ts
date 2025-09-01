// src/gameSettings/tile.ts
import type { Block } from "../utils/block"

// Tile configuration file
export type TileType = number // 0 | 1x | 2x | 3x | 4x // 0: empty, 1x: population + level, 2: energy + level, 3: money + level, 4: happiness + level

export interface Tile {
	color: string
	type: TileType
	block?: Block
	id?: number
	name?: string
}

export const tileWithinBlockTypes = {
	population: 1,
	energy: 2,
	money: 3,
	happiness: 4,
}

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

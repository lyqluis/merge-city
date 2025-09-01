// Block configuration file
export type BlockType = "population" | "energy" | "happiness" | "money"

export interface Block {
	color: string
	name: string
	id?: number
	type: BlockType
	value?: number // Value contributed by the block (e.g., population)
	level: number // level property (default 1)
	happiness?: number // 宜居度
}

// // Tile type definition for configuration
// export interface TileTypeConfig {
// 	color: string
// 	name: string
// 	kind?: string
// 	level?: number
// }

// Tile types configuration
type BlockConfig = Record<string, Record<number, Block>>
const blocksConfig: BlockConfig = {
	// [level]: Tile
	population: {
		// 人口
		1: {
			color: "bg-red-500",
			name: "house", // 小屋
			type: "population",
			level: 1,
			value: 3, // 人口值
		},
		2: {
			color: "bg-red-700",
			name: "flat building", // 公寓楼
			type: "population",
			level: 2,
			value: 20, // 人口值
		},
		3: {
			color: "bg-red-900",
			name: "tall building", // 高层建筑
			type: "population",
			level: 3,
			value: 80, // 人口值
		},
		4: {
			color: "bg-red-900",
			name: "tall building", // 摩天大楼
			type: "population",
			level: 4,
			value: 300, // 人口值
		},
		5: {
			color: "bg-red-900",
			name: "tall building", // 地标摩天大楼
			type: "population",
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
			type: "money",
			level: 1,
			value: 3, // 金钱值
			happiness: 1, // 宜居度
		},
		2: {
			color: "bg-yellow-700",
			name: "便利店",
			type: "money",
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
			type: "happiness",
			level: 1,
			value: 3, // 宜居度
		},
	},
	energy: {
		// 能源
		1: {
			color: "bg-gray-500",
			name: "小型风力发电机",
			type: "energy",
			level: 1,
			value: 3, // 能源值
			happiness: -5, // 宜居度
		},
		2: {
			color: "bg-gray-700",
			name: "大型风力发电机",
			type: "energy",
			level: 2,
			value: 15, // 能源值
			happiness: -3, // 宜居度
		},
		// ...
	},
}

// create a block map
const blocksToMap = (blockConfig: BlockConfig) => {
	const map = new Map<string, Map<number, Block>>()

	for (const category in blockConfig) {
		if (blockConfig.hasOwnProperty(category)) {
			const categoryMap = new Map<number, Block>()

			for (const level in blockConfig[category]) {
				if (blockConfig[category].hasOwnProperty(level)) {
					categoryMap.set(Number(level), blockConfig[category][level])
				}
			}

			map.set(category, categoryMap)
		}
	}

	return map
}

export const blocksMap: Map<string, Map<number, Block>> = blocksToMap(
	blocksConfig
)

// Get block by kind and level
export const getBlockByTypeAndLevel = (
	type: string,
	level: number
): Block | undefined => {
	return blocksMap.get(type)?.get(level)
}

// Check if a block is a specific kind block
export const isBlockKind = (block: Block, type: BlockType): boolean => {
	return block.type === type
}

// Get the next level block for a given block
export const getNextLevelBlock = (block: Block): Block | undefined => {
	return getBlockByTypeAndLevel(block.type, block.level + 1)
}

// src/gameSettings/cityStates.ts
// 城市状态配置文件

import type { BlockType } from "../utils/block"

export interface CityState {
	level: number
	minPopulation: number
	minHappiness: number // 0-1
	name: string
	description: string
	color?: string // 用于 UI 显示的颜色
	energyCost: number // 每步消耗的能源基数
	grid: number // 网格大小
	events?: string[] // 随机事件（固定 tile）
	requiredBlocks: BlockType[] // 低级别 tile 的名称列表
	initStates?: { BlockType: number }[] // 初始状态，包含类型和等级
}

// 城市状态配置数组，按人口数量升序排列
export const cityStates: CityState[] = [
	{
		level: 1,
		minPopulation: 0,
		minHappiness: 0,
		name: "村庄",
		description: "一个小村庄，刚刚开始发展",
		color: "bg-green-200",
		energyCost: 0,
		grid: 5,
		requiredBlocks: ["population", "money", "happiness"],
	},
	{
		level: 2,
		minPopulation: 50,
		minHappiness: 0,
		name: "小镇",
		description: "发展中的小镇，人口逐渐增长",
		color: "bg-green-300",
		energyCost: 1,
		grid: 5,
		requiredBlocks: ["population", "money", "energy", "happiness"],
	},
	{
		level: 3,
		minPopulation: 200,
		minHappiness: 0.6,
		name: "小城市",
		description: "初具规模的小城市",
		color: "bg-yellow-200",
		energyCost: 1,
		grid: 5,
		requiredBlocks: ["population", "money", "energy", "happiness"],
	},
	{
		level: 4,
		minPopulation: 500,
		minHappiness: 0.7,
		name: "中等城市",
		description: "繁荣的中等规模城市",
		color: "bg-yellow-300",
		energyCost: 2,
		grid: 6,
		requiredBlocks: ["population", "money", "energy", "happiness"],
	},
	{
		level: 5,
		minPopulation: 1000,
		minHappiness: 0.8,
		name: "大城市",
		description: "人口众多的大城市",
		color: "bg-orange-300",
		energyCost: 2,
		grid: 6,
		requiredBlocks: ["population", "money", "energy", "happiness"],
	},
	{
		level: 6,
		minPopulation: 2000,
		minHappiness: 0.7,
		name: "特大城市",
		description: "繁华的特大城市",
		color: "bg-orange-400",
		energyCost: 2,
		grid: 6,
		requiredBlocks: ["population", "money", "energy", "happiness"],
	},
	{
		level: 7,
		minPopulation: 5000,
		minHappiness: 0.8,
		name: "都市圈",
		description: "庞大的都市圈，经济中心",
		color: "bg-red-400",
		energyCost: 3,
		grid: 7,
		requiredBlocks: ["population", "money", "energy", "happiness"],
	},
	{
		level: 8,
		minPopulation: 10000,
		minHappiness: 0.9,
		name: "超级都市",
		description: "世界级的超级都市",
		color: "bg-red-500",
		energyCost: 3,
		grid: 7,
		requiredBlocks: ["population", "money", "energy", "happiness"],
	},
]

// 获取当前城市状态
export const getCurrentCityState = (population: number): CityState => {
	// 从后往前查找，找到第一个满足最小人口要求的状态
	for (let i = cityStates.length - 1; i >= 0; i--) {
		if (population >= cityStates[i].minPopulation) {
			return cityStates[i]
		}
	}
	// 如果没有找到，返回第一个状态（村庄）
	return cityStates[0]
}

// 获取下一个城市状态
export const getNextCityState = (
	currentPopulation: number
): CityState | null => {
	const currentCityState = getCurrentCityState(currentPopulation)

	// 查找下一个城市状态
	for (let i = 0; i < cityStates.length; i++) {
		if (cityStates[i].level > currentCityState.level) {
			return cityStates[i]
		}
	}

	// 如果已经是最高级，返回 null
	return null
}

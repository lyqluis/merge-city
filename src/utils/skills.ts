// src/utils/skills.ts
import { computed, ref, watchEffect, type Ref } from "vue";
import type { Tile } from "../gameSettings/tile";
import { getBlockByTypeAndLevel, type Block } from "./block";
import { generateBlockInTile } from "./board";
import { gameState } from "./state";
import type { GameState } from "./gameLogic";

// Skill effect types
export type SkillEffectType =
	| "all_tiles"
	| "target_tile"
	| "row_tiles"
	| "column_tiles"
	| "adjacent_tiles"
	| "state";

// Skill usage types
// one_time, 用完就消失，但可以随机出现多次供选择
export type SkillType = "reusable" | "one_time";

// Skill interface definition
export interface Skill {
	id: string;
	name: string;
	description: string;
	icon: string;
	requiredPopulation?: number;
	effectType: SkillEffectType;
	type: SkillType;
	cost?: [number, number]; // [money cost, energy cost]
	// Function to determine if a tile is a valid target for this skill
	isValidTarget?: (
		tile: Tile,
		row: number,
		col: number,
		gameGrid: Ref<Tile[][]>,
	) => boolean;
	// effect on single tile / tiles
	tileEffect?: (
		gameGrid: Ref<Tile[][]>,
		targetRow?: number,
		targetCol?: number,
	) => void;
	// effect on game state
	effect?: (gameState: GameState) => void;
}

// Track used one-time skills
const usedOneTimeSkills: string[] = [];

export const mySkills = ref<Skill[]>([]);

export const currentSkillThresholdIndex = ref(0);
export const canGetSkill = ref(false);

export const skillThresholds = [10, 20, 30, 50, 75, 100, 150]; // min satisfaction to get a skill
// if select a skill, arr.shift()

// always return [0]
export const currentSkillThreshold = computed(() => {
	return skillThresholds[currentSkillThresholdIndex.value];
});
// always return [1]
export const nextSkillThreshold = computed(() => {
	const threshold = skillThresholds.find((val) => val > gameState.satisfaction);
	console.log("computed", threshold, gameState.population);
	return skillThresholds[currentSkillThresholdIndex.value + 1];
});

watchEffect(() => {
	if (gameState.satisfaction >= nextSkillThreshold.value) {
		canGetSkill.value = true;
	}
});

// after select a new skill => canGetSkill.value = false
export const selectNewSkill = (skill: Skill) => {
	mySkills.value.push(skill);
	currentSkillThresholdIndex.value++;
	canGetSkill.value = false;
};

export const isValidSkill = (skill: Skill, state: GameState) => {
	if (!skill) return false;
	if (!skill.cost) return true;
	return state.money >= skill.cost[0] && state.energy >= skill.cost[1];
};

// TODO: add more skills
// Skill effects
export const skills: Skill[] = [
	{
		id: "residential-planning-1",
		name: "住宅规划 I",
		description: "在指定任意地块上生成一个 1 级住宅区",
		icon: "🏘",
		requiredPopulation: 20,
		cost: [20, 0],
		effectType: "target_tile",
		type: "reusable",
		isValidTarget: (tile: Tile) => true, // any tile
		tileEffect: (
			gameGrid: Ref<Tile[][]>,
			targetRow?: number,
			targetCol?: number,
		) => {
			// Place a new population tile at the target position
			const gridSize = gameGrid.value.length;
			if (
				targetRow !== undefined &&
				targetCol !== undefined &&
				targetRow >= 0 &&
				targetRow < gridSize &&
				targetCol >= 0 &&
				targetCol < gridSize
			) {
				const targetTile = gameGrid.value[targetRow][targetCol];
				const block = getBlockByTypeAndLevel("population", 1);
				const tile = generateBlockInTile(targetTile, block);
				gameGrid.value[targetRow][targetCol] = tile;
			}
		},
	},
	{
		id: "residential-planning-2",
		name: "住宅规划 II",
		description: "提升所有人口方块的等级",
		icon: "🏘",
		requiredPopulation: 50,
		effectType: "all_tiles",
		type: "reusable",
		tileEffect: (gameGrid: Ref<Tile[][]>) => {
			const gridSize = gameGrid.value.length;
			// Upgrade all population tiles
			for (let row = 0; row < gridSize; row++) {
				for (let col = 0; col < gridSize; col++) {
					const tile = gameGrid.value[row][col];
					if (
						tile.block &&
						tile.block.type === "population" &&
						tile.block.level < 3
					) {
						const newBlock = getBlockByTypeAndLevel(
							"population",
							tile.block.level + 1,
						);
						const newTile = generateBlockInTile(tile, newBlock);
						gameGrid.value[row][col] = newTile;
					}
				}
			}
		},
	},
	{
		id: "energy-boost",
		name: "能量增强",
		description: "提升所有能源方块的等级",
		icon: "⚡",
		requiredPopulation: 100,
		effectType: "all_tiles",
		type: "reusable",
		tileEffect: (gameGrid: Ref<Tile[][]>) => {
			// Upgrade all energy tiles
			const gridSize = gameGrid.value.length;
			for (let row = 0; row < gridSize; row++) {
				for (let col = 0; col < gridSize; col++) {
					const tile = gameGrid.value[row][col];
					if (
						tile.block &&
						tile.block.type === "energy" &&
						tile.block.level < 3
					) {
						const newBlock = getBlockByTypeAndLevel(
							"energy",
							tile.block.level + 1,
						);
						const newTile = generateBlockInTile(tile, newBlock);
						gameGrid.value[row][col] = newTile;
					}
				}
			}
		},
	},
	{
		id: "target-upgrade",
		name: "精准升级",
		description: "选择一个方块进行升级",
		icon: "🎯",
		requiredPopulation: 30,
		effectType: "target_tile",
		type: "reusable",
		// Can only be used on non-empty tiles that can be upgraded
		isValidTarget: (tile: Tile) =>
			tile.type !== 0 && tile.block !== undefined && tile.block.level < 3,
		tileEffect: (
			gameGrid: Ref<Tile[][]>,
			targetRow?: number,
			targetCol?: number,
		) => {
			// Upgrade a specific tile
			const gridSize = gameGrid.value.length;
			if (
				targetRow !== undefined &&
				targetCol !== undefined &&
				targetRow >= 0 &&
				targetRow < gridSize &&
				targetCol >= 0 &&
				targetCol < gridSize &&
				gameGrid.value[targetRow][targetCol].block &&
				gameGrid.value[targetRow][targetCol].block!.level < 3
			) {
				const tile = gameGrid.value[targetRow][targetCol];
				const newBlock = getBlockByTypeAndLevel(
					tile.block!.type,
					tile.block!.level + 1,
				);
				const newTile = generateBlockInTile(tile, newBlock);
				gameGrid.value[targetRow][targetCol] = newTile;
			}
		},
	},
	{
		id: "row-clear",
		name: "横扫千军",
		description: "清除指定行的所有方块",
		icon: "🧹",
		requiredPopulation: 75,
		effectType: "row_tiles",
		type: "reusable",
	},
	{
		id: "city-foundation",
		name: "城市奠基",
		description: "永久提升所有方块的基础收益",
		icon: "🏛",
		requiredPopulation: 150,
		effectType: "all_tiles",
		type: "one_time",
		tileEffect: (gameGrid: Ref<Tile[][]>) => {
			// This is a one-time skill that provides a permanent boost
			// In a real implementation, this would modify a permanent state
			console.log("City Foundation skill used - permanent boost activated");
		},
	},
];

const oneTimeSkills: Skill[] = [
	{
		id: "energy-2-money",
		name: "抵押资源",
		description: "卖资源来获得 100 资金",
		icon: "💰",
		requiredPopulation: 0,
		type: "one_time",
		effectType: "state",
		cost: [0, 20],
		effect: (gameState: GameState) => {
			gameState.money += 100;
		},
	},
	{
		id: "money-2-enery",
		name: "购买资源",
		description: "卖资源来获得 100 能源",
		icon: "⚡",
		requiredPopulation: 0,
		type: "one_time",
		effectType: "state",
		cost: [20, 0],
		effect: (gameState: GameState) => {
			gameState.energy += 100;
		},
	},
	{
		id: "money-2-happiness",
		name: "大发福利",
		description: "扩大福利来提高市民满意度 +50",
		icon: "😊",
		requiredPopulation: 0,
		type: "one_time",
		effectType: "state",
		cost: [0, 20],
		effect: (gameState: GameState) => {
			gameState.satisfaction += 50;
		},
	},
];

mySkills.value.push(skills[0], oneTimeSkills[0]);

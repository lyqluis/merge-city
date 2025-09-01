export interface Skill {
	name: string
	description: string
	requiredPopulation: number
	type?: string
	cost?: { energy?: number; tax?: number }
	icon?: string
	level?: number
	maxLevel?: number
	effect?: number
	effectType?: string
	cooldown?: number
	maxCooldown?: number
	requiredSkills?: string[]
	requiredLevel?: number
	requiredClass?: string
	requiredRace?: string
}

export const skills: Skill[] = [
	{
		name: "住宅规划",
		description: "通过住宅规划来增加人口",
		requiredPopulation: 20,
		cost: { energy: 2, tax: 10 },
	},
]

const shuffleArray = <T>(array: T[]): T[] => {
	const newArray = [...array]
	for (let i = newArray.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		;[newArray[i], newArray[j]] = [newArray[j], newArray[i]]
	}
	return newArray
}

export const getRandomItemsWithShuffle = <T>(array: T[], n: number): T[] => {
	if (n <= 0 || array.length === 0) return []

	const result: T[] = []
	const arrayLength = array.length

	// 计算需要多少次完整数组
	const fullArrays = Math.floor(n / arrayLength)
	// 计算最后还需要多少个元素
	const remainder = n % arrayLength

	// 添加完整数组的元素
	for (let i = 0; i < fullArrays; i++) {
		// 洗牌数组
		const shuffled = [...array]
		for (let j = shuffled.length - 1; j > 0; j--) {
			const k = Math.floor(Math.random() * (j + 1))
			;[shuffled[j], shuffled[k]] = [shuffled[k], shuffled[j]]
		}
		result.push(...shuffled)
	}

	// 如果还需要额外的元素，使用蓄水池抽样
	if (remainder > 0) {
		const reservoir = array.slice(0, remainder)

		for (let i = remainder; i < arrayLength; i++) {
			const j = Math.floor(Math.random() * (i + 1))
			if (j < remainder) {
				reservoir[j] = array[i]
			}
		}

		result.push(...reservoir)
	}

	return result
}

// 创建一个生成器函数，用于从 requiredBlocks 中随机选择块
export function* randomGenerator<T>(array: T[]): Generator<T> {
	if (array.length === 0) return

	let shuffled = [...array]
	let index = 0

	while (true) {
		// 如果已经遍历完整个洗牌后的数组，重新洗牌
		if (index >= shuffled.length) {
			shuffled = [...array]
			for (let i = shuffled.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1))
				;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
			}
			index = 0
		}

		// 从洗牌后的数组中取出当前索引的元素
		yield shuffled[index++]
	}
}

// 创建一个随机块生成器
// const blockGenerator = randomBlockGenerator(requiredBlocks)
// const randomBlock = blockGenerator.next().value;

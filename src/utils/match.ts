// 三消游戏算法实现

// 定义网格类型
type Grid = number[][]
type Position = [number, number]

// 三消算法类
class Match3Algorithm {
	private grid: Grid
	private rows: number
	private cols: number
	private visited: boolean[][]

	constructor(grid: Grid) {
		this.grid = grid
		this.rows = grid.length
		this.cols = grid[0].length
		this.visited = Array.from({ length: this.rows }, () =>
			Array(this.cols).fill(false)
		)
	}

	/**
	 * 查找所有匹配的区域（水平或垂直方向3个或更多相邻的相同元素）
	 */
	findAllMatches(): Position[][] {
		const matches: Position[][] = []

		// 查找水平匹配
		for (let r = 0; r < this.rows; r++) {
			for (let c = 0; c < this.cols - 2; c++) {
				const value = this.grid[r][c]
				if (
					value !== 0 &&
					value === this.grid[r][c + 1] &&
					value === this.grid[r][c + 2]
				) {
					// 找出连续匹配的长度
					let length = 3
					while (c + length < this.cols && this.grid[r][c + length] === value) {
						length++
					}

					// 添加匹配的位置
					const match: Position[] = []
					for (let i = 0; i < length; i++) {
						match.push([r, c + i])
					}
					matches.push(match)

					// 跳过已匹配的部分
					c += length - 1
				}
			}
		}

		// 查找垂直匹配
		for (let c = 0; c < this.cols; c++) {
			for (let r = 0; r < this.rows - 2; r++) {
				const value = this.grid[r][c]
				if (
					value !== 0 &&
					value === this.grid[r + 1][c] &&
					value === this.grid[r + 2][c]
				) {
					// 找出连续匹配的长度
					let length = 3
					while (r + length < this.rows && this.grid[r + length][c] === value) {
						length++
					}

					// 添加匹配的位置
					const match: Position[] = []
					for (let i = 0; i < length; i++) {
						match.push([r + i, c])
					}
					matches.push(match)

					// 跳过已匹配的部分
					r += length - 1
				}
			}
		}

		return matches
	}

	/**
	 * 消除匹配的区域，将匹配的位置设为0
	 * @param matches 要消除的匹配区域
	 * @returns 消除后的网格
	 */
	clearMatches(matches: Position[][]): Grid {
		const newGrid = this.grid.map((row) => [...row])

		matches.forEach((match) => {
			match.forEach(([r, c]) => {
				newGrid[r][c] = 0
			})
		})

		return newGrid
	}
}

// 测试函数
// function testMatch3Algorithm() {
// 	// 定义测试用例
// 	const testCases: { name: string; grid: Grid }[] = [
// 		{
// 			name: "情况 1: 水平三连",
// 			grid: [[1, 1, 1, 0, 0]],
// 		},
// 		{
// 			name: "情况 2: L形匹配",
// 			grid: [
// 				[1, 1, 1, 0, 0],
// 				[0, 0, 1, 0, 0],
// 			],
// 		},
// 		{
// 			name: "情况 3: T形匹配",
// 			grid: [
// 				[1, 1, 1, 0, 0],
// 				[0, 0, 1, 1, 0],
// 			],
// 		},
// 		{
// 			name: "情况 4: 混合匹配",
// 			grid: [
// 				[1, 1, 1, 0, 1],
// 				[0, 0, 1, 1, 1],
// 			],
// 		},
// 		{
// 			name: "情况 5: 带拐角的匹配",
// 			grid: [
// 				[1, 1, 1, 0, 0],
// 				[0, 1, 0, 0, 0],
// 			],
// 		},
// 		{
// 			name: "情况 6: 连续拐弯",
// 			grid: [
// 				[1, 1, 0, 0, 0],
// 				[0, 1, 1, 0, 0],
// 			],
// 		},
// 		{
// 			name: "情况 7: 多行连续",
// 			grid: [
// 				[1, 1, 0, 0, 0],
// 				[0, 1, 1, 0, 0],
// 				[0, 0, 1, 0, 0],
// 			],
// 		},
// 		{
// 			name: "情况 8: 长连续",
// 			grid: [
// 				[1, 1, 0, 0, 0],
// 				[0, 1, 1, 0, 0],
// 				[0, 0, 1, 1, 0],
// 			],
// 		},
// 	]

// 	// 运行测试
// 	testCases.forEach((testCase, index) => {
// 		console.log(`\n=== ${testCase.name} ===`)
// 		console.log("原始网格:")
// 		console.log(testCase.grid.map((row) => row.join(" ")).join("\n"))

// 		const matcher = new Match3Algorithm(testCase.grid)
// 		const matches = matcher.findAllMatches()

// 		console.log(`找到 ${matches.length} 个匹配项:`)
// 		matches.forEach((match, i) => {
// 			console.log(`匹配 ${i + 1}: ${JSON.stringify(match)}`)
// 		})

// 		const clearedGrid = matcher.clearMatches(matches)
// 		console.log("消除后的网格:")
// 		console.log(clearedGrid.map((row) => row.join(" ")).join("\n"))
// 	})
// }

// 运行测试
// testMatch3Algorithm()

// 导出类供其他模块使用
// export { Match3Algorithm, Grid, Position }

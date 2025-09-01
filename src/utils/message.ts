import { ref } from "vue"

// 创建响应式消息变量
export const message = ref("")
export const messageTimeout = ref<number | null>(null)

// 创建消息显示函数
export const showMessage = (msg: string, duration = 3000) => {
	message.value = msg

	// 清除之前的定时器
	if (messageTimeout.value) {
		clearTimeout(messageTimeout.value)
	}

	// 设置新的定时器
	messageTimeout.value = setTimeout(() => {
		message.value = ""
		messageTimeout.value = null
	}, duration) as unknown as number
}

// 隐藏消息函数
export const hideMessage = () => {
	message.value = ""
	if (messageTimeout.value) {
		clearTimeout(messageTimeout.value)
		messageTimeout.value = null
	}
}

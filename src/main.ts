import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import './styles/main.scss'

// 应用启动入口：注册全局状态、路由和基础样式后挂载到 index.html。
const app = createApp(App)

app.use(createPinia())
app.use(router)
app.mount('#app')

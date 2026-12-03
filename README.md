# campus-admin

校园一站式服务平台管理后台，基于 Vue 3 + TypeScript + Vite 构建，提供管理员运行控制台、用户管理、班级课程管理、教务运营、公告管理、统计报表等一站式管理功能。

## 技术栈

- **框架**: [Vue 3](https://vuejs.org/) + [TypeScript](https://www.typescriptlang.org/)
- **构建工具**: [Vite](https://vite.dev/)
- **状态管理**: [Pinia](https://pinia.vuejs.org/)
- **路由**: [Vue Router](https://router.vuejs.org/)
- **HTTP 客户端**: [Axios](https://axios-http.com/)
- **样式**: SCSS
- **富文本编辑器**: 基于 [DOM Purify](https://github.com/cure53/DOMPurify)
- **代码规范**: ESLint + Prettier

## 功能模块

| 模块           | 说明                                                 |
| -------------- | ---------------------------------------------------- |
| **运行控制台** | 系统概览、核心指标展示                               |
| **用户管理**   | 学生、老师、管理员账户管理（创建、禁用、实名认证等） |
| **班级管理**   | 班级创建、解散、成员管理                             |
| **课程管理**   | 必修/选修课程管理、课程配置                          |
| **教务运营**   | 选课操作、反馈处理等教务功能                         |
| **公告管理**   | 系统公告的发布与管理（支持富文本编辑）               |
| **统计报表**   | 用户、课程、班级等多维度数据统计                     |

## 项目结构

```
src/
├── apis/           # API 接口层
├── assets/         # 静态资源（图标、Logo）
├── components/     # 公共组件
│   ├── common/     # 通用组件（弹窗、分页、富文本编辑器等）
│   └── layout/     # 布局组件（AdminShell）
├── composables/    # 组合式函数
├── data/           # 静态数据
├── pages/          # 页面组件
│   ├── admin/      # 后台管理页面
│   └── auth/       # 认证页面
├── router/         # 路由配置
├── stores/         # Pinia 状态管理
├── styles/         # 全局样式
├── types/          # TypeScript 类型定义
└── utils/          # 工具函数
```

## 快速开始

### 环境要求

- Node.js >= 20.19.0 或 >= 22.12.0

### 安装依赖

```sh
npm install
```

### 配置环境变量

管理端 API 地址按现有开发代理配置；模拟管理员和数据库配置放在后端 `campus-server/.env`，不要在管理端源码或文档中写入固定账号密码。

### 启动开发服务器

```sh
npm run dev
```

### 数据填充（隔离演示环境）

使用后端的受保护脚本 `campus-server` 下 `npm run demo:seed`。该脚本要求模拟模式和 `_demo`/`_test` 隔离数据库；完整前置条件见 `campus-server/scripts/demo/README.md`。

## 可用脚本

| 命令                 | 说明                      |
| -------------------- | ------------------------- |
| `npm run dev`        | 启动开发服务器（热重载）  |
| `npm run build`      | 类型检查 + 生产构建       |
| `npm run preview`    | 预览生产构建              |
| `npm run lint`       | ESLint 代码检查并自动修复 |
| `npm run format`     | Prettier 代码格式化       |
| `npm run type-check` | TypeScript 类型检查       |

## 路由说明

所有管理页面均在 `/admin` 路径下，受路由守卫保护，需登录且具有管理员角色才能访问。

| 路径                   | 页面       | 说明         |
| ---------------------- | ---------- | ------------ |
| `/login`               | 管理员登录 | 登录页面     |
| `/admin/dashboard`     | 运行控制台 | 系统概览     |
| `/admin/users`         | 用户管理   | 用户账户管理 |
| `/admin/classes`       | 班级管理   | 班级信息管理 |
| `/admin/courses`       | 课程管理   | 课程信息管理 |
| `/admin/operations`    | 教务运营   | 教务操作管理 |
| `/admin/announcements` | 公告管理   | 系统公告管理 |
| `/admin/reports`       | 统计报表   | 数据统计分析 |

## 推荐 IDE 配置

- [VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar)（禁用 Vetur）
- 安装推荐的 VS Code 扩展：`.vscode/extensions.json`

## 推荐浏览器配置

- Chromium 内核浏览器（Chrome、Edge、Brave 等）：
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [启用 Custom Object Formatter](http://bit.ly/object-formatters)
- Firefox：
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [启用 Custom Object Formatter](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## TypeScript 对 `.vue` 导入的支持

TypeScript 默认无法处理 `.vue` 文件的类型信息，我们使用 `vue-tsc` 替代 `tsc` CLI 进行类型检查。在编辑器中需要安装 [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) 来让 TypeScript 语言服务识别 `.vue` 类型。

## 自定义配置

参见 [Vite Configuration Reference](https://vite.dev/config/)。

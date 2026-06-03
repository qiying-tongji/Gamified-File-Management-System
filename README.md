# GameSpace File Manager

一个基于 Vue3 + Electron + TypeScript + Three.js 的创新文件管理器，将文件系统可视化为 3D 游戏世界。

## 功能特性

- **3D 文件系统可视化**: 将文件夹映射为 3D 建筑群，直观展示文件结构
- **交互式文件管理**: 拖拽文件到建筑即可移动文件
- **可控制角色**: 使用键盘控制 3D 角色在文件世界中移动
- **实时动画**: 建筑出现动画、角色移动动画、文件搬运动画
- **双向同步**: 文件树和 3D 场景选择状态同步
- **事件日志**: 实时显示操作日志，便于调试

## 技术栈

- **前端框架**: Vue 3 (Composition API)
- **桌面应用**: Electron
- **编程语言**: TypeScript
- **3D 引擎**: Three.js
- **构建工具**: Vite
- **包管理器**: npm

## 项目结构

```
用户交互/
├── electron/              # Electron 主进程
│   ├── main/             # 主进程代码
│   ├── preload/          # 预加载脚本
│   └── services/         # Electron 服务
├── src/                  # Vue 应用源码
│   ├── components/       # Vue 组件
│   ├── services/         # Vue 服务
│   ├── three/            # Three.js 相关
│   │   ├── core/         # 场景管理
│   │   └── systems/      # 系统（建筑、角色、动画）
│   └── types/            # TypeScript 类型定义
├── package.json          # 项目配置
└── vite.config.ts       # Vite 配置
```

## 环境要求

- Node.js >= 16.0.0
- npm >= 7.0.0
- Windows 10/11 (推荐)

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 运行开发环境

```bash
npm run electron:dev
```

这将启动：
- Vite 开发服务器 (http://localhost:5173)
- Electron 应用窗口

### 3. 构建生产版本

```bash
npm run build
npm run build:electron
npm run electron:prod
```

## 使用说明

### 基本操作

1. **选择目录**: 点击 "Select Directory" 按钮选择要管理的文件夹
2. **查看文件**: 左侧显示文件树，右侧显示 3D 场景
3. **选择文件**: 点击文件树中的文件，对应的建筑会高亮显示
4. **移动文件**: 拖拽文件树中的文件到 3D 场景中的建筑上
5. **控制角色**: 使用 WASD 或方向键控制角色移动

### 键盘控制

- `W` / `↑`: 向前移动
- `S` / `↓`: 向后移动
- `A` / `←`: 向左移动
- `D` / `→`: 向右移动

### 自定义配置

修改 `src/App.vue` 中的 `selectDirectory` 函数可以更改默认打开的目录：

```typescript
const selectDirectory = async () => {
  const testPath = 'D:\\Users\\LEGION\\Desktop\\作业'  // 修改这里
  // ...
}
```

## 开发说明

### 项目架构

项目采用模块化设计，主要模块包括：

- **SceneManager**: 3D 场景管理器，负责场景初始化和渲染
- **BuildingSystem**: 建筑系统，管理 3D 建筑的生成和交互
- **CharacterSystem**: 角色系统，管理 3D 角色的移动和动画
- **AnimationSystem**: 动画系统，管理各种动画效果
- **IPCService**: 通信服务，处理 Electron 主进程和渲染进程的通信

### 开发步骤

项目按照以下步骤开发：

1. ✅ 创建 Vue3 + Electron + TypeScript 项目基础结构
2. ✅ 实现 Electron 启动与 Vue 通信
3. ✅ 实现读取指定目录
4. ✅ 实现 Three.js 基础场景
5. ✅ 实现地图生成系统
6. ✅ 实现建筑与文件夹映射
7. ✅ 实现小人角色
8. ✅ 实现文件拖拽
9. ✅ 实现文件移动
10. ✅ 实现动画系统

### 添加新功能

1. 在相应的系统文件中添加新功能
2. 在 SceneManager 中集成新系统
3. 在 SceneContainer 中暴露新方法
4. 在 App.vue 中处理用户交互

## 常见问题

### Q: 文件拖拽后文件树没有更新？

A: 检查事件日志区域是否有错误消息。可能的原因：
- 文件移动失败（权限问题或目标文件已存在）
- Electron 主进程未重新构建（停止应用后重新运行）

### Q: THREE is not defined 错误？

A: 确保 SceneContainer.vue 中导入了 THREE：
```typescript
import * as THREE from 'three'
```

### Q: moveFile is not a function 错误？

A: 需要重新构建 Electron 主进程：
```bash
# 停止当前应用 (Ctrl+C)
npm run electron:dev
```

## 许可证

MIT License

## 作者

GameSpace File Manager Development Team

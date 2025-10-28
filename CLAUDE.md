# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

这是一个使用 Expo 和 React Native 构建的移动应用项目,项目名为 **lumi-next-mobile**。基于 Expo Router 的文件路由系统,支持 iOS、Android 和 Web 平台。

## 技术栈

- **框架**: Expo SDK ~54.0.20
- **React**: 19.1.0
- **React Native**: 0.81.5
- **路由**: Expo Router ~6.0.13 (基于文件的路由系统)
- **导航**: React Navigation v7
- **类型检查**: TypeScript ~5.9.2 (strict mode)
- **样式**: React Native StyleSheet (不使用 Tailwind/NativeWind)
- **动画**: React Native Reanimated ~4.1.1
- **手势**: React Native Gesture Handler ~2.28.0

## 关键架构特性

### Expo 新架构 (New Architecture)
- 项目启用了 React Native 新架构 (`"newArchEnabled": true`)
- 启用了实验性的 React Compiler (`"reactCompiler": true`)
- 启用了类型化路由 (`"typedRoutes": true`)

### 文件结构

```
lumi-next-mobile/
├── app/                    # Expo Router 文件路由
│   ├── _layout.tsx        # 根布局 (主题、状态栏配置)
│   ├── (tabs)/            # Tab 导航组
│   │   ├── _layout.tsx   # Tab 布局配置
│   │   ├── index.tsx     # 首页 (Home tab)
│   │   └── explore.tsx   # 探索页 (Explore tab)
│   └── modal.tsx          # Modal 页面示例
├── components/            # React 组件
│   ├── ui/               # UI 基础组件
│   ├── themed-*.tsx      # 主题化组件
│   └── ...               # 其他功能组件
├── hooks/                 # 自定义 React Hooks
│   ├── use-color-scheme.ts      # 颜色主题 hook (native)
│   ├── use-color-scheme.web.ts  # 颜色主题 hook (web)
│   └── use-theme-color.ts       # 主题颜色 hook
├── constants/             # 常量配置
│   └── theme.ts          # 主题配置 (Colors, Fonts)
└── assets/               # 静态资源 (图片、字体等)
```

### 路径别名

使用 `@/*` 作为项目根目录的路径别名:
```typescript
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
```

### 主题系统

- 支持自动的亮色/暗色主题切换 (`"userInterfaceStyle": "automatic"`)
- 主题配置在 `constants/theme.ts` 中定义
- 使用 React Navigation 的 `ThemeProvider` 管理主题
- 提供了平台特定的字体配置 (iOS, Web, Android)

### 平台特定代码

项目使用文件扩展名来区分平台代码:
- `.ios.tsx` - iOS 专用
- `.web.ts` - Web 专用
- 默认文件适用于所有平台

示例: `use-color-scheme.ts` vs `use-color-scheme.web.ts`

## 常用命令

### 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm start
# 或
npx expo start

# 在特定平台上运行
npm run ios      # iOS 模拟器
npm run android  # Android 模拟器
npm run web      # Web 浏览器
```

### 代码质量

```bash
# 运行 ESLint 检查
npm run lint
```

### 项目重置

```bash
# 重置项目 (将当前代码移到 app-example,创建空白 app 目录)
npm run reset-project
```

## 开发注意事项

### Expo Router 路由规则

- `app/` 目录中的文件自动成为路由
- `(tabs)` 等括号包裹的文件夹是路由组,不会出现在 URL 中
- `_layout.tsx` 是布局文件,用于配置该层级的导航结构
- Modal 使用 Stack 导航的 `presentation: 'modal'` 配置

### 组件命名规范

- 主题化组件使用 `themed-` 前缀 (如 `themed-text.tsx`, `themed-view.tsx`)
- UI 基础组件放在 `components/ui/` 目录
- Hook 使用 `use-` 前缀

### 主题与样式

- 不要硬编码颜色,使用 `Colors[colorScheme].xxx` 从主题常量获取
- 使用 `useColorScheme()` hook 获取当前主题模式
- 使用 `useThemeColor()` hook 获取主题颜色

### TypeScript 配置

- 项目使用 strict mode,需要严格的类型检查
- 扩展了 Expo 的基础 tsconfig
- 所有 `.ts` 和 `.tsx` 文件都会被包含

### Android 特性

- 启用了 Edge-to-Edge 显示 (`"edgeToEdgeEnabled": true`)
- 禁用了预测性返回手势 (`"predictiveBackGestureEnabled": false`)

### Web 构建

- Web 输出模式为静态 (`"output": "static"`)
- Favicon 位于 `assets/images/favicon.png`

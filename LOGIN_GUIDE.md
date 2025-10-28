# 登录功能实现指南

## 功能概述

已成功实现基于邮箱验证码的登录功能,包含以下特性:

### 1. 登录页面 (`app/login.tsx`)
- 邮箱输入框
- 获取验证码按钮(带60秒倒计时)
- 验证码输入框(4位数字)
- 登录按钮(必须先发送验证码才能启用)
- 注册链接(暂未实现)

**登录流程控制**:
- 必须先点击"Get Code"发送验证码
- 倒计时期间不能重复发送(60秒)
- 邮箱改变时自动重置验证码状态
- 未发送验证码时登录按钮禁用
- 已登录用户访问登录页自动跳转

### 2. 用户中心页面 (`app/(tabs)/profile.tsx`)
- 用户信息展示(姓名、ID)
- 统计数据(创作、收藏、任务)
- 功能菜单
  - Creation History (创作历史)
  - My Favorites (我的收藏)
  - My Print Tasks (打印任务)
  - My Devices (我的设备)
  - Account Security (账户安全)
  - Help & Support (帮助与支持)
- 退出登录按钮

### 3. API 服务层 (`services/api.ts`)
- `sendCode()` - 发送验证码
- `verifyCode()` - 验证码登录
- `getMe()` - 获取当前用户信息
- `logout()` - 退出登录

### 4. 认证状态管理 (`contexts/auth-context.tsx`)
- 全局用户状态
- 自动检查登录状态
- 统一的登录/登出接口

## API 接口说明

### 基础配置
- **开发环境**: `http://localhost:4000`
- **生产环境**: `https://api.lumi-web.com`
- **认证方式**: JWT Token (存储在 Cookie: `auth-token`)

### 接口列表

#### 1. 发送验证码
```
POST /api/auth/send-code
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**响应**:
```json
{
  "success": true,
  "message": "验证码已发送"
}
```

**注意**: 开发环境验证码固定为 `0000`

#### 2. 验证码登录
```
POST /api/auth/verify-code
Content-Type: application/json

{
  "email": "user@example.com",
  "code": "0000"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "xxx",
      "email": "user@example.com",
      "name": "Alex Chroma",
      "lastLoginAt": "2025-01-15T10:00:00Z",
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-15T10:00:00Z"
    },
    "message": "登录成功"
  }
}
```

#### 3. 获取当前用户信息
```
GET /api/auth/me
Cookie: auth-token=xxx
```

**响应**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "xxx",
      "email": "user@example.com",
      "name": "Alex Chroma",
      ...
    }
  }
}
```

#### 4. 退出登录
```
POST /api/auth/logout
```

**响应**:
```json
{
  "success": true,
  "message": "已退出登录"
}
```

## 项目结构

```
lumi-next-mobile/
├── app/
│   ├── _layout.tsx           # 根布局(包含AuthProvider)
│   ├── index.tsx             # 入口页面(路由重定向)
│   ├── login.tsx             # 登录页面
│   └── (tabs)/
│       ├── _layout.tsx       # Tab布局
│       ├── index.tsx         # 首页
│       ├── explore.tsx       # 探索页(Discover)
│       ├── create.tsx        # 创建页
│       └── profile.tsx       # 用户中心
├── contexts/
│   └── auth-context.tsx      # 认证上下文
├── services/
│   └── api.ts                # API服务层
├── types/
│   └── api.ts                # API类型定义
└── components/
    ├── model-card.tsx        # 模型卡片组件
    └── search-bar.tsx        # 搜索栏组件
```

## 使用说明

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发服务器
```bash
npm start
```

### 3. 运行应用
```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

### 4. 测试登录流程

1. 启动应用后会自动跳转到登录页
2. 输入邮箱地址(如: test@example.com)
3. **必须先点击 "Get Code" 按钮发送验证码**
4. 开发环境会弹窗提示验证码为 `0000`
5. 按钮进入60秒倒计时,期间不能重复发送
6. 输入验证码 `0000`
7. 点击 "Log In" 按钮(未发送验证码前按钮禁用)
8. 登录成功后跳转到主页

**注意事项**:
- 邮箱改变后需要重新获取验证码
- 验证码错误会提示重新获取
- 已登录用户再次访问登录页会自动跳转到主页

## 路由保护机制 (按需登录)

- **应用启动**: 默认进入 Discover 页面,无需登录
- **开放访问**: Home、Discover、Create 页面可直接访问
- **需要登录**: 只有访问 Profile 页面时才需要登录
- **未登录状态**: Profile 页面显示"未登录"提示,引导用户登录
- **登录跳转**: 登录成功后自动返回之前访问的页面
- **已登录用户**: 访问登录页会自动跳转回之前的页面

## Token 存储

使用 `expo-secure-store` 安全存储 JWT Token:
- iOS: Keychain Services
- Android: EncryptedSharedPreferences
- Web: localStorage (开发测试用)

## 注意事项

1. **Cookie 处理**: React Native 不像浏览器那样自动处理 Cookie,当前实现假设后端会在响应头中返回 `Set-Cookie`,前端手动提取并存储 token。如果后端实现不同,需要调整 `services/api.ts` 中的 token 处理逻辑。

2. **API Base URL**: 记得在生产环境中修改 `services/api.ts` 中的 `API_BASE_URL`。

3. **开发环境验证码**: 开发环境固定验证码为 `0000`,方便测试。

4. **后端服务**: 确保后端服务已启动并可访问 `http://localhost:4000`。

## 模型数据接口

### 获取模型列表
```
GET /api/gallery/models?sortBy=latest&limit=20&offset=0
```

**查询参数**:
- `sortBy`: 排序方式 (`latest` 最新 | `popular` 热门)
- `limit`: 每页数量 (1-100,默认20)
- `offset`: 偏移量 (默认0)

**响应**:
```json
{
  "success": true,
  "data": {
    "models": [
      {
        "id": "xxx",
        "name": "Geometric Fox",
        "description": "A beautiful geometric fox model",
        "previewImageUrl": "https://...",
        "modelUrl": "https://...",
        "creatorId": "xxx",
        "creatorName": "User123",
        "likeCount": 1200,
        "downloadCount": 450,
        "viewCount": 3200,
        "isPublic": true,
        "createdAt": "2025-01-15T10:00:00Z",
        "updatedAt": "2025-01-15T10:00:00Z"
      }
    ],
    "total": 156,
    "hasMore": true
  }
}
```

### Discover页面功能
- ✅ 真实API数据加载
- ✅ 下拉刷新
- ✅ 上拉加载更多
- ✅ 空状态展示
- ✅ 加载状态
- ✅ 错误处理
- ✅ 两列网格布局

## 后续开发建议

1. 实现注册功能
2. 添加忘记密码/重置密码功能
3. 实现统计数据的真实API对接
4. 完善各个菜单功能页面
5. 添加错误边界和更完善的错误处理
6. 实现自动刷新token机制
7. 添加网络状态检测
8. 优化加载状态和过渡动画
9. 实现搜索功能
10. 实现点赞和收藏功能
11. 添加模型详情页

## 最近更新

### v1.2 - 按需登录机制 (2025-01-XX)
- ✅ 调整为按需登录,默认进入 Discover 页面无需登录
- ✅ 只有访问 Profile 页面时才需要登录
- ✅ Profile 未登录状态显示友好的登录引导页面
- ✅ 登录成功后自动返回之前访问的页面
- ✅ 优化用户体验,降低登录门槛

### v1.1 - 登录流程优化 (2025-01-XX)
- ✅ 修复登录流程,强制先发送验证码才能登录
- ✅ 添加60秒倒计时,防止频繁发送验证码
- ✅ 邮箱改变时自动重置验证码状态
- ✅ 登录失败时自动重置状态,提示重新获取验证码
- ✅ 已登录用户访问登录页自动跳转到主页

## 已知问题

- [ ] Cookie 机制在 React Native 中可能需要根据后端实际实现调整
- [ ] 统计数据目前是硬编码的示例数据
- [ ] 菜单功能页面尚未实现
- [ ] 搜索功能未实现
- [ ] 点赞和收藏功能未实现
- [ ] 缺少单元测试和集成测试

## 技术栈

- React Native 0.81.5
- Expo SDK ~54.0.20
- Expo Router ~6.0.13
- TypeScript ~5.9.2
- expo-secure-store ~15.0.3
- @expo/vector-icons ^15.0.3

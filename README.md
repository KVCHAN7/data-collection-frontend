# DCS Frontend

Vue 3 + Vite + Element Plus SPA for the data collection platform.

## 开发

```bash
cd frontend
npm install
npm run dev    # 默认 http://localhost:5173
```

Vite 已配置代理：所有 `/api/*` 请求会转发到 `http://localhost:8080`（Spring Boot 后端）。

## 构建产物

```bash
npm run build
# 产物在 dist/ 目录，交由 Nginx / OSS 托管即可
```

## 目录说明

```
src/
├── api/               # 按模块拆分的 axios 调用
├── stores/            # Pinia：auth（JWT token 持久化）
├── utils/             # request.js 统一拦截
├── router/            # 路由 + 登录守卫
├── views/
│   ├── auth/          # 登录 / 注册租户
│   ├── layout/        # 主框架
│   ├── mission/       # 任务：列表 / 创建 / 详情 / 待办
│   └── payment/       # 套餐 / 支付结果
├── styles/            # 全局 SCSS
└── main.js
```

## 核心页面

| 页面 | 路径 | 功能 |
|---|---|---|
| 登录 | `/login` | 租户代码 + 登录名 + 密码 |
| 注册 | `/register` | 自助开通新租户 + 管理员账号 |
| 工作台 | `/dashboard` | 统计卡片 + 待办预览 |
| 我的待办 | `/todos` | 当前用户持有的所有处于活跃状态的转发节点 |
| 任务详情 | `/mission/:id` | **核心页**：动态表单 / 转发 / 填写 / 提交 / 审核 |
| 创建任务 | `/mission/create` | 动态字段构造器 |
| 套餐升级 | `/plans` | 四档套餐卡片 + 月付/年付切换 |
| 支付结果 | `/payment/result/:orderNo` | 微信二维码渲染 / 轮询订单状态 |

## 默认账号

```
租户代码: default
登录名:   admin
密码:     admin123
```

## 已知限制（Priority 5 之前）

- 任务详情页中"转发目标用户"暂使用 `input number` 输入用户 ID（需要用户管理模块搭配搜索组件）
- 无用户管理、组织管理 UI（后端接口尚未全量开放）
- 无 Excel 导入/导出 UI（后端 EasyExcel 代码已预留，前端未接入）
- 无平台管理员视图（`/platform/tenant` 接口已就绪）

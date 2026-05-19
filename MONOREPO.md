# Spark Monorepo 使用说明

Spark Island 现在已经整理成标准 pnpm monorepo：前端、后端、接口契约分层清楚，Figma 导出的 UI 工程已经迁入正式前端应用目录。

## 目录结构

```text
spark/
  apps/
    backend/        # NestJS API，Prisma + SQLite，本地 mock AI/LBS/Payment
    web/            # React + Vite 前端，来源于 Figma UI 导出并继续工程化
  packages/
    idl/            # 前后端共享 IDL：请求、响应、领域 DTO 类型
  docs/             # 工程文档、API 契约、MVP 状态
```

## 包名

- `@spark/backend`
- `@spark/web`
- `@spark/idl`

前后端不能互相直接 import 业务代码。允许共享的边界只放在 `packages/idl`。

## 初始化

```bash
cd "E:/Github Project/spark"
pnpm install
pnpm run setup
```

`setup` 会生成 Prisma Client、同步 SQLite schema，并写入种子数据。

## 启动

```bash
pnpm run dev
```

默认服务：

- Backend: `http://localhost:3001`
- Swagger: `http://localhost:3001/docs`
- Web: `http://localhost:5173`

也可以分开启动：

```bash
pnpm run dev:backend
pnpm run dev:web
```

## 验证

```bash
pnpm run test
pnpm run build
```

后端服务启动后可运行冒烟脚本：

```powershell
powershell -ExecutionPolicy Bypass -File apps/backend/scripts/smoke-phase1.ps1
```

## IDL 规则

`packages/idl` 是接口契约层，负责定义：

- API request/response 类型。
- 前后端都需要理解的业务 DTO。
- 不包含数据库访问、React 组件、NestJS service 或任何运行时业务逻辑。

新增接口时，先改 IDL，再改后端 controller/service，最后改前端 API client。这样前后端不会靠“猜字段”对接。

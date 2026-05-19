# 本地开发与验证

## 安装

```bash
cd "E:/Github Project/spark"
pnpm install
pnpm run setup
```

## 常用命令

```bash
pnpm run dev          # 同时启动后端和前端
pnpm run dev:backend  # 仅启动 apps/backend
pnpm run dev:web      # 仅启动 apps/web
pnpm run test         # 后端 Jest
pnpm run build        # 后端 + 前端构建
```

## 数据库

默认使用 `apps/backend/prisma/dev.db`。

重置本地 schema 和种子数据：

```bash
pnpm --filter @spark/backend run prisma:push
pnpm --filter @spark/backend run prisma:seed
```

## API 调试

启动后端后访问：

- Health: `GET http://localhost:3001/health`
- Swagger: `http://localhost:3001/docs`

前端默认会登录种子用户 `13800000000`，并把 JWT 存入 `localStorage.spark_token`。

## 开发边界

- 后端业务代码只放在 `apps/backend`。
- 前端业务代码只放在 `apps/web`。
- 前后端共享字段、DTO、请求响应类型只放在 `packages/idl`。
- 不要让前端 import 后端源码，也不要让后端 import 前端源码。

## 已知工程债

- `apps/web` 仍有 Figma 导出时遗留的乱码文案，需要集中修复。
- `apps/backend/dist/` 和 `apps/web/dist/` 是构建产物，已在 `.gitignore` 中排除。
- 当前以根目录 `pnpm-lock.yaml` 为唯一锁文件。

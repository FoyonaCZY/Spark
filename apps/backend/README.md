# @spark/backend

Spark Island 后端应用，负责 API、数据模型、业务状态流转和 mock provider。

## Stack

- NestJS
- Prisma + SQLite
- Jest
- Mock providers: AI / LBS / Payment
- IDL dependency: `@spark/idl`

## Run

建议从仓库根目录运行：

```bash
pnpm run dev:backend
```

单独在本目录运行也可以：

```bash
pnpm run prisma:generate
pnpm run prisma:push
pnpm run prisma:seed
pnpm run dev
```

## Test

```bash
pnpm --filter @spark/backend run test
pnpm --filter @spark/backend run build
```

后端服务启动后可运行：

```powershell
powershell -ExecutionPolicy Bypass -File apps/backend/scripts/smoke-phase1.ps1
```

## Main APIs

- `POST /auth/login`
- `GET /auth/me`
- `GET /zones`
- `POST /zones/join`
- `POST /tasks/rewrite`
- `POST /tasks/publish`
- `POST /tasks/:id/accept`
- `GET /tasks/recommendations`
- `GET /contracts/conversations`
- `GET /contracts/conversations/:id/messages`
- `POST /contracts/conversations/:id/messages`
- `POST /contracts/negotiate`
- `POST /contracts/draft`
- `POST /contracts/:id/confirm`
- `GET /contracts`
- `GET /wallet/balance`
- `GET /wallet/ledger`
- `POST /wallet/recharge`
- `GET /profile/summary`

## Boundary

后端只依赖 `@spark/idl` 获取接口类型，不依赖前端源码。新增接口时先更新 `packages/idl`，再实现 controller/service。

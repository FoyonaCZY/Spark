# API 契约

所有业务接口除登录外都需要 Bearer Token。

## Auth

- `POST /auth/login`
  - Body: `{ "phone": "13800000000", "name": "可选" }`
  - 返回 JWT 和用户信息。
- `GET /auth/me`
  - 返回当前用户、余额、信用和光环。

## Zones

- `GET /zones`
  - 返回全部海域，以及当前用户是否已加入。
- `POST /zones/join`
  - Body: `{ "code": "school" }`
  - 加入需要质押的海域时扣除星砂并写入流水。

## Tasks

- `POST /tasks/rewrite`
  - Body: `{ "text": "帮我..." }`
  - 返回 mock AI 改写结果。
- `POST /tasks/publish`
  - Body: `title, description, budgetRmb, deadline, location, zoneCodes`
  - 创建任务、写入海域广播、扣除广播星砂。
- `GET /tasks/recommendations?zoneCode=all`
  - 返回任务推荐列表。
- `POST /tasks/:id/accept`
  - 当前用户接单，创建或复用会话，并将任务标记为 `MATCHED`。

## Contracts

- `GET /contracts/conversations`
  - 当前用户会话列表。
- `GET /contracts/conversations/:id/messages`
  - 会话消息。
- `POST /contracts/conversations/:id/messages`
  - Body: `{ "content": "..." }`
  - 发送用户消息。
- `POST /contracts/negotiate`
  - Body: `{ "maxPayRmb": 100, "minAcceptRmb": 90 }`
  - 返回 A/B/C 谈判场景和可选成交价。
- `POST /contracts/draft`
  - Body: `conversationId, taskId, amountRmb, deadline?, location?`
  - 创建待确认契约。
- `POST /contracts/:id/confirm`
  - 模拟支付托管，契约进入 `ACTIVE`，任务进入 `IN_CONTRACT`。
- `GET /contracts`
  - 当前用户契约列表。

## Wallet

- `GET /wallet/balance`
- `GET /wallet/ledger`
- `POST /wallet/recharge`
  - Body: `{ "amount": 150 }`

## Profile

- `GET /profile/summary`
  - 返回用户基础信息、光环、契约数量和加入天数。

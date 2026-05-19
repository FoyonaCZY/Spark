# 项目总览

## 产品一句话

Spark Island 是一个由 AI 替身辅助的 C2C 非标技能与服务交易网络。用户用自然语言发需求，系统按海域和光环标签匹配服务方，双方在拉勾会话中协商并生成契约。

## Monorepo 分层

```text
apps/backend   后端 API 和数据层
apps/web       前端 UI 和交互层
packages/idl   前后端接口契约层
docs           工程文档
```

## 核心业务闭环

1. 摇人：用户输入自然语言需求，AI 改写并生成标准任务。
2. 分发：任务按公海、LBS、身份结界、兴趣群岛等海域广播，广播消耗星砂。
3. 赶海：服务方查看推荐任务并接单。
4. 拉勾：双方进入 IM，会话内可发送消息、触发规则前置谈判、生成契约。
5. 托管：双方确认后进入模拟支付托管，任务状态进入履约中。

## 技术栈

- Backend: NestJS 11, Prisma 6, SQLite, Jest。
- Web: React 18, Vite 6, Tailwind CSS 4, Radix UI, lucide-react, motion。
- Workspace: pnpm workspace。
- IDL: TypeScript contract package `@spark/idl`。

## 关键模块

- `auth`: 手机号 mock 登录，签发 JWT。
- `zones`: 海域列表和加入/质押。
- `tasks`: AI 改写、任务发布、推荐列表、接单入口。
- `contracts`: 会话、消息、谈判分类、契约草稿、托管确认。
- `wallet`: 星砂余额、流水、模拟充值。
- `profile`: 用户概览、光环和契约统计。

## Figma UI 工程化状态

Figma 导出的 React/Vite UI 已迁入 `apps/web`。它现在是正式前端应用，不再作为孤立设计稿目录存在。后续前端工作应直接在 `apps/web/src/app` 内迭代，并逐步清理导出代码里的乱码文案和演示数据。

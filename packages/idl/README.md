# @spark/idl

`@spark/idl` 是 Spark Island 的接口契约包。

它的职责是定义前后端都需要遵守的类型边界：

- Auth request/response。
- Task request/response。
- Contract conversation、message、draft、confirm 类型。
- 后续可继续扩展 Zone、Wallet、Profile 的显式 DTO。

## 规则

- 可以导出 TypeScript type/interface。
- 不放数据库模型、NestJS service、React component、fetch 封装。
- 新 API 先在这里定义类型，再由后端实现和前端调用。

## 当前入口

```ts
export * from "./auth";
export * from "./tasks";
export * from "./contracts";
```

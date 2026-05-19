# @spark/web

Spark Island 前端应用，基于 Figma 导出的 React/Vite UI 工程继续整理和开发。

## Stack

- React 18
- Vite 6
- Tailwind CSS 4
- Radix UI
- lucide-react
- motion
- IDL dependency: `@spark/idl`

## Run

建议从仓库根目录运行：

```bash
pnpm run dev:web
```

单独在本目录运行：

```bash
pnpm run dev
```

默认访问：`http://localhost:5173`

## Boundary

前端通过 `src/app/lib/api.ts` 调用后端 API，并从 `@spark/idl` 引入请求/响应类型。前端不直接 import 后端源码。

## Figma 迁移说明

原始 Figma 导出目录已经迁入 `apps/web`。目前 UI 和交互原型可以运行，但仍有两类待清理内容：

- 中文文案存在导出/编码遗留乱码。
- 少数页面仍混用演示数据和真实 API 数据。

后续前端工作直接在本目录迭代，不再新建单独的 Figma 导出目录。

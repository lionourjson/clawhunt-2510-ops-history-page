# 【S5-OPS-043】会员空间平台 · 工作台运营辅助生成历史页

基于 React + TypeScript + TDesign 实现 `/workbench/ops/history` 运营辅助生成历史页，支持多维筛选、5 种任务状态与 6 种草稿状态标签、按状态与角色控制的操作列（「查看草稿」「取消」「重试失败分段」「重新生成」预填跳转）、空状态、分页及主管「我的 / 本 site 全部」视图切换。

## S5-GW 接口对接说明

- 生成历史列表接口：`GET /api/ops/generation-history?feature=&status=&from=&to=&scope=&page=&page_size=`
- 当前通过 `src/mock/opsHistoryMock.ts` 虚构数据桩驱动，后续可直接替换为实际网关与复核队列接口。

## 运行与测试方法

```bash
npm ci
npm test
npm run build
```

## 交付清单

- `src/pages/OpsHistoryPage.tsx`：历史页主组件与筛选/分页/操作逻辑
- `src/mock/opsHistoryMock.ts`、`src/types/opsHistory.ts`：虚构数据集与类型定义
- `src/pages/OpsHistoryPage.test.tsx`：4 项 Vitest 组件测试（`4 passed`）
- `docs/screenshots/list.png`、`docs/screenshots/empty.png`、`docs/screenshots/supervisor.png`：3 张页面截图

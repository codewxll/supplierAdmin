# 供应商信息管理模块（Ant Design Pro 版）

基于 Ant Design Pro（React + antd v5 + umi）重构，UI 全面升级为 Pro 设计语言：
浅色 ProLayout 侧边栏、独立筛选卡片、antd Tag 语义色、右侧滑出详情抽屉。

## 本地独立运行

本仓库已附带 Vite 运行壳，可直接启动查看效果：

```bash
npm install
npm run dev
```

浏览器打开 http://127.0.0.1:3000/ 。生产构建使用 `npm run build`。

## 文件结构
```
src/
├── pages/Supplier/List.jsx    # 列表页（组合筛选 + Table + 详情抽屉）
├── services/supplier.ts       # 接口层（USE_MOCK 开关，可无缝切后端）
mock/
└── supplierData.ts            # 28 条演示数据
```

## 接入步骤（Ant Design Pro / umi 项目）

### 1. 拷贝文件
将 `src/` 与 `mock/` 下文件复制到 Pro 项目对应目录。

### 2. 注册路由（config/routes.ts）
```ts
{
  path: '/supplier',
  name: '供应商管理',
  icon: 'Truck',            // @ant-design/icons 图标名
  routes: [
    { path: '/supplier', redirect: '/supplier/list' },
    { path: '/supplier/list', name: '供应商列表', component: './Supplier/List' },
  ],
},
```

### 3. 登录权限
Ant Design Pro 自带登录页与权限插件（@umijs/plugin-access）：
- mock 账号沿用：admin / 123456（admin 角色）、zhangmin、liqiang / 123456（member）
- `access.ts` 中定义 `canSeeAllSuppliers: currentUser.role === 'admin'`，
  成员角色由后端 list 接口按 createdBy 过滤

### 4. 启动
```bash
npm i && npm start
```

## 对接真实后端
修改 `src/services/supplier.ts` 中 `USE_MOCK = false`，
后端实现 `GET /api/supplier/list`（7 个查询参数 + current/pageSize）与
`GET /api/supplier/:id`，返回 `{ data, total, success }` 即可，前端零改动。

## 筛选参数说明
| 参数 | 匹配方式 |
|---|---|
| name / contact | 模糊匹配 |
| quality / priceLevel / status | 精确匹配 |
| dateFrom / dateTo | createdAt 按日期范围比较 |

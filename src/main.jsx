// 本地独立运行入口：用 Vite 托管原有的供应商列表组件
import React from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import 'antd/dist/reset.css'
import SupplierList from '@/pages/Supplier/List'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN}>
      <SupplierList />
    </ConfigProvider>
  </React.StrictMode>
)

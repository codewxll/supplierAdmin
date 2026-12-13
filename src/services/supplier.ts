// src/services/supplier.ts（或 .js）
// 对接真实后端时删除 mock 部分，直接调用 request
import request from 'umi-request'
import mockData from '../../mock/supplierData'

// ---------- 组合筛选（7 条件 AND）----------
function applyFilters(list, params) {
  const { name, contact, quality, priceLevel, status, dateFrom, dateTo, createdBy } = params
  return list.filter(i =>
    (!name || i.name.includes(name)) &&
    (!contact || i.contact.includes(contact)) &&
    (!quality || i.quality === quality) &&
    (!priceLevel || i.priceLevel === priceLevel) &&
    (!status || i.status === status) &&
    (!dateFrom || i.createdAt.slice(0, 10) >= dateFrom) &&
    (!dateTo || i.createdAt.slice(0, 10) <= dateTo) &&
    (!createdBy || i.createdBy === createdBy)
  )
}

// 本地 mock 开关：接入后端后改为 false
const USE_MOCK = true

export async function querySupplierList(params) {
  if (USE_MOCK) {
    const { current = 1, pageSize = 10 } = params
    const list = applyFilters(mockData, params)
    return new Promise(resolve =>
      setTimeout(() => resolve({
        data: list.slice((current - 1) * pageSize, current * pageSize),
        total: list.length,
        success: true
      }), 200)
    )
  }
  return request('/api/supplier/list', { params })
}

export async function querySupplierDetail(id) {
  if (USE_MOCK) {
    return new Promise(resolve =>
      setTimeout(() => resolve({ data: mockData.find(i => i.id === id), success: true }), 150)
    )
  }
  return request(`/api/supplier/${id}`)
}

export const QUALITY_OPTIONS = ['高', '中', '低']
export const PRICE_OPTIONS = ['高', '适中', '低']
export const STATUS_OPTIONS = ['合作中', '待评估', '已暂停']

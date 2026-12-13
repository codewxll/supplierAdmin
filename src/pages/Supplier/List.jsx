// src/pages/Supplier/List.jsx
// Ant Design Pro 风格供应商列表页（antd Table + 组合筛选 + 详情抽屉）
import React, { useState, useEffect, useRef } from 'react'
import {
  Table, Tag, Button, Input, Select, DatePicker, Drawer, Descriptions,
  Space, Card, Form, message
} from 'antd'
import { SearchOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons'
import { querySupplierList, querySupplierDetail } from '@/services/supplier'
import { useAuth } from '@/context/AuthContext'

const { RangePicker } = DatePicker
const { Option } = Select

const QUALITY_COLOR = { '高': 'green', '中': 'orange', '低': 'red' }
const PRICE_COLOR = { '高': 'red', '适中': 'blue', '低': 'default' }
const STATUS_COLOR = { '合作中': 'success', '待评估': 'warning', '已暂停': 'default' }

export default function SupplierList() {
  const { user } = useAuth()
  const isMember = user?.role === 'member'
  const [form] = Form.useForm()
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState({ current: 1, pageSize: 10 })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [detail, setDetail] = useState({})
  const detailRef = useRef({})

  const fetchData = async (params) => {
    setLoading(true)
    try {
      const res = await querySupplierList(params)
      setData(res.data)
      setTotal(res.total)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData({ ...query, createdBy: isMember ? user.createdBy : undefined })
  }, [query, isMember, user])

  const onSearch = () => {
    const values = form.getFieldsValue()
    const [dateFrom, dateTo] = values.dateRange || []
    setQuery({
      ...query,
      current: 1,
      name: values.name || '',
      contact: values.contact || '',
      quality: values.quality || '',
      priceLevel: values.priceLevel || '',
      status: values.status || '',
      dateFrom: dateFrom ? dateFrom.format('YYYY-MM-DD') : '',
      dateTo: dateTo ? dateTo.format('YYYY-MM-DD') : ''
    })
  }

  const onReset = () => {
    form.resetFields()
    setQuery({ current: 1, pageSize: query.pageSize })
  }

  const openDetail = async (record) => {
    const res = await querySupplierDetail(record.id)
    detailRef.current = res.data
    setDetail(res.data)
    setDrawerOpen(true)
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    { title: '供应商名称', dataIndex: 'name', width: 190, ellipsis: true },
    { title: '联系人', dataIndex: 'contact', width: 90 },
    { title: '联系方式', dataIndex: 'phone', width: 130 },
    { title: '主营业务', dataIndex: 'business', width: 150, ellipsis: true },
    {
      title: '日产能', width: 110,
      render: (_, r) => `${r.dailyCapacity} ${r.capacityUnit}`
    },
    { title: '设备', width: 80, render: (_, r) => `${r.deviceCount} 台` },
    {
      title: '质量', dataIndex: 'quality', width: 80, align: 'center',
      render: (q) => <Tag color={QUALITY_COLOR[q]}>{q}</Tag>
    },
    {
      title: '价格', dataIndex: 'priceLevel', width: 85, align: 'center',
      render: (p) => <Tag color={PRICE_COLOR[p]}>{p}</Tag>
    },
    {
      title: '状态', dataIndex: 'status', width: 90, align: 'center',
      render: (s) => <Tag color={STATUS_COLOR[s]}>{s}</Tag>
    },
    { title: '录入人', dataIndex: 'createdBy', width: 90 },
    { title: '录入时间', dataIndex: 'createdAt', width: 155 },
    {
      title: '操作', width: 80, fixed: 'right',
      render: (_, record) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => openDetail(record)}>
          详情
        </Button>
      )
    }
  ]

  return (
    <div style={{ padding: 24 }}>
      {/* 筛选区 */}
      <Card style={{ marginBottom: 16 }} bordered={false}>
        <Form form={form} layout="inline" onFinish={onSearch}>
          <Form.Item name="name" label="供应商">
            <Input placeholder="名称关键字" style={{ width: 150 }} allowClear />
          </Form.Item>
          <Form.Item name="contact" label="联系人">
            <Input placeholder="姓名" style={{ width: 100 }} allowClear />
          </Form.Item>
          <Form.Item name="quality" label="质量">
            <Select placeholder="全部" style={{ width: 90 }} allowClear>
              {['高', '中', '低'].map(q => <Option key={q} value={q}>{q}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="priceLevel" label="价格">
            <Select placeholder="全部" style={{ width: 90 }} allowClear>
              {['高', '适中', '低'].map(p => <Option key={p} value={p}>{p}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="全部" style={{ width: 105 }} allowClear>
              {['合作中', '待评估', '已暂停'].map(s => <Option key={s} value={s}>{s}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="dateRange" label="录入时间">
            <RangePicker />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>查询</Button>
              <Button icon={<ReloadOutlined />} onClick={onReset}>重置</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 表格 */}
      <Card bordered={false} title={`供应商列表（共 ${total} 条）${isMember ? ' · 仅本人录入' : ''}`}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            current: query.current,
            pageSize: query.pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `共 ${t} 条`,
            onChange: (current, pageSize) => setQuery({ ...query, current, pageSize })
          }}
        />
      </Card>

      {/* 详情抽屉 */}
      <Drawer
        title={detail.name}
        width={560}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        extra={<Button onClick={() => setDrawerOpen(false)}>关闭</Button>}
      >
        <Descriptions title="基本信息" column={2} bordered size="small" style={{ marginBottom: 24 }}>
          <Descriptions.Item label="联系人">{detail.contact}</Descriptions.Item>
          <Descriptions.Item label="联系方式">{detail.phone}</Descriptions.Item>
          <Descriptions.Item label="录入人">{detail.createdBy}</Descriptions.Item>
          <Descriptions.Item label="录入时间">{detail.createdAt}</Descriptions.Item>
        </Descriptions>
        <Descriptions title="业务与产能" column={2} bordered size="small" style={{ marginBottom: 24 }}>
          <Descriptions.Item label="主营业务" span={2}>{detail.business}</Descriptions.Item>
          <Descriptions.Item label="日产能">{detail.dailyCapacity} {detail.capacityUnit}</Descriptions.Item>
          <Descriptions.Item label="设备数量">{detail.deviceCount} 台</Descriptions.Item>
        </Descriptions>
        <Descriptions title="综合评估" column={2} bordered size="small" style={{ marginBottom: 24 }}>
          <Descriptions.Item label="质量水平">
            <Tag color={QUALITY_COLOR[detail.quality]}>{detail.quality}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="价格水平">
            <Tag color={PRICE_COLOR[detail.priceLevel]}>{detail.priceLevel}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="合作状态">
            <Tag color={STATUS_COLOR[detail.status]}>{detail.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="评估结论" span={2}>
            <div style={{ color: '#389e0d' }}>优势：{detail.advantages}</div>
            <div style={{ color: '#cf1322', marginTop: 4 }}>劣势：{detail.disadvantages}</div>
          </Descriptions.Item>
        </Descriptions>
        <Descriptions title="其他信息" column={1} bordered size="small">
          <Descriptions.Item label="备注">{detail.remark || '—'}</Descriptions.Item>
        </Descriptions>
      </Drawer>
    </div>
  )
}

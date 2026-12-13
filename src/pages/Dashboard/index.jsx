import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button, Card, Col, List, Row, Space, Statistic, Tag, Typography,
} from 'antd'
import {
  ArrowRightOutlined, CheckCircleOutlined, ClockCircleOutlined,
  PauseCircleOutlined, ShopOutlined, TeamOutlined,
} from '@ant-design/icons'
import { useAuth } from '@/context/AuthContext'
import { querySupplierList } from '@/services/supplier'

const { Title, Text } = Typography

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(false)
  const isMember = user?.role === 'member'

  useEffect(() => {
    let active = true
    setLoading(true)
    querySupplierList({
      current: 1,
      pageSize: 1000,
      createdBy: isMember ? user.createdBy : undefined,
    }).then((res) => {
      if (active) setList(res.data)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [isMember, user])

  const stats = useMemo(() => ({
    total: list.length,
    active: list.filter((i) => i.status === '合作中').length,
    pending: list.filter((i) => i.status === '待评估').length,
    paused: list.filter((i) => i.status === '已暂停').length,
    highQuality: list.filter((i) => i.quality === '高').length,
  }), [list])

  const recent = useMemo(
    () => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [list]
  )

  const cards = [
    { title: isMember ? '我录入的供应商' : '供应商总数', value: stats.total, icon: <ShopOutlined />, color: '#1677ff' },
    { title: '合作中', value: stats.active, icon: <CheckCircleOutlined />, color: '#52c41a' },
    { title: '待评估', value: stats.pending, icon: <ClockCircleOutlined />, color: '#faad14' },
    { title: '已暂停', value: stats.paused, icon: <PauseCircleOutlined />, color: '#ff4d4f' },
  ]

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={3} style={{ marginBottom: 4 }}>你好，{user?.name}</Title>
            <Text type="secondary">
              欢迎使用供应商管理平台，当前视角：{isMember ? `仅本人录入（${user.createdBy}）` : '全部供应商'}
            </Text>
          </div>
          <Space>
            <Button type="primary" icon={<ShopOutlined />} onClick={() => navigate('/supplier/list')}>
              查看供应商
            </Button>
            <Button icon={<TeamOutlined />} onClick={() => navigate('/profile')}>个人中心</Button>
          </Space>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        {cards.map((item) => (
          <Col xs={24} sm={12} lg={6} key={item.title}>
            <Card bordered={false} loading={loading}>
              <Statistic title={item.title} value={item.value}
                prefix={<span style={{ color: item.color, marginRight: 6 }}>{item.icon}</span>}
                valueStyle={{ color: item.color }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card bordered={false} title="最近录入" extra={
            <Button type="link" size="small" onClick={() => navigate('/supplier/list')}>
              全部 <ArrowRightOutlined />
            </Button>
          }>
            <List loading={loading} dataSource={recent} locale={{ emptyText: '暂无数据' }}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta title={<span>{item.name}</span>}
                    description={`${item.contact} · ${item.business} · ${item.createdAt}`} />
                  <Tag color={{ '合作中': 'success', '待评估': 'warning', '已暂停': 'default' }[item.status]}>
                    {item.status}
                  </Tag>
                </List.Item>
              )} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card bordered={false} title="质量概览">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
              <Text type="secondary">高质量供应商</Text>
              <Title level={2} style={{ margin: 0, color: '#52c41a' }}>{stats.highQuality}</Title>
              <Text type="secondary">/ {stats.total}</Text>
            </div>
            <Text type="secondary">占当前视角全部供应商的{' '}
              {stats.total ? Math.round((stats.highQuality / stats.total) * 100) : 0}%</Text>
            <div style={{ marginTop: 24 }}>
              <Button block onClick={() => navigate('/supplier/list')}>进入供应商列表</Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

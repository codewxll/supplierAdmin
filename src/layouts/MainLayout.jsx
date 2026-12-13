import React, { useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Avatar, Badge, Breadcrumb, Button, Dropdown, Layout, Menu, Modal,
  Space, Tag, Tooltip, Typography,
} from 'antd'
import {
  BellOutlined, DashboardOutlined, LogoutOutlined, MenuFoldOutlined,
  MenuUnfoldOutlined, SafetyCertificateOutlined, ShopOutlined, UserOutlined,
} from '@ant-design/icons'
import { useAuth } from '@/context/AuthContext'

const { Header, Sider, Content, Footer } = Layout
const { Text } = Typography

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '工作台' },
  { key: '/supplier/list', icon: <ShopOutlined />, label: '供应商管理' },
  { key: '/profile', icon: <UserOutlined />, label: '个人中心' },
]

const breadcrumbMap = {
  '/dashboard': ['首页', '工作台'],
  '/supplier/list': ['供应商管理', '供应商列表'],
  '/profile': ['账户设置', '个人中心'],
}

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const breadcrumbItems = useMemo(
    () => (breadcrumbMap[location.pathname] || ['首页']).map((title) => ({ title })),
    [location.pathname]
  )

  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出登录？',
      content: '退出后需要重新输入账号密码才能访问管理后台。',
      okText: '确认退出',
      cancelText: '取消',
      onOk: () => {
        logout()
        navigate('/login', { replace: true })
      },
    })
  }

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ]

  const onUserMenuClick = ({ key }) => {
    if (key === 'profile') navigate('/profile')
    if (key === 'logout') handleLogout()
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" collapsible collapsed={collapsed} trigger={null} width={224} collapsedWidth={64}
        style={{ borderRight: '1px solid #f0f0f0' }}>
        <div className="app-logo">
          <SafetyCertificateOutlined className="app-logo-icon" />
          {!collapsed && <span className="app-logo-text">供应商管理平台</span>}
        </div>
        <Menu mode="inline" selectedKeys={[location.pathname]} items={menuItems}
          onClick={({ key }) => navigate(key)} style={{ borderInlineEnd: 'none' }} />
      </Sider>

      <Layout>
        <Header className="app-header">
          <div className="app-header-left">
            <Button type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)} aria-label="折叠菜单" />
            <Breadcrumb items={breadcrumbItems} style={{ marginLeft: 8 }} />
          </div>

          <Space size={16} className="app-header-right">
            <Tooltip title="消息通知">
              <Badge dot>
                <Button type="text" icon={<BellOutlined />} aria-label="消息通知"
                  onClick={() => navigate('/supplier/list')} />
              </Badge>
            </Tooltip>
            <Dropdown menu={{ items: userMenuItems, onClick: onUserMenuClick }} placement="bottomRight">
              <div className="app-user">
                <Avatar size={32} style={{ backgroundColor: user?.role === 'admin' ? '#1677ff' : '#52c41a' }}>
                  {user?.name?.slice(0, 1) || 'U'}
                </Avatar>
                <div className="app-user-info">
                  <Text strong style={{ lineHeight: 1.2 }}>{user?.name}</Text>
                  <Tag color={user?.role === 'admin' ? 'gold' : 'blue'} style={{ margin: 0, marginTop: 2, lineHeight: '16px' }}>
                    {user?.role === 'admin' ? '管理员' : '成员'}
                  </Tag>
                </div>
              </div>
            </Dropdown>
          </Space>
        </Header>

        <Content className="app-content">
          <Outlet />
        </Content>

        <Footer style={{ textAlign: 'center', color: '#999', padding: '16px 24px' }}>
          Supplier Admin · 供应商管理平台
        </Footer>
      </Layout>
    </Layout>
  )
}

import React, { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  Button, Card, Checkbox, Divider, Form, Input, Layout, Space, Typography, message,
} from 'antd'
import {
  LockOutlined, UserOutlined, SafetyCertificateOutlined, TeamOutlined,
} from '@ant-design/icons'
import { useAuth } from '@/context/AuthContext'
import { DEMO_ACCOUNTS } from '@/services/auth'

const { Title, Text, Paragraph } = Typography

export default function Login() {
  const { user, login, loggingIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form] = Form.useForm()
  const [remember, setRemember] = useState(true)
  const from = location.state?.from?.pathname || '/dashboard'

  if (user) return <Navigate to={from} replace />

  const onFinish = async (values) => {
    try {
      await login({ ...values, remember })
      message.success('登录成功')
      navigate(from, { replace: true })
    } catch (error) {
      message.error(error.message || '登录失败')
    }
  }

  const fillAccount = (account) => {
    form.setFieldsValue({ username: account.username, password: account.password })
  }

  return (
    <Layout className="login-page" style={{ minHeight: '100vh' }}>
      <div className="login-hero">
        <div style={{ maxWidth: 420 }}>
          <Space align="center" size={12}>
            <SafetyCertificateOutlined style={{ fontSize: 32, color: '#1677ff' }} />
            <Title level={2} style={{ margin: 0, color: '#fff' }}>供应商管理平台</Title>
          </Space>
          <Paragraph style={{ color: 'rgba(255,255,255,.75)', marginTop: 24, fontSize: 16 }}>
            统一管理供应商档案、资质评估与合作关系，让采购协同更高效。
          </Paragraph>
          <Space direction="vertical" size={16} style={{ marginTop: 40, color: 'rgba(255,255,255,.85)' }}>
            <span><TeamOutlined style={{ marginRight: 8 }} />28 家供应商档案集中管理</span>
            <span><SafetyCertificateOutlined style={{ marginRight: 8 }} />质量、价格、状态多维评估</span>
            <span><LockOutlined style={{ marginRight: 8 }} />角色权限隔离，数据安全可控</span>
          </Space>
        </div>
      </div>

      <div className="login-panel">
        <Card bordered={false} style={{ width: 420, maxWidth: '100%' }}>
          <Title level={3} style={{ marginBottom: 4 }}>欢迎回来</Title>
          <Text type="secondary">请输入账号和密码登录管理后台</Text>

          <Form form={form} layout="vertical" onFinish={onFinish} style={{ marginTop: 28 }} size="large"
            initialValues={{ username: 'admin', password: '123456' }}>
            <Form.Item name="username" label="账号" rules={[{ required: true, message: '请输入账号' }]}>
              <Input prefix={<UserOutlined />} placeholder="请输入账号" autoComplete="username" />
            </Form.Item>
            <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" autoComplete="current-password" />
            </Form.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)}>记住我</Checkbox>
              <Button type="link" size="small" onClick={() => message.info('演示环境请使用下方测试账号')}>
                忘记密码？
              </Button>
            </div>
            <Button type="primary" htmlType="submit" block loading={loggingIn}>登录</Button>
          </Form>

          <Divider plain style={{ color: '#999', fontSize: 12 }}>演示账号（点击自动填充）</Divider>
          <Space wrap size={8}>
            {DEMO_ACCOUNTS.map((account) => (
              <Button key={account.username} size="small" onClick={() => fillAccount(account)}>
                {account.username} / 123456
              </Button>
            ))}
          </Space>
          <Paragraph type="secondary" style={{ fontSize: 12, marginTop: 16, marginBottom: 0 }}>
            admin 可查看全部数据；zhangmin、liqiang 仅查看本人录入的供应商。
          </Paragraph>
        </Card>
      </div>
    </Layout>
  )
}

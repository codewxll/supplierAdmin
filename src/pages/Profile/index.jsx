import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Avatar, Button, Card, Col, Descriptions, Divider, Form, Input, Row, Space, Tag, Typography, message,
} from 'antd'
import { LogoutOutlined, SaveOutlined, UserOutlined } from '@ant-design/icons'
import { useAuth } from '@/context/AuthContext'

const { Title, Text } = Typography

export default function Profile() {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()
  const [form] = Form.useForm()

  const onFinish = (values) => {
    updateProfile(values)
    message.success('资料已更新')
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space size={20} align="center">
          <Avatar size={72} icon={<UserOutlined />}
            style={{ backgroundColor: user?.role === 'admin' ? '#1677ff' : '#52c41a', fontSize: 28 }}>
            {user?.name?.slice(0, 1)}
          </Avatar>
          <div>
            <Space align="center" size={12}>
              <Title level={3} style={{ margin: 0 }}>{user?.name}</Title>
              <Tag color={user?.role === 'admin' ? 'gold' : 'blue'}>
                {user?.role === 'admin' ? '管理员' : '成员'}
              </Tag>
            </Space>
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">{user?.title} · 账号 {user?.username}</Text>
            </div>
          </div>
        </Space>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card bordered={false} title="基本资料">
            <Form form={form} layout="vertical" onFinish={onFinish}
              initialValues={{ name: user?.name, title: user?.title }}>
              <Form.Item name="name" label="显示名称" rules={[{ required: true, message: '请输入显示名称' }]}>
                <Input placeholder="请输入显示名称" />
              </Form.Item>
              <Form.Item name="title" label="职位">
                <Input placeholder="请输入职位" />
              </Form.Item>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>保存修改</Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card bordered={false} title="账号信息">
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="登录账号">{user?.username}</Descriptions.Item>
              <Descriptions.Item label="角色">
                <Tag color={user?.role === 'admin' ? 'gold' : 'blue'}>
                  {user?.role === 'admin' ? '管理员' : '成员'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="数据范围">
                {user?.role === 'admin' ? '全部供应商' : `仅本人录入（${user?.createdBy}）`}
              </Descriptions.Item>
            </Descriptions>
            <Divider />
            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
              演示环境暂不支持修改密码。
            </Text>
            <Button danger icon={<LogoutOutlined />} onClick={handleLogout}>退出登录</Button>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

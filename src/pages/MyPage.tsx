import { Button, Card, Form, Input, Typography } from 'antd'
import { LockOutlined, MobileOutlined } from '@ant-design/icons'

export default function MyPage() {
  return (
    <div style={{ maxWidth: 420, margin: '0 auto' }}>
      <Card style={{ borderRadius: 24, padding: 32, textAlign: 'center', marginBottom: 24 }}>
        <Typography.Title level={3} style={{ marginBottom: 16 }}>
          用户登录
        </Typography.Title>
        <Typography.Text type="secondary">
          请输入手机号和验证码登录您的账户
        </Typography.Text>
      </Card>

      <Card style={{ borderRadius: 24, padding: 24 }}>
        <Form layout="vertical">
          <Form.Item
            label="手机号"
            name="phone"
            rules={[{ required: true, message: '请输入手机号' }]}
          >
            <Input prefix={<MobileOutlined />} placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item
            label="验证码"
            name="code"
            rules={[{ required: true, message: '请输入验证码' }]}
          >
            <Input prefix={<LockOutlined />} placeholder="请输入验证码" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" block size="large">
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

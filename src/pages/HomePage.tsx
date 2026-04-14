import { Card, Col, Row, Typography, Space, Divider } from 'antd'
import {
  HomeOutlined,
  QrcodeOutlined,
  ShoppingOutlined,
  CarOutlined,
  GlobalOutlined,
  GiftOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  CustomerServiceOutlined,
} from '@ant-design/icons'

const serviceItems = [
  { title: '雪具寄', desc: '回程低至9折', icon: <ShoppingOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
  { title: '批量寄', desc: '便捷寄多个快递', icon: <TeamOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
  { title: '同城急送', desc: '平均1小时送全城', icon: <CarOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
  { title: '寄港澳台', desc: '内地寄往港澳台', icon: <GlobalOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
  { title: '寄国际', desc: '内地寄国际快递', icon: <GlobalOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
  { title: '家庭账户', desc: '家庭互寄权益', icon: <HomeOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
  { title: '寄件咨询', desc: '马上获取服务建议', icon: <CustomerServiceOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
  { title: '我的权益', desc: '会员福利与优惠', icon: <GiftOutlined style={{ fontSize: 20, color: '#ff6b6b' }} /> },
]

export default function HomePage() {
  return (
    <div style={{ width: '100%' }}>
      <Card style={{ borderRadius: 20, overflow: 'hidden', marginBottom: 24 }} bodyStyle={{ padding: 0 }}>
        <div style={{ padding: 24, background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #ffecd2 100%)', color: '#fff' }}>
          <Typography.Title level={4} style={{ color: '#fff', marginBottom: 12 }}>
            曙光快递
          </Typography.Title>
          <Typography.Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>
            绿色物流 · 低碳出行 · 一站式寄件服务
          </Typography.Text>
        </div>
        <div style={{ padding: '20px 24px 24px', background: '#fff3f0' }}>
          <Row gutter={16}>
            <Col span={12}>
              <Card type="inner" style={{ borderRadius: 16, textAlign: 'center' }}>
                <HomeOutlined style={{ fontSize: 28, color: '#ff6b6b', marginBottom: 10 }} />
                <Typography.Title level={5}>寄快递</Typography.Title>
                <Typography.Text type="secondary">一小时取件</Typography.Text>
              </Card>
            </Col>
            <Col span={12}>
              <Card type="inner" style={{ borderRadius: 16, textAlign: 'center' }}>
                <QrcodeOutlined style={{ fontSize: 28, color: '#ffa500', marginBottom: 10 }} />
                <Typography.Title level={5}>扫码寄件</Typography.Title>
                <Typography.Text type="secondary">运单二维码</Typography.Text>
              </Card>
            </Col>
          </Row>
        </div>
      </Card>

      <Card style={{ borderRadius: 20, marginBottom: 24 }}>
        <Typography.Title level={5}>热门服务</Typography.Title>
        <Row gutter={[16, 16]}>
          {serviceItems.map((item) => (
            <Col xs={12} sm={12} md={8} lg={6} key={item.title}>
              <Card
                hoverable
                style={{ borderRadius: 16, minHeight: 120 }}
                bodyStyle={{ padding: 16 }}
              >
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: '#f5f8ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.icon}
                  </div>
                  <Typography.Text strong>{item.title}</Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {item.desc}
                  </Typography.Text>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Card style={{ borderRadius: 20 }} bodyStyle={{ padding: 24 }}>
        <Typography.Title level={5}>会员福利</Typography.Title>
        <Typography.Paragraph type="secondary">
          开通会员即可享受更多专属寄件折扣和曙光优惠券。
        </Typography.Paragraph>
        <Divider />
        <Row gutter={16}>
          <Col span={12}>
            <Card type="inner" style={{ borderRadius: 16, textAlign: 'center' }}>
              <GiftOutlined style={{ fontSize: 24, color: '#fa541c' }} />
              <Typography.Title level={5} style={{ marginTop: 12 }}>优惠券</Typography.Title>
              <Typography.Text type="secondary">首次关注送优惠</Typography.Text>
            </Card>
          </Col>
          <Col span={12}>
            <Card type="inner" style={{ borderRadius: 16, textAlign: 'center' }}>
              <EnvironmentOutlined style={{ fontSize: 24, color: '#52c41a' }} />
              <Typography.Title level={5} style={{ marginTop: 12 }}>服务咨询</Typography.Title>
              <Typography.Text type="secondary">在线客服快速解答</Typography.Text>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

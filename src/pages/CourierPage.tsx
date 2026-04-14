import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Space,
  Tag,
  Typography,
  message,
} from 'antd'
import type { Order } from '../mock'

const statusColor: Record<string, string> = {
  '待揽收': '#ff9a00',
  '中转中': '#ff6b6b',
  '派送中': '#ff8c69',
  '已签收': '#52c41a',
}

interface CourierPageProps {
  orders: Order[]
  onPickupOrder: (orderId: string) => void
  onSendOrder: (orderId: string) => void
  onSignOrder: (orderId: string, identityCode: string) => boolean
}

export default function CourierPage({ orders, onPickupOrder, onSendOrder, onSignOrder }: CourierPageProps) {
  const [visibleOrderId, setVisibleOrderId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [form] = Form.useForm()
  const [loadingPickup, setLoadingPickup] = useState<Record<string, boolean>>({})
  const safeOrders = orders ?? []

  const handlePickupOrder = async (orderId: string) => {
    setLoadingPickup(prev => ({ ...prev, [orderId]: true }))
    await new Promise(resolve => setTimeout(resolve, 1000))
    onPickupOrder(orderId)
    setLoadingPickup(prev => ({ ...prev, [orderId]: false }))
  }

  const taskOrders = useMemo(
    () => safeOrders.filter((order) => order.status !== '已签收'),
    [safeOrders],
  )

  const activeOrder = safeOrders.find((order) => order.id === visibleOrderId)

  const handleSignConfirm = async () => {
    if (!activeOrder) {
      return
    }
    const success = onSignOrder(activeOrder.id, code)
    if (success) {
      message.success('签收成功')
      setVisibleOrderId(null)
      setCode('')
      form.resetFields()
    } else {
      message.error('身份码校验失败，请重试')
    }
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card 
        title={<><span style={{ marginRight: '8px' }}>🚚</span>快递员工作台</>} 
        bordered
        extra={<Badge count={taskOrders.length} style={{ backgroundColor: '#ff6b6b' }} />}
      >
        {taskOrders?.length > 0 ? (
          <List
            itemLayout="vertical"
            dataSource={taskOrders ?? []}
            renderItem={(order) => (
              <List.Item
                key={order.id}
                actions={[
                  order.status === '待揽收' ? (
                    <Button type="primary" onClick={() => handlePickupOrder(order.id)} loading={loadingPickup[order.id]}>
                      揽收
                    </Button>
                  ) : order.status === '中转中' ? (
                    <Button type="default" onClick={() => onSendOrder(order.id)}>
                      派送
                    </Button>
                  ) : order.status === '派送中' ? (
                    <Button type="primary" danger onClick={() => setVisibleOrderId(order.id)}>
                      签收
                    </Button>
                  ) : null,
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <span>{order.recipient} / {order.address}</span>
                      <Badge color={statusColor[order.status]} text={order.status} />
                    </Space>
                  }
                  description={
                    <Space wrap>
                      <span>包裹重量：{order.weight}kg</span>
                      <span>速度：{order.speed}</span>
                      <span>费用：{order.fee}元</span>
                      {order.trackingNumber ? <Tag color="cyan">单号：{order.trackingNumber}</Tag> : <Tag>未分配单号</Tag>}
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty description="暂无任务" />
        )}
      </Card>

      <Card title="说明" bordered>
        <Typography.Paragraph>
          任务流转：下单后由快递员进行揽收，揽收后进入中转，随后派送，最后签收。
        </Typography.Paragraph>
      </Card>

      <Modal
        title="身份码校验"
        open={visibleOrderId !== null}
        onOk={handleSignConfirm}
        onCancel={() => setVisibleOrderId(null)}
        okText="确认签收"
      >
        <Form form={form} layout="vertical">
          <Form.Item label="请输入身份码" required>
            <Input value={code} onChange={(event) => setCode(event.target.value.trim())} placeholder="默认 123456" />
          </Form.Item>
          {activeOrder ? (
            <Typography.Text type="secondary">订单号：{activeOrder.id}</Typography.Text>
          ) : null}
        </Form>
      </Modal>
    </Space>
  )
}

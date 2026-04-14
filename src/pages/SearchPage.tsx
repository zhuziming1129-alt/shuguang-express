import { useMemo, useState } from 'react'
import { Card, Col, Empty, Input, List, Row, Space, Statistic, Tag, Tabs, Timeline, Typography } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import type { Order } from '../mock'

const statusColor: Record<string, string> = {
  '待揽收': 'orange',
  '中转中': 'blue',
  '派送中': 'purple',
  '已签收': 'green',
}

interface SearchPageProps {
  orders: Order[]
}

export default function SearchPage({ orders }: SearchPageProps) {
  const [query, setQuery] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState<string>('')
  const [orderTab, setOrderTab] = useState<'all' | 'sent' | 'pickup'>('all')

  const mySentOrders = useMemo(() => orders.filter((order) => order.orderType === 'sent'), [orders])
  const myPickupOrders = useMemo(() => orders.filter((order) => order.orderType === 'pickup'), [orders])
  const filteredOrders = useMemo(() => {
    if (orderTab === 'sent') return mySentOrders
    if (orderTab === 'pickup') return myPickupOrders
    return orders
  }, [orders, mySentOrders, myPickupOrders, orderTab])

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) ?? orders[0],
    [orders, selectedOrderId],
  )

  const queryResults = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase()
    if (!lowerQuery) return []
    return orders.filter((order) =>
      order.id.toLowerCase().includes(lowerQuery) ||
      (order.trackingNumber ?? '').toLowerCase().includes(lowerQuery) ||
      order.recipient.toLowerCase().includes(lowerQuery) ||
      order.address.toLowerCase().includes(lowerQuery),
    )
  }, [orders, query])

  return (
    <div>
      <Card style={{ marginBottom: 24, borderRadius: 20 }}>
        <Typography.Title level={4} style={{ marginBottom: 16 }}>
          查快递
        </Typography.Title>
        <Input
          placeholder="请输入运单号、订单号、收件人或地址"
          prefix={<SearchOutlined />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          allowClear
          size="large"
        />
      </Card>

      <Row gutter={24}>
        <Col xs={24} lg={12}>
          <Card style={{ marginBottom: 24, borderRadius: 20 }}>
            <Typography.Title level={5}>我的订单</Typography.Title>
            <Tabs activeKey={orderTab} onChange={(key) => setOrderTab(key as 'all' | 'sent' | 'pickup')} size="small">
              <Tabs.TabPane tab={`全部 (${orders.length})`} key="all" />
              <Tabs.TabPane tab={`我寄出的 (${mySentOrders.length})`} key="sent" />
              <Tabs.TabPane tab={`我代取的 (${myPickupOrders.length})`} key="pickup" />
            </Tabs>
            {filteredOrders.length > 0 ? (
              <List
                itemLayout="horizontal"
                dataSource={filteredOrders}
                renderItem={(order) => (
                  <List.Item onClick={() => setSelectedOrderId(order.id)} style={{ cursor: 'pointer' }}>
                    <List.Item.Meta
                      title={`${order.recipient} · ${order.address}`}
                      description={
                        <Space wrap>
                          <Tag color={statusColor[order.status]}>{order.status}</Tag>
                          <Tag color={order.orderType === 'sent' ? 'geekblue' : 'cyan'}>
                            {order.orderType === 'sent' ? '我寄出' : '我代取'}
                          </Tag>
                          <span>重量 {order.weight}kg</span>
                          <span>费用 {order.fee}元</span>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无订单" />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card style={{ marginBottom: 24, borderRadius: 20 }}>
            <Typography.Title level={5}>物流追踪详情</Typography.Title>
            {selectedOrder ? (
              <>
                <div style={{ marginBottom: 16, padding: 16, background: '#fff2ee', borderRadius: 8 }}>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Statistic title="订单号" value={selectedOrder.id} />
                    </Col>
                    <Col span={8}>
                      <Statistic title="运单号" value={selectedOrder.trackingNumber || '待分配'} />
                    </Col>
                    <Col span={8}>
                      <Statistic title="当前状态" value={selectedOrder.status} valueStyle={{ color: statusColor[selectedOrder.status] }} />
                    </Col>
                  </Row>
                </div>
                <Timeline mode="left">
                  {[...selectedOrder.tracking].reverse().map((event, index) => (
                    <Timeline.Item key={index} label={event.time} color={statusColor[event.status] || 'blue'}>
                      <div style={{ fontWeight: 500 }}>{event.location}</div>
                      <div style={{ color: '#666', fontSize: 14 }}>{event.handler}</div>
                      {event.remark ? <div style={{ color: '#999', fontSize: 13, marginTop: 4 }}>{event.remark}</div> : null}
                    </Timeline.Item>
                  ))}
                </Timeline>
              </>
            ) : (
              <Empty description="请选择订单查看物流追踪" />
            )}
          </Card>
        </Col>
      </Row>

      <Card style={{ borderRadius: 20 }}>
        <Typography.Title level={5}>查询结果</Typography.Title>
        {queryResults.length > 0 ? (
          <List
            itemLayout="vertical"
            dataSource={queryResults}
            renderItem={(order) => (
              <List.Item>
                <List.Item.Meta
                  title={<span>{order.recipient} · {order.address}</span>}
                  description={
                    <Space wrap>
                      <Tag color={statusColor[order.status]}>{order.status}</Tag>
                      <span>订单号：{order.id}</span>
                      <span>运单号：{order.trackingNumber ?? '未分配'}</span>
                    </Space>
                  }
                />
                <div style={{ marginTop: 8 }}>
                  <Typography.Text type="secondary">{order.createdAt}</Typography.Text>
                </div>
              </List.Item>
            )}
          />
        ) : (
          <Empty description={query ? '未找到匹配的快递' : '请输入查询条件'} />
        )}
      </Card>
    </div>
  )
}

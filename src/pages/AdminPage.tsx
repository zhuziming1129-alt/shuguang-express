import { useState } from 'react'
import { Badge, Button, Card, Drawer, Empty, Form, Input, List, Space, Table, Typography, message } from 'antd'
import type { Order, StationAssignment } from '../mock'

interface AdminPageProps {
  assignments: StationAssignment[]
  orders: Order[]
  onUpdateAssignments: (assignment: Omit<StationAssignment, 'key'>) => void
}

export default function AdminPage({ assignments, orders, onUpdateAssignments }: AdminPageProps) {
  const [form] = Form.useForm()
  const [selectedCourier, setSelectedCourier] = useState<string | null>(null)

  const dataSource = assignments.map(assignment => {
    const pendingCount = orders.filter(order => 
      order.courier === assignment.courier && (order.status === '待揽收' || order.status === '派送中')
    ).length
    return {
      ...assignment,
      pendingTasks: pendingCount,
    }
  })

  const columns = [
    { title: '网点', dataIndex: 'station', key: 'station' },
    { title: '快递员', dataIndex: 'courier', key: 'courier', render: (text: string) => <a onClick={() => setSelectedCourier(text)}>{text}</a> },
    { title: '负责线路', dataIndex: 'route', key: 'route' },
    { title: '待处理任务数', dataIndex: 'pendingTasks', key: 'pendingTasks', render: (count: number) => <Badge count={count} /> },
  ]

  const handleFinish = (values: { station: string; courier: string; route: string }) => {
    onUpdateAssignments(values)
    message.success('网点调度已更新')
    form.resetFields()
  }

  return (
    <>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card 
        title={<><span style={{ marginRight: '8px' }}>🏢</span>网点管理中心</>} 
        bordered
        style={{ marginBottom: '24px' }}
      >
        <Typography.Paragraph type="secondary">
          实时监控网点运营情况，管理快递员任务分配，确保高效物流配送。
        </Typography.Paragraph>
        {dataSource.length > 0 ? (
          <Table dataSource={dataSource} columns={columns} rowKey="key" pagination={false} />
        ) : (
          <Empty 
            description="暂无调度信息" 
            image={<span style={{ fontSize: '48px' }}>🏢</span>}
          />
        )}
      </Card>

      <Card title="新增人员调度" bordered>
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item name="station" label="网点" rules={[{ required: true, message: '请输入网点名称' }]}>
            <Input placeholder="例如：上海浦东网点" />
          </Form.Item>

          <Form.Item name="courier" label="快递员" rules={[{ required: true, message: '请输入快递员姓名' }]}>
            <Input placeholder="例如：王师傅" />
          </Form.Item>

          <Form.Item name="route" label="负责线路" rules={[{ required: true, message: '请输入负责线路' }]}>
            <Input placeholder="例如：浦东-青浦-松江" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              添加调度关系
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </Space>

    <Drawer
      title={`${selectedCourier} 的任务明细`}
      open={selectedCourier !== null}
      onClose={() => setSelectedCourier(null)}
      width={600}
    >
      <List
        itemLayout="horizontal"
        dataSource={orders.filter(order => order.courier === selectedCourier)}
        renderItem={(order) => (
          <List.Item>
            <List.Item.Meta
              title={`订单 ${order.id} - ${order.recipient}`}
              description={`状态: ${order.status} | 重量: ${order.weight}kg | 费用: ${order.fee}元`}
            />
          </List.Item>
        )}
      />
    </Drawer>
    </>
  )
}

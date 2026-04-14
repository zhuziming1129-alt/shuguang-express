import { useState } from 'react'
import 'antd/dist/reset.css'
import { Layout, Menu, Typography, ConfigProvider, Tabs, message } from 'antd'
import { HomeOutlined, SearchOutlined, UserOutlined, TruckOutlined, SettingOutlined, IdcardOutlined } from '@ant-design/icons'
import type { Order, StationAssignment } from './mock'
import { initialAssignments, initialOrders } from './mock'
import HomePage from './pages/HomePage'
import SearchPage from './pages/SearchPage'
import UserPage from './pages/UserPage'
import CourierPage from './pages/CourierPage'
import AdminPage from './pages/AdminPage'
import MyPage from './pages/MyPage'
import './App.css'

const { Header, Sider, Content } = Layout

function formatTime() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

function App() {
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [assignments, setAssignments] = useState<StationAssignment[]>(initialAssignments)
  const [ratingOrderId, setRatingOrderId] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<string>('home')

  const getPrimaryColor = () => {
    // 统一使用曙光暖色主题
    return '#ff6b6b'
  }

  const handleCreateOrder = (payload: Omit<Order, 'id' | 'createdAt' | 'tracking'> & { recipient: string; address: string }) => {
    const newOrder: Order = {
      ...payload,
      orderType: payload.orderType || 'sent',
      id: `ORD${Date.now()}`,
      createdAt: formatTime(),
      trackingNumber: undefined,
      tracking: [
        {
          time: formatTime(),
          location: '用户下单',
          handler: '系统',
          status: '待揽收',
          remark: '等待快递员揽收',
        },
      ],
    }
    setOrders((prev) => [newOrder, ...prev])
    message.success('寄件下单成功，已进入待揽收状态')
  }

  const handlePickupOrder = (orderId: string) => {
    const couriers = assignments.map(a => a.courier)
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: '中转中',
              trackingNumber: order.trackingNumber ?? `YT${Math.floor(100000 + Math.random() * 900000)}`,
              courier: couriers[Math.floor(Math.random() * couriers.length)] || '默认快递员',
              tracking: [
                ...order.tracking,
                {
                  time: formatTime(),
                  location: '网点揽收',
                  handler: '快递员',
                  status: '中转中',
                  remark: '快递员已揽收，准备中转',
                },
              ],
            }
          : order,
      ),
    )
    message.success('已揽收并分配单号，进入中转流程')
  }

  const handleSendOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: '派送中',
              tracking: [
                ...order.tracking,
                {
                  time: formatTime(),
                  location: '开始派送',
                  handler: '快递员',
                  status: '派送中',
                  remark: '包裹已离开中转网点',
                },
              ],
            }
          : order,
      ),
    )
    message.success('已进入派送阶段')
  }

  const handleSignOrder = (orderId: string, identityCode: string) => {
    const targetOrder = orders.find((order) => order.id === orderId)
    if (!targetOrder) {
      return false
    }
    if (targetOrder.identityCode !== identityCode) {
      return false
    }
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: '已签收',
              tracking: [
                ...order.tracking,
                {
                  time: formatTime(),
                  location: '客户签收',
                  handler: '快递员',
                  status: '已签收',
                  remark: '身份码校验通过，完成签收',
                },
              ],
            }
          : order,
      ),
    )
    setRatingOrderId(orderId)
    return true
  }

  const handleUpdateAssignments = (payload: Omit<StationAssignment, 'key'>) => {
    setAssignments((prev) => [
      ...prev,
      {
        key: `${prev.length + 1}-${Date.now()}`,
        ...payload,
      },
    ])
  }

  const handleRateOrder = (orderId: string, rating: number, comment: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              rating,
              comment,
            }
          : order,
      ),
    )
    setRatingOrderId(null)
    message.success('评价提交成功')
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: getPrimaryColor(),
        },
      }}
    >
      <Layout style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #ffd4d4 0%, #ffc0c7 100%)' }}>
        <Sider collapsible style={{ background: 'linear-gradient(180deg, #ce3244 0%, #b82d3e 100%)' }}>
          <div style={{ padding: '18px 16px', margin: 16, background: 'rgba(255, 255, 255, 0.12)', borderRadius: 12, textAlign: 'center' }}>
            <Typography.Title style={{ color: '#fff', margin: 0, fontSize: 16, lineHeight: '24px' }} level={5}>
              曙光快递
            </Typography.Title>
            <Typography.Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>
              智能物流管理平台
            </Typography.Text>
          </div>
          <Menu
            theme="light"
            mode="inline"
            selectedKeys={[currentPage]}
            onClick={(e) => setCurrentPage(e.key)}
            style={{ background: 'transparent' }}
            items={[
              {
                key: 'home',
                icon: <HomeOutlined />,
                label: '首页',
              },
              {
                key: 'search',
                icon: <SearchOutlined />,
                label: '查快递',
              },
              {
                key: 'user',
                icon: <UserOutlined />,
                label: '用户端',
              },
              {
                key: 'courier',
                icon: <TruckOutlined />,
                label: '快递员端',
              },
              {
                key: 'admin',
                icon: <SettingOutlined />,
                label: '网点端',
              },
              {
                key: 'mine',
                icon: <IdcardOutlined />,
                label: '我的',
              },
            ]}
          />
        </Sider>
        <Layout>
          <Header style={{ 
            background: 'linear-gradient(135deg, #f64f5b 0%, #ff816f 100%)', 
            padding: '0 24px',
            boxShadow: '0 2px 12px rgba(255, 106, 106, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <TruckOutlined style={{ fontSize: '24px', color: '#fff', marginRight: '12px' }} />
              <Typography.Title style={{ color: '#fff', margin: 0, fontSize: '20px', fontWeight: '600' }} level={4}>
                曙光快递
              </Typography.Title>
            </div>
            <div style={{ color: '#fff', fontSize: '14px' }}>
              快速 · 可靠 · 便捷
            </div>
          </Header>
          <Content style={{ 
            padding: '24px', 
            maxWidth: 1200, 
            margin: '0 auto', 
            width: '100%', 
            backgroundColor: '#fff7f6',
            minHeight: 'calc(100vh - 64px)',
            borderRadius: '24px',
            border: '1px solid rgba(255, 145, 145, 0.18)',
            boxShadow: '0 14px 40px rgba(221, 68, 84, 0.08)'
          }}>
            <div style={{ marginBottom: '24px', textAlign: 'center' }}>
              <Typography.Title level={2} style={{ marginBottom: '8px', color: '#ff6b6b' }}>
                欢迎使用曙光快递
              </Typography.Title>
              <Typography.Text type="secondary">
                专业的快递物流解决方案，为您提供全方位的快递服务
              </Typography.Text>
            </div>
            <Tabs
              activeKey={currentPage}
              onChange={setCurrentPage}
              items={[
                { key: 'home', label: '首页' },
                { key: 'search', label: '查快递' },
                { key: 'user', label: '📦 用户寄件' },
                { key: 'courier', label: '🚚 快递员工作台' },
                { key: 'admin', label: '🏢 网点管理' },
                { key: 'mine', label: '👤 我的' },
              ]}
              style={{ marginBottom: 16 }}
              size="large"
            />
            {currentPage === 'home' && <HomePage />}
            {currentPage === 'search' && <SearchPage orders={orders} />}
            {currentPage === 'user' && (
              <UserPage onCreateOrder={handleCreateOrder} ratingOrderId={ratingOrderId} onRateOrder={handleRateOrder} />
            )}
            {currentPage === 'courier' && (
              <CourierPage
                orders={orders}
                onPickupOrder={handlePickupOrder}
                onSendOrder={handleSendOrder}
                onSignOrder={handleSignOrder}
              />
            )}
            {currentPage === 'admin' && (
              <AdminPage assignments={assignments} orders={orders} onUpdateAssignments={handleUpdateAssignments} />
            )}
            {currentPage === 'mine' && <MyPage />}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  )
}

export default App

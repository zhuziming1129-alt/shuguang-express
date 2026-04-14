export type OrderStatus = '待揽收' | '中转中' | '派送中' | '已签收'

export interface TrackingEvent {
  time: string
  location: string
  handler: string
  status: string
  remark?: string
}

export interface Order {
  id: string
  recipient: string
  address: string
  weight: number
  speed: '标准' | '加急' | '特快'
  fee: number
  status: OrderStatus
  createdAt: string
  trackingNumber?: string
  identityCode: string
  tracking: TrackingEvent[]
  orderType: 'sent' | 'pickup'
  rating?: number
  comment?: string
  courier?: string
}

export interface StationAssignment {
  key: string
  station: string
  courier: string
  route: string
}

export const deliverySpeeds = [
  { label: '标准', value: '标准', multiplier: 1 },
  { label: '加急', value: '加急', multiplier: 1.5 },
  { label: '特快', value: '特快', multiplier: 2 },
]

export const initialOrders: Order[] = [
  {
    id: '00010001',
    recipient: '张三',
    address: '上海市浦东新区世纪大道100号',
    weight: 2.5,
    speed: '标准',
    fee: 20,
    status: '待揽收',
    createdAt: '2026-04-12 09:30',
    identityCode: '123456',
    orderType: 'sent',
    tracking: [
      {
        time: '2026-04-12 09:30',
        location: '用户下单',
        handler: '系统',
        status: '待揽收',
        remark: '订单已生成，等待揽收',
      },
    ],
  },
  {
    id: '00010002',
    recipient: '李四',
    address: '北京市朝阳区建国路88号',
    weight: 1.2,
    speed: '加急',
    fee: 18,
    status: '中转中',
    createdAt: '2026-04-13 14:20',
    identityCode: '654321',
    orderType: 'pickup',
    tracking: [
      {
        time: '2026-04-13 14:20',
        location: '代取包裹',
        handler: '用户',
        status: '中转中',
        remark: '代取件开始处理',
      },
    ],
  },
]

export const initialAssignments: StationAssignment[] = [
  { key: '1', station: '上海浦东网点', courier: '王师傅', route: '浦东-青浦-松江' },
  { key: '2', station: '北京朝阳网点', courier: '李师傅', route: '朝阳-顺义-通州' },
]

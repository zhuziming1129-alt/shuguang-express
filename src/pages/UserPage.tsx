import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Rate,
  Row,
  Select,
  Space,
  Statistic,
  Typography,
} from 'antd'
import type { Order } from '../mock'
import { deliverySpeeds } from '../mock'

interface UserPageProps {
  onCreateOrder: (payload: Omit<Order, 'id' | 'createdAt' | 'tracking'> & { recipient: string; address: string }) => void
  ratingOrderId: string | null
  onRateOrder: (orderId: string, rating: number, comment: string) => void
}

const formatFee = (weight: number, speed: string) => {
  let fee = 10 // 基础运费
  if (speed === '特快') {
    fee += 5
  }
  if (weight > 1) {
    fee += Math.floor(weight - 1) * 2 // 每超1kg增加2元
  }
  return fee
}

export default function UserPage({ onCreateOrder, ratingOrderId, onRateOrder }: UserPageProps) {
  const [form] = Form.useForm()
  const [fee, setFee] = useState<number>(0)
  const [rating, setRating] = useState<number>(0)
  const [comment, setComment] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [pasteText, setPasteText] = useState<string>('')
  const [recognizedName, setRecognizedName] = useState<string>('')
  const [recognizedPhone, setRecognizedPhone] = useState<string>('')
  const [highlightFields, setHighlightFields] = useState<{ [key: string]: boolean }>({})

  const parseShipmentInfo = (text: string) => {
    // 智能清理：过滤特殊字符
    const cleanedText = text.replace(/[，,。；;\/\n\r]/g, ' ').trim()

    // 电话识别：全局正则，取第一个
    const phoneMatches = cleanedText.match(/(1[3-9]\d{9})/g)
    const phone = phoneMatches ? phoneMatches[0] : null

    // 地址识别：预设关键字列表，找最长的包含关键词的片段
    const addressKeywords = ['省', '自治区', '市', '区', '县', '镇', '街道', '路', '号', '大道', '小区', '村', '乡']
    let address = null
    let maxLength = 0
    const words = cleanedText.split(/\s+/)
    for (let i = 0; i < words.length; i++) {
      for (let j = i + 1; j <= words.length; j++) {
        const segment = words.slice(i, j).join('')
        const hasKeyword = addressKeywords.some(keyword => segment.includes(keyword))
        if (hasKeyword && segment.length > maxLength) {
          address = segment
          maxLength = segment.length
        }
      }
    }

    // 姓名识别：剔除电话和地址后，找2-4个中文字符
    let nameText = cleanedText
    if (phone) nameText = nameText.replace(phone, '')
    if (address) nameText = nameText.replace(address, '')
    const nameMatches = nameText.match(/[\u4e00-\u9fa5]{2,4}/g)
    const name = nameMatches ? nameMatches[0] : null

    return { name, phone, address, nameMatches: nameMatches || [] }
  }

  const handleTextChange = (value: string) => {
    setPasteText(value)
    if (value.trim()) {
      const { name, phone, address } = parseShipmentInfo(value)
      const updates: any = {}
      if (name) updates.recipient = name
      if (address) updates.address = address

      if (Object.keys(updates).length > 0) {
        form.setFieldsValue(updates)
        setRecognizedName(name || '')
        setRecognizedPhone(phone || '')
        // 高亮反馈
        setHighlightFields(updates)
        setTimeout(() => setHighlightFields({}), 1000) // 1秒后取消高亮
        // 触发运费计算
        const currentValues = form.getFieldsValue()
        const newFee = formatFee(currentValues.weight ?? 1, currentValues.speed ?? '标准')
        setFee(newFee)
      } else {
        setRecognizedName('')
        setRecognizedPhone('')
      }
    } else {
      setRecognizedName('')
      setRecognizedPhone('')
    }
  }

  return (
    <>
      <Row gutter={24} style={{ width: '100%' }}>
        <Col xs={24} lg={10}>
          <Card 
            title={<><span style={{ marginRight: '8px' }}>📦</span>快速寄件</>} 
            bordered
            style={{ marginBottom: '24px' }}
          >
            <Alert
              message="智能寄件助手"
              description="粘贴物流信息，系统自动识别并填写表单，快速完成寄件。"
              type="info"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <Form
            form={form}
            layout="vertical"
            initialValues={{ speed: '标准', weight: 1 }}
            onValuesChange={(_, allValues) => {
              setFee(formatFee(allValues.weight ?? 0, allValues.speed ?? '标准'))
            }}
            onFinish={async (values) => {
              setLoading(true)
              await new Promise(resolve => setTimeout(resolve, 1000))
              onCreateOrder({
                recipient: values.recipient,
                address: values.address,
                weight: values.weight,
                speed: values.speed,
                fee: formatFee(values.weight, values.speed),
                status: '待揽收',
                identityCode: '123456',
                orderType: 'sent',
              })
              form.resetFields()
              setPasteText('')
              setRecognizedName('')
              setRecognizedPhone('')
              setFee(0)
              setLoading(false)
            }}
          >
            <Form.Item label="智能物流助手">
              <Input.TextArea
                value={pasteText}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="粘贴整段文字，系统自动识别姓名、电话、地址（顺序不限）"
                rows={4}
              />
              <Button type="primary" onClick={() => handleTextChange(pasteText)} style={{ marginTop: 8 }}>
                智能识别
              </Button>
              {(recognizedName || recognizedPhone) && (
                <Typography.Text type="secondary" style={{ fontSize: '12px', marginTop: 4 }}>
                  已成功识别——{recognizedName ? `姓名：${recognizedName}` : ''}{recognizedName && recognizedPhone ? ' | ' : ''}{recognizedPhone ? `电话：${recognizedPhone}` : ''}
                </Typography.Text>
              )}
              {parseShipmentInfo(pasteText).nameMatches.length > 1 && (
                <Typography.Text type="warning" style={{ fontSize: '12px', marginTop: 4 }}>
                  检测到多个可能姓名，已选择第一个
                </Typography.Text>
              )}
            </Form.Item>
            <Form.Item
              name="recipient"
              label="收件人"
              rules={[{ required: true, message: '请输入收件人姓名' }]}
            >
              <Input placeholder="例如：张三" className={highlightFields.recipient ? 'highlight-field' : ''} />
            </Form.Item>

            <Form.Item
              name="address"
              label="收件地址"
              rules={[{ required: true, message: '请输入收件地址' }]}
            >
              <Input placeholder="例如：上海市浦东新区" className={highlightFields.address ? 'highlight-field' : ''} />
            </Form.Item>

            <Form.Item
              name="weight"
              label="包裹重量（kg）"
              rules={[{ required: true, message: '请输入重量' }]}
            >
              <InputNumber min={0.1} step={0.1} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="speed" label="选择速度">
              <Select options={deliverySpeeds} />
            </Form.Item>

            <Form.Item label="实时运费计算">
              <Statistic value={fee} suffix="元" />
            </Form.Item>

            <Alert message={`实时运费预览：${fee} 元`} type="info" showIcon style={{ marginBottom: 16 }} />

            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={loading}>
                立即下单
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Col>
      </Row>

      <Modal
        title="服务质量反馈"
        open={ratingOrderId !== null}
        onOk={() => {
          if (ratingOrderId) {
            onRateOrder(ratingOrderId, rating, comment)
            setRating(0)
            setComment('')
          }
        }}
        onCancel={() => {
          // 用户必须提交评价才能关闭
        }}
        okText="提交评价"
        cancelText="稍后评价"
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Typography.Text>请为本次服务评分：</Typography.Text>
            <Rate value={rating} onChange={setRating} />
          </div>
          <div>
            <Typography.Text>留言（可选）：</Typography.Text>
            <Input.TextArea
              value={comment}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
              placeholder="请留下您的宝贵意见..."
              rows={4}
            />
          </div>
        </Space>
      </Modal>
    </>
  )
}

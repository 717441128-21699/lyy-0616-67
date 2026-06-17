## 1. 架构设计

本系统采用前后端分离的全栈架构，前端React负责用户交互与页面渲染，后端Express提供RESTful API服务，数据存储采用内存数据库+持久化JSON文件方案（便于演示部署）。虚拟展厅使用Panolens.js实现全景图浏览。

```mermaid
graph TB
    subgraph "用户端"
        U1["观众浏览器"]
        U2["核验员手机端"]
        U3["策展方后台"]
    end
    
    subgraph "前端层 React 18"
        F1["React Router 路由管理"]
        F2["Zustand 全局状态"]
        F3["Tailwind CSS 样式系统"]
        F4["Lucide 图标库"]
        F5["Panolens 虚拟展厅"]
        F6["QRCode 二维码组件"]
    end
    
    subgraph "后端层 Express 4"
        B1["展览管理模块"]
        B2["票务订单模块"]
        B3["展品导览模块"]
        B4["核验统计模块"]
        B5["问卷反馈模块"]
    end
    
    subgraph "数据层"
        D1["Mock Data JSON"]
        D2["内存数据存储"]
        D3["文件持久化"]
    end
    
    U1 --> F1
    U2 --> F1
    U3 --> F1
    F1 --> F2
    F2 --> B1 & B2 & B3 & B4 & B5
    B1 & B2 & B3 & B4 & B5 --> D2
    D2 --> D1
    D2 --> D3
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite@6
- **路由管理**：react-router-dom@6
- **状态管理**：zustand@4
- **样式方案**：tailwindcss@3 + postcss + autoprefixer
- **图标组件**：lucide-react
- **二维码生成**：qrcode.react
- **虚拟展厅**：panolens + three
- **图表可视化**：recharts
- **后端服务**：Express@4 + TypeScript
- **CORS处理**：cors中间件
- **数据库方案**：演示阶段使用内存存储 + JSON文件持久化，无需额外安装数据库
- **初始化工具**：`vite-init` 官方脚手架，选择 `react-express-ts` 模板

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|---------|---------|------|
| `/` | 首页展览大厅 | 精选推荐+展览列表 |
| `/exhibitions` | 展览列表页 | 筛选、搜索、分类浏览 |
| `/exhibition/:id` | 展览详情页 | 详情、余票、展品展示 |
| `/exhibition/:id/tickets` | 购票页面 | 票种选择、时段、下单 |
| `/exhibition/:id/virtual` | 虚拟展厅 | 全景图在线浏览 |
| `/my-tickets` | 我的电子票 | 票证列表、二维码 |
| `/ticket/:id` | 电子票详情 | 单票详细、扫码核验页 |
| `/guide/:exhibitId` | 数字导览页 | 展品详情、音频播放 |
| `/survey/:exhibitionId` | 问卷调查页 | 观众反馈填写 |
| `/admin/login` | 策展方登录 | 管理员登录入口 |
| `/admin/dashboard` | 后台仪表板 | 数据概览、快捷入口 |
| `/admin/exhibitions` | 展览管理 | 展览CRUD、上下架 |
| `/admin/exhibition/:id/exhibits` | 展品管理 | 展品信息、导览配置 |
| `/admin/exhibition/:id/tickets` | 票务配置 | 票种、名额、价格设置 |
| `/admin/verification` | 入场核验 | 扫码验票页面 |
| `/admin/statistics` | 数据统计 | 预约/入场/收入分析 |
| `/admin/surveys` | 问卷管理 | 问卷配置与反馈查看 |

## 4. API 接口定义

### 4.1 展览管理 API

```typescript
// 展览类型定义
interface Exhibition {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  images: string[];
  location: string;
  address: string;
  startDate: string;
  endDate: string;
  openTime: string;
  closeTime: string;
  organizer: string;
  tags: string[];
  status: 'draft' | 'published' | 'ended';
  virtualTourAvailable: boolean;
  createdAt: string;
}

// GET /api/exhibitions - 获取展览列表
// Query: status, keyword, page, pageSize
// Response: { list: Exhibition[], total: number }

// GET /api/exhibitions/:id - 获取展览详情
// Response: Exhibition

// POST /api/exhibitions - 创建展览
// Body: Omit<Exhibition, 'id' | 'createdAt'>
// Response: Exhibition

// PUT /api/exhibitions/:id - 更新展览
// Body: Partial<Exhibition>
// Response: Exhibition

// DELETE /api/exhibitions/:id - 删除展览
// Response: { success: boolean }
```

### 4.2 展品导览 API

```typescript
interface Exhibit {
  id: string;
  exhibitionId: string;
  name: string;
  artist: string;
  artistBio: string;
  description: string;
  image: string;
  valuation: string;
  year: string;
  material: string;
  audioUrl: string;
  audioDuration: number;
  guideText: string;
  qrCode: string;
  hotspotPosition?: { x: number; y: number };
  sceneId?: string;
}

// GET /api/exhibitions/:id/exhibits - 获取展览展品列表
// Response: Exhibit[]

// POST /api/exhibitions/:id/exhibits - 添加展品
// Body: Omit<Exhibit, 'id'>
// Response: Exhibit

// PUT /api/exhibits/:id - 更新展品
// Response: Exhibit

// DELETE /api/exhibits/:id - 删除展品
// Response: { success: boolean }
```

### 4.3 票务管理 API

```typescript
// 票种配置
interface TicketType {
  id: string;
  exhibitionId: string;
  name: 'free' | 'paid' | 'guide';
  displayName: string;
  price: number;
  description: string;
  benefits: string[];
  dailyQuotaPerDate: Record<string, number>; // 日期 -> 当日名额
}

// 订单
interface TicketOrder {
  id: string;
  orderNo: string;
  exhibitionId: string;
  ticketTypeId: string;
  visitorName: string;
  visitorPhone: string;
  visitDate: string;
  timeSlot: string;
  quantity: number;
  totalAmount: number;
  status: 'pending' | 'paid' | 'used' | 'cancelled' | 'refunded';
  qrCode: string;
  createdAt: string;
  paidAt?: string;
  verifiedAt?: string;
}

// GET /api/exhibitions/:id/ticket-types - 获取票种列表
// GET /api/exhibitions/:id/ticket-availability?date=YYYY-MM-DD - 某日余票
// POST /api/orders - 创建订单
// GET /api/orders/my?phone=xxx - 查询我的订单
// GET /api/orders/:id - 订单详情
// POST /api/orders/:id/pay - 模拟支付
// POST /api/verification/scan - 扫码核验
```

### 4.4 数据统计 API

```typescript
// GET /api/statistics/dashboard/:exhibitionId
// Response: {
//   todayReservations: number,
//   todayVerified: number,
//   totalRevenue: number,
//   totalVisitors: number,
//   timeSlotData: [{ slot: string, reservations: number, verified: number }],
//   dailyTrend: [{ date: string, reservations: number, verified: number }],
//   ticketTypeRevenue: [{ type: string, amount: number, count: number }]
// }
```

### 4.5 问卷调查 API

```typescript
interface SurveyQuestion {
  id: string;
  type: 'single' | 'multiple' | 'rating' | 'text';
  title: string;
  options?: string[];
  required: boolean;
}

interface SurveySubmission {
  id: string;
  surveyId: string;
  orderId?: string;
  answers: Record<string, any>;
  submittedAt: string;
}

// GET /api/surveys?exhibitionId= - 获取问卷
// POST /api/surveys - 创建/更新问卷
// POST /api/surveys/submit - 提交问卷
// GET /api/surveys/:id/results - 问卷结果统计
```

## 5. 后端分层架构

```mermaid
graph TD
    A["客户端 Request"] --> B["Express Router 路由层"]
    B --> C["Controller 控制器<br/>参数校验/响应封装"]
    C --> D["Service 业务服务层<br/>核心逻辑/事务处理"]
    D --> E["Repository 数据访问层<br/>CRUD封装"]
    E --> F["Data Store<br/>内存数据 + JSON持久化"]
    
    G["Shared Types 共享类型"] --> C
    G --> D
    G --> F
```

后端项目目录结构：
- `/api/routes` - 路由定义
- `/api/controllers` - 请求处理
- `/api/services` - 业务逻辑
- `/api/repositories` - 数据访问
- `/api/middleware` - 中间件
- `/api/data` - Mock数据与初始化
- `/shared/types` - 前后端共享类型

## 6. 数据模型设计

### 6.1 ER 关系图

```mermaid
erDiagram
    EXHIBITION ||--o{ EXHIBIT : contains
    EXHIBITION ||--o{ TICKET_TYPE : defines
    EXHIBITION ||--o{ TICKET_ORDER : has
    EXHIBITION ||--o| SURVEY : has
    TICKET_TYPE ||--o{ TICKET_ORDER : purchased_as
    TICKET_ORDER ||--o{ SURVEY_SUBMISSION : may_answer
    SURVEY ||--o{ SURVEY_QUESTION : contains
    SURVEY ||--o{ SURVEY_SUBMISSION : collects
    
    EXHIBITION {
        string id PK
        string title
        string description
        string coverImage
        string location
        string startDate
        string endDate
        string status
    }
    
    EXHIBIT {
        string id PK
        string exhibitionId FK
        string name
        string artist
        string image
        string valuation
        string audioUrl
        string guideText
    }
    
    TICKET_TYPE {
        string id PK
        string exhibitionId FK
        string name
        number price
        json dailyQuota
    }
    
    TICKET_ORDER {
        string id PK
        string orderNo UK
        string exhibitionId FK
        string ticketTypeId FK
        string visitDate
        string timeSlot
        number totalAmount
        string status
        string qrCode
    }
    
    SURVEY {
        string id PK
        string exhibitionId FK
        string title
    }
    
    SURVEY_QUESTION {
        string id PK
        string surveyId FK
        string type
        string title
        json options
    }
    
    SURVEY_SUBMISSION {
        string id PK
        string surveyId FK
        string orderId FK
        json answers
    }
```

### 6.2 初始化数据

系统启动时自动加载以下初始演示数据：
- 3个示例展览（当代艺术展、印象派大师展、青年艺术家联展）
- 每个展览8-12件展品（含图片URL、艺术家、估值、导览文字）
- 3种票种配置（免费票0元、付费票88元、导览票168元）
- 未来30天每日名额（免费票200人/天、付费票150人/天、导览票50人/天）
- 模拟历史订单与核验记录（用于统计图表展示）
- 示例问卷（满意度、展品偏好、建议反馈等5道题）

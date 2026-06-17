import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Phone,
  Calendar,
  Clock,
  Ticket,
  MapPin,
  ChevronRight,
  QrCode,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
} from "lucide-react";

const tabs = [
  { id: "all", label: "全部" },
  { id: "unused", label: "未使用" },
  { id: "used", label: "已使用" },
  { id: "expired", label: "已过期" },
];

const mockTickets = [
  {
    id: "ART2026061500001",
    exhibitionId: 1,
    exhibition: "永恒的光影：印象派大师特展",
    ticketType: "VIP尊享票",
    date: "2026-06-20",
    timeSlot: "14:30 - 16:00",
    venue: "中国国家美术馆",
    city: "北京",
    visitor: "张三",
    status: "unused",
    price: 388,
    quantity: 2,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=impressionist%20art%20exhibition%20elegant%20banner&image_size=square",
  },
  {
    id: "ART2026061000002",
    exhibitionId: 2,
    exhibition: "文明的回响：丝路文物精品展",
    ticketType: "标准票",
    date: "2026-06-18",
    timeSlot: "10:00 - 11:30",
    venue: "上海博物馆",
    city: "上海",
    visitor: "李四",
    status: "unused",
    price: 128,
    quantity: 1,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=silk%20road%20ancient%20artifacts%20exhibition%20banner&image_size=square",
  },
  {
    id: "ART2026050100003",
    exhibitionId: 3,
    exhibition: "未来主义：数字艺术沉浸展",
    ticketType: "家庭票",
    date: "2026-05-20",
    timeSlot: "13:00 - 14:30",
    venue: "深圳当代艺术馆",
    city: "深圳",
    visitor: "王五",
    status: "used",
    usedTime: "2026-05-20 13:08",
    price: 488,
    quantity: 3,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=digital%20art%20immersive%20exhibition%20banner&image_size=square",
  },
  {
    id: "ART2026040100004",
    exhibitionId: 4,
    exhibition: "雕塑的呼吸：罗丹与布朗库西",
    ticketType: "标准票",
    date: "2026-04-15",
    timeSlot: "15:00 - 16:30",
    venue: "北京798艺术区",
    city: "北京",
    visitor: "赵六",
    status: "expired",
    price: 158,
    quantity: 1,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rodin%20sculpture%20exhibition%20gallery%20banner&image_size=square",
  },
  {
    id: "ART2026061200005",
    exhibitionId: 6,
    exhibition: "毕加索的蓝色时期",
    ticketType: "VIP尊享票",
    date: "2026-07-28",
    timeSlot: "09:30 - 11:00",
    venue: "西岸美术馆",
    city: "上海",
    visitor: "张三",
    status: "unused",
    price: 228,
    quantity: 2,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=picasso%20blue%20period%20exhibition%20banner&image_size=square",
  },
  {
    id: "ART2026031500006",
    exhibitionId: 9,
    exhibition: "印象派的午后：雷诺阿与德加",
    ticketType: "标准票",
    date: "2026-03-28",
    timeSlot: "11:00 - 12:30",
    venue: "广东美术馆",
    city: "广州",
    visitor: "李四",
    status: "used",
    usedTime: "2026-03-28 11:12",
    price: 178,
    quantity: 2,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=renoir%20impressionist%20dance%20painting%20exhibition&image_size=square",
  },
];

const statusConfig = {
  unused: {
    label: "未使用",
    className: "bg-status-available/10 text-status-available border-status-available/30",
    icon: CheckCircle,
  },
  used: {
    label: "已使用",
    className: "bg-ink-900/5 text-ink-500 border-ink-900/10",
    icon: XCircle,
  },
  expired: {
    label: "已过期",
    className: "bg-status-soldout/10 text-status-soldout border-status-soldout/30",
    icon: AlertCircle,
  },
};

function TicketCard({ ticket }: { ticket: (typeof mockTickets)[0] }) {
  const navigate = useNavigate();
  const status = statusConfig[ticket.status as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  return (
    <div
      onClick={() => navigate(`/ticket/${ticket.id}`)}
      className="card overflow-hidden cursor-pointer group animate-fade-up hover:shadow-art-hover transition-all duration-500 hover:-translate-y-0.5"
    >
      <div className="flex">
        <div className="w-28 md:w-36 shrink-0 bg-ink-900 relative overflow-hidden">
          <img
            src={ticket.image}
            alt={ticket.exhibition}
            className="w-full h-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-3 bg-gradient-to-t from-ink-950/80 via-ink-950/30 to-transparent">
            <QrCode className="w-12 h-12 text-ivory-50 mb-2" />
            <div className="ticket-perforation absolute left-0 top-0 bottom-0 w-3 -translate-x-1/2" />
          </div>
        </div>

        <div className="flex-1 p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-lg text-ink-900 mb-1 line-clamp-1 group-hover:text-gold-600 transition-colors">
                {ticket.exhibition}
              </h3>
              <div className="flex items-center gap-2">
                <span className={`tag ${status.className} border`}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {status.label}
                </span>
                <span className="tag bg-gold-50 text-gold-700 border-gold-500/30">
                  {ticket.ticketType}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-ink-400 group-hover:text-gold-500 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
            <div className="flex items-center gap-1.5 text-ink-600">
              <Calendar className="w-3.5 h-3.5 text-ink-400" />
              {ticket.date.slice(5)}
            </div>
            <div className="flex items-center gap-1.5 text-ink-600">
              <Clock className="w-3.5 h-3.5 text-ink-400" />
              {ticket.timeSlot}
            </div>
            <div className="flex items-center gap-1.5 text-ink-600">
              <MapPin className="w-3.5 h-3.5 text-ink-400" />
              {ticket.city}
            </div>
            <div className="flex items-center gap-1.5 text-ink-600">
              <Ticket className="w-3.5 h-3.5 text-ink-400" />
              ×{ticket.quantity}张
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-ink-900/5">
            <span className="text-xs text-ink-400 font-mono">
              NO.{ticket.id.slice(-6)}
            </span>
            <span className="font-serif text-xl text-gold-600 font-semibold">
              ¥{ticket.price * ticket.quantity}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyTickets() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [phone, setPhone] = useState("13800138000");
  const [activeTab, setActiveTab] = useState("all");
  const [queried, setQueried] = useState(true);

  const filteredTickets = queried
    ? mockTickets.filter((t) =>
        activeTab === "all" ? true : t.status === activeTab
      )
    : [];

  const tabCounts = {
    all: mockTickets.length,
    unused: mockTickets.filter((t) => t.status === "unused").length,
    used: mockTickets.filter((t) => t.status === "used").length,
    expired: mockTickets.filter((t) => t.status === "expired").length,
  };

  return (
    <div className="min-h-screen animate-fade-in py-12">
      <div className="container max-w-5xl">
        <div className="mb-10 animate-fade-up">
          <h1 className="text-4xl font-serif text-ink-900 mb-3">
            <span className="gold-line">我的电子票</span>
          </h1>
          <p className="text-ink-500">查询和管理您的所有展览门票</p>
        </div>

        <div className="card p-6 mb-8 animate-fade-up">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
              <input
                type="tel"
                placeholder="请输入购票时使用的手机号"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                maxLength={11}
                className="input pl-12"
              />
            </div>
            <button
              onClick={() => setQueried(true)}
              className="btn-gold md:px-8 justify-center"
            >
              <Search className="w-4 h-4" />
              查询我的票
            </button>
          </div>
          <p className="text-xs text-ink-400 mt-4">
            提示：电子票将发送至您的手机，也可通过手机号在此查询
          </p>
        </div>

        {queried && (
          <>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4 animate-fade-up">
              <div className="flex items-center gap-1 p-1 bg-ivory-200/60 rounded-lg">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-5 py-2.5 rounded-md text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? "bg-ivory-50 text-ink-900 shadow-sm"
                        : "text-ink-500 hover:text-ink-700"
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`ml-2 text-xs ${
                        activeTab === tab.id ? "text-gold-600" : "text-ink-400"
                      }`}
                    >
                      {tabCounts[tab.id as keyof typeof tabCounts]}
                    </span>
                  </button>
                ))}
              </div>
              <button className="btn-outline !py-2 !px-4 text-sm">
                <Filter className="w-4 h-4" />
                更多筛选
              </button>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="card p-16 text-center animate-fade-up">
                <div className="w-20 h-20 rounded-full bg-ivory-200/60 flex items-center justify-center mx-auto mb-5">
                  <Ticket className="w-10 h-10 text-ink-400" />
                </div>
                <h3 className="font-serif text-xl text-ink-900 mb-2">
                  暂无{tabs.find((t) => t.id === activeTab)?.label}的门票
                </h3>
                <p className="text-ink-500 mb-8">
                  去发现精彩展览，开启您的艺术之旅
                </p>
                <button
                  onClick={() => navigate("/exhibitions")}
                  className="btn-gold"
                >
                  浏览展览
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTickets.map((ticket, i) => (
                  <div key={ticket.id} style={{ animationDelay: `${i * 60}ms` }}>
                    <TicketCard ticket={ticket} />
                  </div>
                ))}
              </div>
            )}

            {filteredTickets.length > 0 && (
              <div className="mt-10 card p-6 animate-fade-up bg-gradient-to-r from-gold-500/5 to-transparent border-gold-500/20">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-5 h-5 text-gold-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-ink-900 mb-1">
                        观展完成？参与问卷调查赢好礼
                      </h4>
                      <p className="text-sm text-ink-600">
                        填写观展体验问卷，即有机会获得下次观展8折优惠券
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/survey/${filteredTickets[0].exhibitionId}`)}
                    className="btn-outline !py-2.5 shrink-0"
                  >
                    填写问卷
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

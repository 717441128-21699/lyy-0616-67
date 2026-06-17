import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  Minus,
  Plus,
  Ticket,
  Shield,
  User,
  Phone,
  CreditCard,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const steps = [
  { id: 1, title: "选择票种", desc: "选择您的票种类型" },
  { id: 2, title: "日期时段", desc: "选择观展日期和时段" },
  { id: 3, title: "填写信息", desc: "填写观众信息" },
  { id: 4, title: "支付确认", desc: "确认订单并支付" },
];

const ticketTypes = [
  {
    id: "standard",
    name: "标准票",
    price: 188,
    desc: "单次入场 + 电子导览手册",
    features: ["展览全场通票", "免费电子导览", "赠参观纪念册"],
    icon: "🎫",
  },
  {
    id: "vip",
    name: "VIP尊享票",
    price: 388,
    desc: "免排队 + 专属导览 + 周边礼品",
    features: [
      "展览全场通票",
      "VIP专属快速通道",
      "专业讲解员带队(14:00)",
      "限定周边礼品套装",
      "专属休息区使用",
    ],
    icon: "👑",
    popular: true,
  },
  {
    id: "family",
    name: "家庭亲子票",
    price: 488,
    desc: "2大1小 + 儿童互动体验",
    features: [
      "2位成人 + 1位儿童(12岁以下)",
      "儿童专属导览手册",
      "艺术创作工作坊体验",
      "亲子互动打卡点",
    ],
    icon: "👨‍👩‍👧",
  },
];

const availableDates = [
  { date: new Date(2026, 5, 15), weekday: "周五", available: true },
  { date: new Date(2026, 5, 16), weekday: "周六", available: true, hot: true },
  { date: new Date(2026, 5, 17), weekday: "周日", available: true, hot: true },
  { date: new Date(2026, 5, 18), weekday: "周一", available: false },
  { date: new Date(2026, 5, 19), weekday: "周二", available: true },
  { date: new Date(2026, 5, 20), weekday: "周三", available: true },
  { date: new Date(2026, 5, 21), weekday: "周四", available: true },
  { date: new Date(2026, 5, 22), weekday: "周五", available: true },
];

const timeSlots = [
  { id: "09", time: "09:00 - 10:30", remaining: 45, total: 80 },
  { id: "10", time: "10:30 - 12:00", remaining: 28, total: 80 },
  { id: "13", time: "13:00 - 14:30", remaining: 56, total: 80 },
  { id: "14", time: "14:30 - 16:00", remaining: 12, total: 80, hot: true },
  { id: "16", time: "16:00 - 17:30", remaining: 72, total: 80 },
];

export default function TicketPurchase() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState(
    searchParams.get("type") || "standard"
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const ticket = ticketTypes.find((t) => t.id === selectedTicket)!;
  const subtotal = ticket.price * quantity;
  const serviceFee = 0;
  const total = subtotal + serviceFee;

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 2000));
    setIsProcessing(false);
    setOrderComplete(true);
    setTimeout(() => {
      navigate(`/my-tickets?ticket=${Date.now()}`);
    }, 3000);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return !!selectedTicket;
      case 2:
        return !!selectedDate && !!selectedSlot;
      case 3:
        return visitorName.trim().length >= 2 && /^1\d{10}$/.test(visitorPhone);
      default:
        return true;
    }
  };

  if (orderComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 animate-fade-in">
        <div className="card-frame max-w-lg w-full p-12 text-center animate-fade-up">
          <div className="w-24 h-24 rounded-full bg-status-available/10 flex items-center justify-center mx-auto mb-6 animate-pulse-gold">
            <CheckCircle2 className="w-14 h-14 text-status-available" />
          </div>
          <h2 className="font-serif text-3xl text-ink-900 mb-3">支付成功</h2>
          <p className="text-ink-600 mb-8 leading-relaxed">
            您的电子票已发送至手机
            <span className="text-gold-600 font-medium">
              {visitorPhone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2")}
            </span>
            ，请注意查收
          </p>
          <div className="card p-6 mb-8 bg-ivory-100/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-ink-500 text-sm">订单号</span>
              <span className="font-mono text-ink-900">ART{Date.now()}</span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-ink-500 text-sm">票种</span>
              <span className="text-ink-900">{ticket.name}</span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-ink-500 text-sm">数量</span>
              <span className="text-ink-900">{quantity}张</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-ink-900/5">
              <span className="text-ink-500 text-sm">支付金额</span>
              <span className="text-xl font-serif text-gold-600 font-semibold">
                ¥{total}
              </span>
            </div>
          </div>
          <p className="text-sm text-ink-500 mb-6 animate-pulse">
            <Sparkles className="w-4 h-4 inline mr-1 text-gold-500" />
            即将跳转到我的电子票...
          </p>
          <button
            onClick={() => navigate(`/my-tickets?ticket=${Date.now()}`)}
            className="btn-gold w-full"
          >
            查看我的电子票
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animate-fade-in py-12">
      <div className="container max-w-5xl">
        <div className="mb-10 animate-fade-up">
          <button
            onClick={() => navigate(`/exhibition/${id}`)}
            className="text-sm text-ink-500 hover:text-gold-600 flex items-center gap-1 mb-4 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            返回展览详情
          </button>
          <h1 className="text-4xl font-serif text-ink-900 mb-3">
            <span className="gold-line">购买门票</span>
          </h1>
          <p className="text-ink-500">永恒的光影：印象派大师特展</p>
        </div>

        <div className="mb-12 animate-fade-up">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-ink-900/10 z-0 mx-12">
              <div
                className="h-full bg-gold-500 transition-all duration-500"
                style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
              />
            </div>
            {steps.map((step) => (
              <div
                key={step.id}
                className="relative z-10 flex flex-col items-center"
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-serif text-lg font-semibold transition-all duration-500 ${
                    currentStep > step.id
                      ? "bg-status-available text-ivory-50"
                      : currentStep === step.id
                      ? "bg-gold-500 text-ivory-50 shadow-gold scale-110"
                      : "bg-ivory-200 text-ink-500"
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.id
                  )}
                </div>
                <div className="mt-3 text-center">
                  <p
                    className={`text-sm font-medium ${
                      currentStep >= step.id ? "text-ink-900" : "text-ink-400"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-ink-400 mt-0.5 hidden sm:block">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {currentStep === 1 && (
              <div className="animate-fade-up">
                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  选择票种类型
                </h2>
                <div className="space-y-4">
                  {ticketTypes.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTicket(t.id)}
                      className={`w-full text-left card p-6 transition-all relative ${
                        selectedTicket === t.id
                          ? "ring-2 ring-gold-500 border-gold-500/50"
                          : "hover:border-gold-500/30"
                      }`}
                    >
                      {t.popular && (
                        <span className="absolute -top-3 right-6 tag bg-gold-500 text-ivory-50 border-transparent animate-pulse">
                          最受欢迎
                        </span>
                      )}
                      <div className="flex items-start gap-5">
                        <div className="text-4xl">{t.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-serif text-xl text-ink-900">
                                {t.name}
                              </h3>
                              <p className="text-sm text-ink-500">{t.desc}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-3xl font-serif text-gold-600 font-semibold">
                                ¥{t.price}
                              </p>
                              <p className="text-xs text-ink-400">/张</p>
                            </div>
                          </div>
                          <div className="grid sm:grid-cols-2 gap-2 mt-4">
                            {t.features.map((f) => (
                              <div
                                key={f}
                                className="flex items-center gap-2 text-sm text-ink-600"
                              >
                                <Check className="w-4 h-4 text-status-available shrink-0" />
                                {f}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-full border-2 shrink-0 mt-1 flex items-center justify-center transition-all ${
                            selectedTicket === t.id
                              ? "border-gold-500 bg-gold-500"
                              : "border-ink-300"
                          }`}
                        >
                          {selectedTicket === t.id && (
                            <Check className="w-4 h-4 text-ivory-50" />
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="animate-fade-up">
                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  选择观展日期
                </h2>
                <div className="card p-6 mb-8">
                  <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                    {availableDates.map((d) => (
                      <button
                        key={d.date.getTime()}
                        disabled={!d.available}
                        onClick={() => setSelectedDate(d.date)}
                        className={`
                          p-3 rounded-lg border text-center transition-all relative
                          ${
                            selectedDate?.getTime() === d.date.getTime()
                              ? "bg-gold-500 text-ivory-50 border-gold-500 shadow-gold"
                              : d.available
                              ? "bg-ivory-50 border-ink-900/10 hover:border-gold-500/50"
                              : "bg-ink-900/5 border-transparent opacity-50 cursor-not-allowed"
                          }
                        `}
                      >
                        {d.hot && d.available && (
                          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-status-limited animate-pulse" />
                        )}
                        <p className="text-xs opacity-70">{d.weekday}</p>
                        <p className="font-serif text-xl font-semibold">
                          {d.date.getDate()}
                        </p>
                        {!d.available && (
                          <p className="text-[10px] mt-0.5 line-through opacity-60">
                            闭馆
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-6 mt-6 pt-6 border-t border-ink-900/5 text-xs text-ink-500">
                    <span className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gold-500" />
                      {selectedDate
                        ? `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`
                        : "请选择日期"}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-status-limited" />
                      热门时段
                    </span>
                  </div>
                </div>

                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  选择入场时段
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {timeSlots.map((slot) => {
                    const rate = slot.remaining / slot.total;
                    return (
                      <button
                        key={slot.id}
                        disabled={!selectedDate || slot.remaining === 0}
                        onClick={() => setSelectedSlot(slot.id)}
                        className={`
                          card p-5 text-left transition-all
                          ${
                            selectedSlot === slot.id
                              ? "ring-2 ring-gold-500 border-gold-500/50"
                              : selectedDate && slot.remaining > 0
                              ? "hover:border-gold-500/30"
                              : "opacity-50 cursor-not-allowed"
                          }
                        `}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gold-500" />
                            <span className="font-medium text-ink-900">
                              {slot.time}
                            </span>
                          </div>
                          {slot.hot && (
                            <span className="tag bg-status-limited/15 text-status-limited border-status-limited/30 text-[10px]">
                              紧张
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 rounded-full bg-ink-900/5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                rate <= 0.2
                                  ? "bg-status-soldout"
                                  : rate <= 0.5
                                  ? "bg-status-limited"
                                  : "bg-status-available"
                              }`}
                              style={{ width: `${(slot.remaining / slot.total) * 100}%` }}
                            />
                          </div>
                          <p className="text-xs text-ink-500">
                            剩余{" "}
                            <span
                              className={`font-medium ${
                                rate <= 0.2
                                  ? "text-status-soldout"
                                  : "text-ink-700"
                              }`}
                            >
                              {slot.remaining}
                            </span>
                            /{slot.total} 名额
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="animate-fade-up">
                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  填写观众信息
                </h2>
                <div className="card p-8 space-y-6">
                  <div>
                    <label className="label">
                      观众姓名 <span className="text-status-soldout">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
                      <input
                        type="text"
                        placeholder="请输入真实姓名，用于入场核验"
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        className="input pl-12"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">
                      手机号码 <span className="text-status-soldout">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
                      <input
                        type="tel"
                        placeholder="用于接收电子票和通知"
                        value={visitorPhone}
                        onChange={(e) =>
                          setVisitorPhone(e.target.value.replace(/\D/g, ""))
                        }
                        maxLength={11}
                        className="input pl-12"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">购票数量</label>
                    <div className="card p-5 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-ink-900">{ticket.name}</p>
                        <p className="text-sm text-ink-500">¥{ticket.price} / 张</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          disabled={quantity <= 1}
                          className="w-10 h-10 rounded-lg border border-ink-900/10 flex items-center justify-center hover:border-gold-500 hover:text-gold-600 transition-colors disabled:opacity-40"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-serif text-2xl font-semibold text-ink-900">
                          {quantity}
                        </span>
                        <button
                          onClick={() => setQuantity(Math.min(5, quantity + 1))}
                          disabled={quantity >= 5}
                          className="w-10 h-10 rounded-lg border border-ink-900/10 flex items-center justify-center hover:border-gold-500 hover:text-gold-600 transition-colors disabled:opacity-40"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-ink-400 mt-2">
                      每笔订单最多可购买5张票
                    </p>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-gold-50 rounded-lg border border-gold-500/20">
                    <Shield className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                    <div className="text-sm text-ink-600">
                      <p className="font-medium text-ink-900 mb-1">信息保护承诺</p>
                      您的个人信息将严格保密，仅用于入场核验和订单通知，不会泄露给第三方。
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="animate-fade-up">
                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  确认订单信息
                </h2>
                <div className="card overflow-hidden">
                  <div className="p-6 bg-gradient-to-r from-gold-500 to-gold-400 text-ivory-50">
                    <div className="flex items-center gap-3 mb-2">
                      <Ticket className="w-6 h-6" />
                      <h3 className="font-serif text-xl">订单摘要</h3>
                    </div>
                    <p className="text-sm text-ivory-100/90">请确认以下信息无误后完成支付</p>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="flex items-start gap-4 pb-5 border-b border-ink-900/5">
                      <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                        <img
                          src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=impressionist%20painting%20ticket%20thumbnail&image_size=square"
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-serif text-lg text-ink-900 mb-1">
                          永恒的光影：印象派大师特展
                        </h4>
                        <p className="text-sm text-ink-500">
                          中国国家美术馆 · 1-4号展厅
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-ink-500 mb-1">票种</p>
                        <p className="font-medium text-ink-900">{ticket.name}</p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">数量</p>
                        <p className="font-medium text-ink-900">{quantity} 张</p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">观展日期</p>
                        <p className="font-medium text-ink-900">
                          {selectedDate?.getMonth()! + 1}月{selectedDate?.getDate()}日
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">入场时段</p>
                        <p className="font-medium text-ink-900">
                          {timeSlots.find((s) => s.id === selectedSlot)?.time}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">观众姓名</p>
                        <p className="font-medium text-ink-900">{visitorName}</p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">联系电话</p>
                        <p className="font-medium text-ink-900">
                          {visitorPhone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 card p-6">
                  <h3 className="font-medium text-ink-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-gold-500" />
                    支付方式
                  </h3>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <button className="p-4 rounded-lg border-2 border-gold-500 bg-gold-50/50 text-ink-900 flex items-center justify-center gap-2">
                      <span className="text-green-600 font-bold text-lg">微</span>
                      <span className="font-medium">微信支付</span>
                    </button>
                    <button className="p-4 rounded-lg border border-ink-900/10 text-ink-700 hover:border-gold-500/50 flex items-center justify-center gap-2 transition-colors">
                      <span className="text-blue-500 font-bold text-lg">支</span>
                      <span className="font-medium">支付宝</span>
                    </button>
                    <button className="p-4 rounded-lg border border-ink-900/10 text-ink-700 hover:border-gold-500/50 flex items-center justify-center gap-2 transition-colors">
                      <CreditCard className="w-5 h-5" />
                      <span className="font-medium">银行卡</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="card p-6 lg:sticky lg:top-8 animate-fade-up">
              <h3 className="font-serif text-xl text-ink-900 mb-6 flex items-center gap-2 pb-4 border-b border-ink-900/5">
                <Ticket className="w-5 h-5 text-gold-500" />
                订单金额
              </h3>
              <div className="space-y-4 mb-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-ink-900">{ticket.name}</p>
                    <p className="text-xs text-ink-500">¥{ticket.price} × {quantity}</p>
                  </div>
                  <span className="font-medium text-ink-900">¥{subtotal}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-500">服务费</span>
                  <span className="text-status-available">免服务费</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-4 border-y border-ink-900/5 mb-6">
                <span className="text-ink-900 font-medium">应付总额</span>
                <span className="font-serif text-3xl text-gold-600 font-bold">
                  ¥{total}
                </span>
              </div>
              <div className="space-y-3">
                {currentStep < 4 && (
                  <button
                    onClick={handleNext}
                    disabled={!canProceed()}
                    className="btn-gold w-full disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    下一步
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
                {currentStep === 4 && (
                  <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="btn-gold w-full disabled:opacity-70"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-ivory-50/30 border-t-ivory-50 rounded-full animate-spin" />
                        处理中...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        模拟支付 ¥{total}
                      </>
                    )}
                  </button>
                )}
                {currentStep > 1 && (
                  <button
                    onClick={handleBack}
                    className="btn-outline w-full"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    返回上一步
                  </button>
                )}
              </div>
              <div className="mt-6 pt-6 border-t border-ink-900/5">
                <div className="flex items-center gap-2 text-xs text-ink-500">
                  <Shield className="w-4 h-4 text-gold-500" />
                  256位SSL加密安全支付
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

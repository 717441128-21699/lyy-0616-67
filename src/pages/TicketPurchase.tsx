import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  AlertCircle,
} from 'lucide-react';
import { useTicketStore, useExhibitionStore, type TicketType, type TicketAvailability, type TicketOrder } from '@/store';
import LoadingSpinner from '@/components/LoadingSpinner';
import TicketTypeCard from '@/components/TicketTypeCard';

const steps = [
  { id: 1, title: '选择票种', desc: '选择您的票种类型' },
  { id: 2, title: '日期时段', desc: '选择观展日期和时段' },
  { id: 3, title: '填写信息', desc: '填写观众信息' },
  { id: 4, title: '支付确认', desc: '确认订单并支付' },
];

const WEEKDAY_MAP = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function TicketPurchase() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const exhibitionStore = useExhibitionStore();
  const ticketStore = useTicketStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTicketTypeId, setSelectedTicketTypeId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<TicketOrder | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const exhibitionLoading = exhibitionStore.loading;
  const ticketTypesLoading = ticketStore.loading && ticketStore.ticketTypes.length === 0;
  const availabilityLoading = ticketStore.loading && currentStep === 2 && selectedDate !== null;

  const exhibition = exhibitionStore.currentExhibition;
  const ticketTypes = ticketStore.ticketTypes;
  const availability = ticketStore.availability;

  useEffect(() => {
    if (!id) return;
    exhibitionStore.fetchDetail(id);
    ticketStore.fetchTypes(id);
  }, [id]);

  useEffect(() => {
    if (!id || !selectedDate) return;
    const dateStr = formatDate(selectedDate);
    ticketStore.fetchAvailability(id, dateStr);
  }, [id, selectedDate]);

  useEffect(() => {
    if (ticketStore.error) {
      setErrorMessage(ticketStore.error);
    }
  }, [ticketStore.error]);

  useEffect(() => {
    if (exhibitionStore.error) {
      setErrorMessage(exhibitionStore.error);
    }
  }, [exhibitionStore.error]);

  const availableDates = useMemo(() => {
    if (!exhibition) return [];
    const start = new Date(exhibition.startDate);
    const end = new Date(exhibition.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const dates: Date[] = [];
    const cursor = new Date(Math.max(start.getTime(), today.getTime()));
    while (cursor <= end) {
      dates.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return dates;
  }, [exhibition]);

  const selectedTicketType: TicketType | null = useMemo(() => {
    return ticketTypes.find((t) => t.id === selectedTicketTypeId) || null;
  }, [ticketTypes, selectedTicketTypeId]);

  const selectedTicketAvailability: TicketAvailability | null = useMemo(() => {
    if (!selectedTicketTypeId) return null;
    return availability.find((a) => a.ticketTypeId === selectedTicketTypeId) || null;
  }, [availability, selectedTicketTypeId]);

  const isTicketSoldOutForDate = selectedTicketAvailability && selectedTicketAvailability.remaining <= 0;

  const selectedSlotData = useMemo(() => {
    if (!selectedTicketAvailability || !selectedSlot) return null;
    return selectedTicketAvailability.timeSlots.find((s) => s.slot === selectedSlot) || null;
  }, [selectedTicketAvailability, selectedSlot]);

  const totalAmount = (selectedTicketType?.price || 0) * quantity;

  const handleNext = () => {
    setErrorMessage(null);
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setErrorMessage(null);
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setQuantity(1);
  };

  const handleSlotSelect = (slot: string, available: number) => {
    setSelectedSlot(slot);
    if (quantity > available) {
      setQuantity(available);
    }
  };

  const validatePhone = (phone: string): boolean => {
    return /^1\d{10}$/.test(phone);
  };

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1:
        return !!selectedTicketType;
      case 2:
        return (
          !!selectedDate &&
          !!selectedSlot &&
          !!selectedSlotData &&
          selectedSlotData.remaining >= quantity
        );
      case 3:
        return visitorName.trim().length >= 2 && validatePhone(visitorPhone);
      default:
        return true;
    }
  };

  const handlePayment = async () => {
    if (!id || !selectedTicketType || !selectedDate || !selectedSlot) return;

    if (!selectedSlotData || selectedSlotData.remaining < quantity) {
      setErrorMessage('所选时段余票不足，请调整数量或选择其他时段');
      return;
    }

    if (!validatePhone(visitorPhone)) {
      setErrorMessage('请输入正确的11位手机号码');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const order = await ticketStore.createOrder({
        exhibitionId: id,
        ticketTypeId: selectedTicketType.id,
        visitorName: visitorName.trim(),
        visitorPhone,
        visitDate: formatDate(selectedDate),
        timeSlot: selectedSlot,
        quantity,
      });

      await ticketStore.payOrder(order.id);

      setCompletedOrder(order);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '下单失败，请稍后重试';
      setErrorMessage(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  if (exhibitionLoading && !exhibition) {
    return <LoadingSpinner fullScreen size="lg" label="加载中" />;
  }

  if (completedOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 animate-fade-in">
        <div className="card-frame max-w-lg w-full p-12 text-center animate-fade-up">
          <div className="w-24 h-24 rounded-full bg-status-available/10 flex items-center justify-center mx-auto mb-6 animate-pulse-gold">
            <CheckCircle2 className="w-14 h-14 text-status-available" />
          </div>
          <h2 className="font-serif text-3xl text-ink-900 mb-3">支付成功</h2>
          <p className="text-ink-600 mb-8 leading-relaxed">
            电子票已生成，您可在
            <span className="text-gold-600 font-medium">&quot;我的票夹&quot;</span>
            使用购票手机号查询
          </p>
          <div className="card p-6 mb-8 bg-ivory-100/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-ink-500 text-sm">订单号</span>
              <span className="font-mono text-ink-900">{completedOrder.orderNo}</span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-ink-500 text-sm">票种</span>
              <span className="text-ink-900">{selectedTicketType?.displayName}</span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-ink-500 text-sm">数量</span>
              <span className="text-ink-900">{completedOrder.quantity}张</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-ink-900/5">
              <span className="text-ink-500 text-sm">支付金额</span>
              <span className="text-xl font-serif text-gold-600 font-semibold">
                ¥{completedOrder.totalAmount}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => navigate(`/ticket/${completedOrder.id}`)}
              className="btn-gold w-full"
            >
              查看电子票
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/')}
              className="btn-outline w-full"
            >
              返回首页
            </button>
          </div>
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
          <p className="text-ink-500">{exhibition?.title}</p>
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
                      ? 'bg-status-available text-ivory-50'
                      : currentStep === step.id
                      ? 'bg-gold-500 text-ivory-50 shadow-gold scale-110'
                      : 'bg-ivory-200 text-ink-500'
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
                      currentStep >= step.id ? 'text-ink-900' : 'text-ink-400'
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

        {errorMessage && (
          <div className="mb-6 p-4 border border-status-soldout/30 bg-status-soldout/10 text-status-soldout rounded-lg flex items-start gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-status-soldout/70 hover:text-status-soldout transition-colors"
            >
              <ChevronRight className="w-5 h-5 rotate-90" />
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {currentStep === 1 && (
              <div className="animate-fade-up">
                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  选择票种类型
                </h2>
                {ticketTypesLoading ? (
                  <LoadingSpinner size="lg" label="加载票种信息" />
                ) : ticketTypes.length === 0 ? (
                  <div className="card p-12 text-center">
                    <Ticket className="w-12 h-12 text-ink-300 mx-auto mb-4" />
                    <p className="text-ink-500">暂无可购票种</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {ticketTypes
                      .filter((t) => t.name === 'free' || t.name === 'paid' || t.name === 'guide')
                      .map((t, idx) => (
                        <TicketTypeCard
                          key={t.id}
                          ticketType={t}
                          selected={selectedTicketTypeId === t.id}
                          recommended={idx === 1}
                          onClick={() => setSelectedTicketTypeId(t.id)}
                        />
                      ))}
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <div className="animate-fade-up">
                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  选择观展日期
                </h2>
                <div className="card p-6 mb-8">
                  {availableDates.length === 0 ? (
                    <div className="text-center py-8 text-ink-500">
                      <Calendar className="w-10 h-10 mx-auto mb-3 text-ink-300" />
                      暂无可选日期
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
                      {availableDates.map((d) => {
                        const isSelected = selectedDate && selectedDate.getTime() === d.getTime();
                        return (
                          <button
                            key={d.getTime()}
                            onClick={() => handleDateSelect(d)}
                            className={`
                              p-3 rounded-lg border text-center transition-all
                              ${
                                isSelected
                                  ? 'bg-gold-500 text-ivory-50 border-gold-500 shadow-gold'
                                  : 'bg-ivory-50 border-ink-900/10 hover:border-gold-500/50'
                              }
                            `}
                          >
                            <p className={`text-xs ${isSelected ? 'opacity-90' : 'opacity-70'}`}>
                              {WEEKDAY_MAP[d.getDay()]}
                            </p>
                            <p className="font-serif text-xl font-semibold">
                              {d.getDate()}
                            </p>
                            <p className={`text-[10px] ${isSelected ? 'opacity-90' : 'opacity-50'}`}>
                              {d.getMonth() + 1}月
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <div className="flex items-center gap-6 mt-6 pt-6 border-t border-ink-900/5 text-xs text-ink-500">
                    <span className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gold-500" />
                      {selectedDate
                        ? `${selectedDate.getFullYear()}年${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`
                        : '请选择日期'}
                    </span>
                  </div>
                </div>

                <h2 className="font-serif text-2xl text-ink-900 mb-6">
                  选择入场时段
                </h2>

                {!selectedDate ? (
                  <div className="card p-8 text-center text-ink-500">
                    <Clock className="w-10 h-10 mx-auto mb-3 text-ink-300" />
                    请先选择观展日期
                  </div>
                ) : availabilityLoading ? (
                  <LoadingSpinner size="lg" label="加载余票信息" />
                ) : isTicketSoldOutForDate ? (
                  <div className="card p-8 text-center">
                    <AlertCircle className="w-10 h-10 mx-auto mb-3 text-status-soldout" />
                    <p className="text-status-soldout font-medium">该日此票种已售罄，请改日</p>
                  </div>
                ) : selectedTicketAvailability && selectedTicketAvailability.timeSlots.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {selectedTicketAvailability.timeSlots.map((slot) => {
                      const rate = slot.total > 0 ? slot.remaining / slot.total : 0;
                      const isFull = slot.remaining === 0;
                      const isSelected = selectedSlot === slot.slot;
                      return (
                        <button
                          key={slot.slot}
                          disabled={isFull}
                          onClick={() => handleSlotSelect(slot.slot, slot.remaining)}
                          className={`
                            card p-5 text-left transition-all
                            ${
                              isSelected
                                ? 'ring-2 ring-gold-500 border-gold-500/50'
                                : !isFull
                                ? 'hover:border-gold-500/30'
                                : 'opacity-50 cursor-not-allowed'
                            }
                          `}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gold-500" />
                              <span className="font-medium text-ink-900">
                                {slot.slot}
                              </span>
                            </div>
                            {isFull && (
                              <span className="tag bg-status-soldout/15 text-status-soldout border-status-soldout/30 text-[10px]">
                                已满
                              </span>
                            )}
                            {!isFull && rate <= 0.2 && (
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
                                    ? 'bg-status-soldout'
                                    : rate <= 0.5
                                    ? 'bg-status-limited'
                                    : 'bg-status-available'
                                }`}
                                style={{ width: `${slot.total > 0 ? (slot.remaining / slot.total) * 100 : 0}%` }}
                              />
                            </div>
                            <p className="text-xs text-ink-500">
                              {isFull ? (
                                <span className="text-status-soldout font-medium">已满</span>
                              ) : (
                                <>
                                  剩余{' '}
                                  <span
                                    className={`font-medium ${
                                      rate <= 0.2 ? 'text-status-soldout' : 'text-ink-700'
                                    }`}
                                  >
                                    {slot.remaining}
                                  </span>
                                  {' / '}
                                  配额 {slot.total}
                                </>
                              )}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="card p-8 text-center text-ink-500">
                    <AlertCircle className="w-10 h-10 mx-auto mb-3 text-ink-300" />
                    暂无可用时段
                  </div>
                )}

                {selectedSlotData && selectedSlotData.remaining > 0 && (
                  <div className="mt-8">
                    <h2 className="font-serif text-2xl text-ink-900 mb-6">
                      选择购票数量
                    </h2>
                    <div className="card p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-ink-900">{selectedTicketType?.displayName}</p>
                          <p className="text-sm text-ink-500">
                            {selectedTicketType?.price === 0 ? '免费' : `¥${selectedTicketType?.price} / 张`}
                          </p>
                          <p className="text-xs text-ink-400 mt-1">
                            最多可购买 {Math.min(5, selectedSlotData.remaining)} 张
                          </p>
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
                            onClick={() => setQuantity(Math.min(Math.min(5, selectedSlotData.remaining), quantity + 1))}
                            disabled={quantity >= Math.min(5, selectedSlotData.remaining)}
                            className="w-10 h-10 rounded-lg border border-ink-900/10 flex items-center justify-center hover:border-gold-500 hover:text-gold-600 transition-colors disabled:opacity-40"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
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
                    {visitorName.trim().length > 0 && visitorName.trim().length < 2 && (
                      <p className="text-xs text-status-soldout mt-1.5">姓名至少需要2个字符</p>
                    )}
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
                          setVisitorPhone(e.target.value.replace(/\D/g, '').slice(0, 11))
                        }
                        maxLength={11}
                        className="input pl-12"
                      />
                    </div>
                    {visitorPhone.length > 0 && !validatePhone(visitorPhone) && (
                      <p className="text-xs text-status-soldout mt-1.5">请输入正确的11位手机号码</p>
                    )}
                  </div>

                  <div>
                    <label className="label">购票数量</label>
                    <div className="card p-5 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-ink-900">{selectedTicketType?.displayName}</p>
                        <p className="text-sm text-ink-500">
                          {selectedTicketType?.price === 0 ? '免费' : `¥${selectedTicketType?.price} / 张`}
                        </p>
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
                          onClick={() => {
                            const maxQty = selectedSlotData ? Math.min(5, selectedSlotData.remaining) : 5;
                            setQuantity(Math.min(maxQty, quantity + 1));
                          }}
                          disabled={quantity >= 5 || (selectedSlotData && quantity >= selectedSlotData.remaining)}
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
                      <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-ivory-200 flex items-center justify-center">
                        {exhibition?.coverImage ? (
                          <img
                            src={exhibition.coverImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Ticket className="w-8 h-8 text-ink-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-serif text-lg text-ink-900 mb-1">
                          {exhibition?.title}
                        </h4>
                        <p className="text-sm text-ink-500">
                          {exhibition?.location}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-ink-500 mb-1">票种</p>
                        <p className="font-medium text-ink-900">{selectedTicketType?.displayName}</p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">数量</p>
                        <p className="font-medium text-ink-900">{quantity} 张</p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">观展日期</p>
                        <p className="font-medium text-ink-900">
                          {selectedDate && `${selectedDate.getFullYear()}年${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">入场时段</p>
                        <p className="font-medium text-ink-900">{selectedSlot}</p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">观众姓名</p>
                        <p className="font-medium text-ink-900">{visitorName}</p>
                      </div>
                      <div>
                        <p className="text-ink-500 mb-1">联系电话</p>
                        <p className="font-medium text-ink-900">
                          {visitorPhone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}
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
                    <p className="font-medium text-ink-900">{selectedTicketType?.displayName || '请选择票种'}</p>
                    <p className="text-xs text-ink-500">
                      {selectedTicketType
                        ? selectedTicketType.price === 0
                          ? '免费'
                          : `¥${selectedTicketType.price} × ${quantity}`
                        : '-'}
                    </p>
                  </div>
                  <span className="font-medium text-ink-900">
                    {selectedTicketType ? (selectedTicketType.price === 0 ? '免费' : `¥${selectedTicketType.price * quantity}`) : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-500">服务费</span>
                  <span className="text-status-available">免服务费</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-4 border-y border-ink-900/5 mb-6">
                <span className="text-ink-900 font-medium">应付总额</span>
                <span className="font-serif text-3xl text-gold-600 font-bold">
                  {selectedTicketType?.price === 0 ? '免费' : `¥${totalAmount}`}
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
                        模拟支付 {totalAmount === 0 ? '完成' : `¥${totalAmount}`}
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

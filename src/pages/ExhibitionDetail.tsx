import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Clock,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  Ticket,
  ArrowRight,
  Headphones,
  Info,
  User,
  Sparkles,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const exhibitionData = {
  id: 1,
  title: "永恒的光影：印象派大师特展",
  subtitle: "全国首次大规模印象派真迹展",
  curator: "法国奥赛博物馆",
  curatorLogo: "奥赛",
  city: "北京",
  venue: "中国国家美术馆 1-4号展厅",
  address: "北京市东城区五四大街一号",
  startDate: "2026-05-01",
  endDate: "2026-08-30",
  openTime: "周二至周日 09:00-17:00",
  closeNote: "周一闭馆（法定节假日除外）",
  tags: ["印象派", "油画", "真迹", "大师作品", "莫奈", "雷诺阿"],
  price: 188,
  coverImage:
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20water%20lilies%20masterpiece%20painting%20gallery%20exhibition%20banner%2C%20warm%20golden%20light&image_size=landscape_16_9",
  description:
    "本次展览由法国奥赛博物馆与中国国家美术馆联合策展，汇集莫奈、雷诺阿、德加、塞尚、马奈等印象派巨匠的68幅真迹。展览以光影为主线，分六个章节呈现印象派从诞生到鼎盛的完整脉络。展厅采用专业博物馆级灯光系统，配合沉浸式音效，让观众仿佛置身于19世纪的巴黎。",
};

const exhibits = [
  {
    id: 1,
    name: "睡莲·晨光",
    artist: "克劳德·莫奈",
    year: "1916",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20water%20lilies%20morning%20light%20impressionist%20painting&image_size=portrait_4_3",
    height: 280,
  },
  {
    id: 2,
    name: "煎饼磨坊的舞会",
    artist: "皮埃尔·奥古斯特·雷诺阿",
    year: "1876",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=renoir%20dance%20at%20le%20moulin%20de%20la%20galette%20impressionist%20painting&image_size=square",
    height: 320,
  },
  {
    id: 3,
    name: "日出·印象",
    artist: "克劳德·莫奈",
    year: "1872",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20impression%20sunrise%20harbor%20impressionist%20painting&image_size=landscape_4_3",
    height: 240,
  },
  {
    id: 4,
    name: "舞蹈课",
    artist: "埃德加·德加",
    year: "1874",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=degas%20ballet%20dance%20class%20impressionist%20painting&image_size=portrait_4_3",
    height: 360,
  },
  {
    id: 5,
    name: "圣维克多山",
    artist: "保罗·塞尚",
    year: "1885",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cezanne%20mont%20sainte%20victoire%20mountain%20impressionist&image_size=landscape_4_3",
    height: 260,
  },
  {
    id: 6,
    name: "草地上的午餐",
    artist: "爱德华·马奈",
    year: "1863",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=manet%20luncheon%20on%20the%20grass%20impressionist%20painting&image_size=square",
    height: 300,
  },
  {
    id: 7,
    name: "撑阳伞的女人",
    artist: "克劳德·莫奈",
    year: "1875",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20woman%20with%20a%20parasol%20impressionist%20painting&image_size=portrait_4_3",
    height: 340,
  },
  {
    id: 8,
    name: "划船",
    artist: "皮埃尔·奥古斯特·雷诺阿",
    year: "1879",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=renoir%20canoeing%20summer%20river%20impressionist%20painting&image_size=landscape_4_3",
    height: 250,
  },
];

const timeSlotsData = [
  { slot: "09:00", remaining: 45, total: 80 },
  { slot: "10:00", remaining: 28, total: 80 },
  { slot: "11:00", remaining: 12, total: 80 },
  { slot: "13:00", remaining: 56, total: 80 },
  { slot: "14:00", remaining: 38, total: 80 },
  { slot: "15:00", remaining: 64, total: 80 },
  { slot: "16:00", remaining: 72, total: 80 },
];

const ticketTypes = [
  { id: "standard", name: "标准票", price: 188, desc: "单次入场 + 导览手册" },
  { id: "vip", name: "VIP票", price: 388, desc: "免排队 + 专属导览 + 周边礼品" },
  { id: "family", name: "家庭票", price: 488, desc: "2大1小 + 互动活动" },
];

export default function ExhibitionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 5, 1));
  const [selectedExhibit, setSelectedExhibit] = useState<typeof exhibits[0] | null>(null);
  const [selectedTicket, setSelectedTicket] = useState("standard");

  const availableDates = [3, 5, 6, 8, 10, 12, 13, 15, 17, 19, 20, 22, 24, 26, 27];
  const fullDates = [1, 2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 25, 28];

  const getDaysInMonth = (year: number, month: number) =>
    new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) =>
    new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  const firstDay = getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
  const monthNames = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];

  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const getBarColor = (remaining: number, total: number) => {
    const rate = remaining / total;
    if (rate <= 0.2) return "#8B3A3A";
    if (rate <= 0.5) return "#C67A2A";
    return "#B8894E";
  };

  return (
    <div className="min-h-screen animate-fade-in pb-32">
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <img
          src={exhibitionData.coverImage}
          alt={exhibitionData.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/40 to-ink-950/80" />
        <div className="absolute inset-0 flex items-end pb-16">
          <div className="container max-w-6xl">
            <div className="animate-fade-up">
              <div className="flex flex-wrap gap-2 mb-5">
                {exhibitionData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="tag bg-ivory-50/10 backdrop-blur-sm text-ivory-100 border-ivory-50/20"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-ivory-50 mb-4 leading-tight max-w-4xl">
                {exhibitionData.title}
              </h1>
              <p className="text-xl text-ivory-100/80 mb-6 font-light">
                {exhibitionData.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-6 text-ivory-100/90">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-gold-500/30 flex items-center justify-center border border-gold-500/50">
                    <User className="w-5 h-5 text-gold-300" />
                  </div>
                  <div>
                    <p className="text-xs text-ivory-100/60">策展方</p>
                    <p className="font-medium">{exhibitionData.curator}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-gold-400" />
                  <span>{exhibitionData.city} · {exhibitionData.venue.split(" ")[0]}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container max-w-6xl -mt-10 relative z-20">
        <div className="card p-6 lg:p-8 animate-fade-up">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gold-50 flex items-center justify-center shrink-0">
                <Calendar className="w-6 h-6 text-gold-600" />
              </div>
              <div>
                <p className="label">展览时间</p>
                <p className="text-ink-900 font-medium">
                  {exhibitionData.startDate} ~ {exhibitionData.endDate}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gold-50 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 text-gold-600" />
              </div>
              <div>
                <p className="label">展览地点</p>
                <p className="text-ink-900 font-medium">{exhibitionData.venue}</p>
                <p className="text-xs text-ink-500 mt-1">{exhibitionData.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gold-50 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6 text-gold-600" />
              </div>
              <div>
                <p className="label">开放时间</p>
                <p className="text-ink-900 font-medium">{exhibitionData.openTime}</p>
                <p className="text-xs text-ink-500 mt-1">{exhibitionData.closeNote}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-ink-900/5">
            <button
              onClick={() => setLiked(!liked)}
              className={`btn-ghost !px-4 !py-2 ${liked ? "text-status-soldout" : ""}`}
            >
              <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
              {liked ? "已收藏" : "收藏"}
            </button>
            <button className="btn-outline !px-4 !py-2">
              <Share2 className="w-4 h-4" />
              分享
            </button>
          </div>
        </div>
      </section>

      <section className="container max-w-6xl py-16">
        <div className="mb-10 animate-fade-up">
          <h2 className="text-3xl font-serif text-ink-900 mb-3">
            <span className="gold-line">余票看板</span>
          </h2>
          <p className="text-ink-500 text-sm">选择观展日期，查看各时段余票情况</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 animate-fade-up">
          <div className="lg:col-span-3 card p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="w-9 h-9 flex items-center justify-center hover:bg-ink-900/5 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="font-serif text-xl text-ink-900">
                {currentMonth.getFullYear()}年 {monthNames[currentMonth.getMonth()]}
              </h3>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="w-9 h-9 flex items-center justify-center hover:bg-ink-900/5 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map((d) => (
                <div key={d} className="text-center text-xs text-ink-500 py-2 font-medium">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                if (day === null) return <div key={idx} />;
                const isAvailable = availableDates.includes(day);
                const isFull = fullDates.includes(day);
                const isSelected =
                  selectedDate?.getDate() === day &&
                  selectedDate?.getMonth() === currentMonth.getMonth();
                return (
                  <button
                    key={idx}
                    onClick={() =>
                      isAvailable &&
                      setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day))
                    }
                    disabled={isFull}
                    className={`
                      aspect-square rounded-lg text-sm font-medium transition-all relative
                      ${isSelected ? "bg-gold-500 text-ivory-50 shadow-gold" : ""}
                      ${isAvailable && !isSelected ? "border-2 border-gold-500/60 text-ink-900 hover:bg-gold-50 hover:border-gold-500" : ""}
                      ${isFull ? "bg-ink-900/5 text-ink-400 cursor-not-allowed line-through" : ""}
                      ${!isAvailable && !isFull ? "text-ink-700 hover:bg-ink-900/5" : ""}
                    `}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-ink-900/5 text-xs">
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-gold-500/60 rounded" />
                可预约
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 bg-gold-500 rounded shadow-gold" />
                已选择
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 bg-ink-900/5 rounded" />
                已满员
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 card p-6 lg:p-8">
            <h3 className="font-serif text-lg text-ink-900 mb-2">
              {selectedDate
                ? `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日 余票`
                : "请选择日期"}
            </h3>
            <p className="text-xs text-ink-500 mb-6">各时段剩余名额</p>

            {selectedDate ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeSlotsData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#EBE4D1" horizontal={false} />
                    <XAxis type="number" domain={[0, 80]} tick={{ fontSize: 11, fill: "#717171" }} />
                    <YAxis
                      type="category"
                      dataKey="slot"
                      tick={{ fontSize: 12, fill: "#1A1A1A" }}
                      width={50}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value: number, _name, props: { payload: { total: number } }) => [
                        `${value}/${props.payload.total}`,
                        "剩余",
                      ]}
                    />
                    <Bar dataKey="remaining" radius={[0, 6, 6, 0]} barSize={20}>
                      {timeSlotsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getBarColor(entry.remaining, entry.total)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center">
                <Calendar className="w-12 h-12 text-ink-300 mb-3" />
                <p className="text-ink-500 text-sm">在左侧日历中选择日期<br />查看该日余票情况</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container max-w-6xl py-16">
        <div className="mb-10 animate-fade-up">
          <h2 className="text-3xl font-serif text-ink-900 mb-3">
            <span className="gold-line">展品墙</span>
          </h2>
          <p className="text-ink-500 text-sm">点击展品查看详情与数字导览</p>
        </div>

        <div className="columns-waterfall animate-fade-up">
          {exhibits.map((ex, i) => (
            <div
              key={ex.id}
              onClick={() => setSelectedExhibit(ex)}
              className="break-inside-avoid mb-6 card-frame cursor-pointer group hover:shadow-art-hover transition-all duration-500"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="relative overflow-hidden">
                <img
                  src={ex.image}
                  alt={ex.name}
                  className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  style={{ minHeight: 200 }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-4">
                  <div>
                    <div className="flex items-center gap-1 text-gold-300 text-xs mb-1">
                      <Headphones className="w-3 h-3" />
                      数字导览
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h4 className="exhibit-label !text-base mb-1 group-hover:text-gold-600 transition-colors">
                  {ex.name}
                </h4>
                <p className="text-xs text-ink-600">
                  {ex.artist} · {ex.year}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container max-w-6xl py-16">
        <div className="grid md:grid-cols-2 gap-8 animate-fade-up">
          <div className="card p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-gold-50 flex items-center justify-center">
                <Info className="w-5 h-5 text-gold-600" />
              </div>
              <h2 className="text-2xl font-serif text-ink-900">展览介绍</h2>
            </div>
            <p className="text-ink-700 leading-relaxed mb-4">
              {exhibitionData.description}
            </p>
          </div>

          <div className="card p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-gold-50 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-gold-600" />
              </div>
              <h2 className="text-2xl font-serif text-ink-900">导览服务</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-ivory-100/50 rounded-lg">
                <Sparkles className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-ink-900 mb-1">AI智能导览</p>
                  <p className="text-sm text-ink-600">扫码获取专属语音讲解，共68件展品深度解读</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-ivory-100/50 rounded-lg">
                <User className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-ink-900 mb-1">人工深度导览</p>
                  <p className="text-sm text-ink-600">每日14:00专业讲解员带队，VIP票免费体验</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-ivory-100/50 rounded-lg">
                <Ticket className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-ink-900 mb-1">儿童互动导览</p>
                  <p className="text-sm text-ink-600">家庭票专属，含艺术创作工作坊与画册</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container max-w-6xl py-8 mb-8">
        <div
          onClick={() => navigate(`/virtual-tour/${id}`)}
          className="card-frame relative overflow-hidden cursor-pointer group animate-fade-up"
        >
          <div className="grid md:grid-cols-2 gap-0">
            <div className="relative h-64 md:h-auto overflow-hidden">
              <img
                src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=360%20virtual%20reality%20art%20gallery%20panorama%20immersive%20experience&image_size=landscape_16_9"
                alt="虚拟展厅"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ivory-50 md:block hidden" />
            </div>
            <div className="p-8 lg:p-12 flex flex-col justify-center">
              <span className="tag bg-gold-500/10 text-gold-700 border-gold-500/30 mb-4 self-start">
                限时免费
              </span>
              <h3 className="font-serif text-3xl text-ink-900 mb-3">
                提前漫游虚拟展厅
              </h3>
              <p className="text-ink-600 mb-6 leading-relaxed">
                360°全景沉浸体验，在家中即可漫步展厅，聆听策展人深度讲解，近距离观赏每一件艺术珍品。
              </p>
              <button className="btn-gold self-start">
                进入虚拟展厅
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-ink-900/10 bg-ivory-50/95 backdrop-blur-lg shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.15)]">
        <div className="container max-w-6xl py-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="md:hidden">
              <p className="text-xs text-ink-500 mb-2">选择票种</p>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
                {ticketTypes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTicket(t.id)}
                    className={`shrink-0 px-4 py-2 text-xs font-medium rounded-lg border transition-all ${
                      selectedTicket === t.id
                        ? "bg-gold-500 text-ivory-50 border-gold-500"
                        : "bg-ivory-50 text-ink-700 border-ink-900/15 hover:border-gold-500"
                    }`}
                  >
                    {t.name} ¥{t.price}
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden md:flex items-center gap-3 flex-1">
              {ticketTypes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTicket(t.id)}
                  className={`p-4 rounded-lg border text-left transition-all min-w-[160px] ${
                    selectedTicket === t.id
                      ? "bg-gold-50 border-gold-500 shadow-gold"
                      : "bg-ivory-50 border-ink-900/10 hover:border-gold-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-ink-900">{t.name}</span>
                    {selectedTicket === t.id && (
                      <span className="w-4 h-4 rounded-full bg-gold-500 flex items-center justify-center">
                        <X className="w-3 h-3 text-ivory-50 rotate-45" />
                      </span>
                    )}
                  </div>
                  <p className="text-lg font-serif text-gold-600 font-semibold">¥{t.price}</p>
                  <p className="text-[11px] text-ink-500 mt-1">{t.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <p className="text-xs text-ink-500">票价起</p>
                <p className="text-2xl font-serif text-gold-600 font-semibold">
                  ¥{ticketTypes.find((t) => t.id === selectedTicket)?.price}
                </p>
              </div>
              <button
                onClick={() => navigate(`/ticket-purchase/${id}?type=${selectedTicket}`)}
                className="btn-gold !px-8"
              >
                <Ticket className="w-4 h-4" />
                立即购票
              </button>
            </div>
          </div>
        </div>
      </div>

      {selectedExhibit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink-950/80 backdrop-blur-sm animate-fade-in">
          <div className="card-frame max-w-4xl w-full max-h-[90vh] overflow-hidden animate-fade-up">
            <div className="relative">
              <button
                onClick={() => setSelectedExhibit(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-ivory-50/90 backdrop-blur flex items-center justify-center hover:bg-ivory-50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="grid md:grid-cols-2 gap-0">
                <div className="relative h-80 md:h-auto md:min-h-[500px] bg-ink-900">
                  <img
                    src={selectedExhibit.image}
                    alt={selectedExhibit.name}
                    className="w-full h-full object-contain p-8"
                  />
                </div>
                <div className="p-8 flex flex-col">
                  <h3 className="font-serif text-2xl text-ink-900 mb-2">
                    {selectedExhibit.name}
                  </h3>
                  <p className="text-ink-600 mb-6">
                    {selectedExhibit.artist} · {selectedExhibit.year}
                  </p>
                  <p className="text-ink-700 leading-relaxed mb-8 flex-1">
                    这幅作品是艺术家创作高峰期的代表作，展现了印象派对光影瞬间捕捉的极致追求。画面中灵动的笔触与变幻的色彩，将观者带入那个充满诗意的瞬间。
                  </p>
                  <button
                    onClick={() => {
                      setSelectedExhibit(null);
                      navigate(`/digital-guide/${id}/${selectedExhibit.id}`);
                    }}
                    className="btn-gold self-start"
                  >
                    <Headphones className="w-4 h-4" />
                    查看数字导览
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

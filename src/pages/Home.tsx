import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  Ticket,
  Users,
} from "lucide-react";

const heroSlides = [
  {
    id: 1,
    title: "永恒的光影",
    subtitle: "印象派大师真迹特展 · 全国首次亮相",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=impressionist%20art%20museum%20exhibition%20hall%20with%20monet%20water%20lily%20paintings%2C%20warm%20golden%20lighting%2C%20elegant%20gallery&image_size=landscape_16_9",
    tag: "正在热映",
  },
  {
    id: 2,
    title: "东方意境",
    subtitle: "当代水墨艺术三十年回顾展",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20ink%20wash%20painting%20exhibition%2C%20traditional%20gallery%20space%2C%20zen%20atmosphere%2C%20soft%20lighting&image_size=landscape_16_9",
    tag: "即将开展",
  },
  {
    id: 3,
    title: "雕塑的呼吸",
    subtitle: "罗丹与布朗库西对话展",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sculpture%20exhibition%20museum%20hall%2C%20marble%20statues%2C%20dramatic%20spotlight%2C%20luxurious%20interior&image_size=landscape_16_9",
    tag: "即将结束",
  },
];

const hotExhibitions = [
  {
    id: 1,
    title: "永恒的光影：印象派大师特展",
    curator: "法国奥赛博物馆",
    city: "北京",
    venue: "国家美术馆",
    startDate: "2026-05-01",
    endDate: "2026-08-30",
    price: 188,
    status: "hot",
    visitors: "2.3万",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=impressionist%20gallery%20exhibition%20card%20thumbnail%2C%20colorful%20paintings&image_size=square",
  },
  {
    id: 2,
    title: "文明的回响：丝路文物精品展",
    curator: "故宫博物院",
    city: "上海",
    venue: "上海博物馆",
    startDate: "2026-04-15",
    endDate: "2026-07-20",
    price: 128,
    status: "hot",
    visitors: "1.8万",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=silk%20road%20ancient%20artifacts%20exhibition%2C%20gold%20artifacts%2C%20museum%20display&image_size=square",
  },
  {
    id: 3,
    title: "未来主义：数字艺术沉浸展",
    curator: "中央美术学院",
    city: "深圳",
    venue: "当代艺术馆",
    startDate: "2026-05-10",
    endDate: "2026-09-01",
    price: 168,
    status: "hot",
    visitors: "3.1万",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=digital%20art%20immersive%20exhibition%2C%20futuristic%20neon%20lights%2C%20interactive%20installation&image_size=square",
  },
  {
    id: 4,
    title: "雕塑的呼吸：罗丹与布朗库西",
    curator: "罗丹美术馆",
    city: "北京",
    venue: "798艺术区",
    startDate: "2026-03-20",
    endDate: "2026-06-25",
    price: 158,
    status: "hot",
    visitors: "0.9万",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rodin%20sculpture%20the%20thinker%20exhibition%20card%2C%20marble%20art&image_size=square",
  },
];

const upcomingExhibitions = [
  {
    id: 5,
    title: "东方意境：当代水墨三十年",
    curator: "中国美术馆",
    city: "杭州",
    venue: "浙江美术馆",
    startDate: "2026-07-01",
    endDate: "2026-10-15",
    price: 98,
    status: "upcoming",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20ink%20painting%20mountain%20landscape%2C%20traditional%20art&image_size=square",
  },
  {
    id: 6,
    title: "毕加索的蓝色时期",
    curator: "巴塞罗那毕加索博物馆",
    city: "上海",
    venue: "西岸美术馆",
    startDate: "2026-07-15",
    endDate: "2026-11-30",
    price: 228,
    status: "upcoming",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=picasso%20blue%20period%20painting%20exhibition%2C%20melancholic%20blue%20tones&image_size=square",
  },
  {
    id: 7,
    title: "古埃及的秘密：木乃伊与法老",
    curator: "大英博物馆",
    city: "成都",
    venue: "成都博物馆",
    startDate: "2026-08-01",
    endDate: "2026-12-01",
    price: 198,
    status: "upcoming",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20egyptian%20pyramid%20artifacts%20exhibition%2C%20gold%20mask&image_size=square",
  },
  {
    id: 8,
    title: "文艺复兴之光：达芬奇手稿展",
    curator: "乌菲齐美术馆",
    city: "北京",
    venue: "嘉德艺术中心",
    startDate: "2026-08-20",
    endDate: "2026-12-20",
    price: 268,
    status: "upcoming",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=leonardo%20da%20vinci%20sketches%20renaissance%20art%20exhibition&image_size=square",
  },
];

const endingExhibitions = [
  {
    id: 9,
    title: "印象派的午后：雷诺阿与德加",
    curator: "纽约大都会博物馆",
    city: "广州",
    venue: "广东美术馆",
    startDate: "2026-02-01",
    endDate: "2026-06-30",
    price: 178,
    status: "ending",
    remaining: "最后7天",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=renoir%20impressionist%20painting%20dance%20scene%20exhibition&image_size=square",
  },
  {
    id: 10,
    title: "浮世绘的世界：歌川广重",
    curator: "东京国立博物馆",
    city: "南京",
    venue: "南京博物院",
    startDate: "2026-03-01",
    endDate: "2026-06-28",
    price: 88,
    status: "ending",
    remaining: "最后5天",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=japanese%20ukiyoe%20woodblock%20print%20mt%20fuji%20exhibition&image_size=square",
  },
  {
    id: 11,
    title: "抽象的诞生：康定斯基回顾",
    curator: "蓬皮杜艺术中心",
    city: "武汉",
    venue: "湖北美术馆",
    startDate: "2026-01-15",
    endDate: "2026-06-25",
    price: 118,
    status: "ending",
    remaining: "最后2天",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kandinsky%20abstract%20colorful%20geometric%20painting%20exhibition&image_size=square",
  },
];

function ExhibitionCard({
  exhibition,
}: {
  exhibition: Omit<(typeof hotExhibitions)[0], "visitors"> & {
    visitors?: string;
    remaining?: string;
  };
}) {
  const navigate = useNavigate();
  const statusMap = {
    hot: { label: "热映中", className: "bg-status-available text-ivory-50" },
    upcoming: {
      label: "即将开展",
      className: "bg-gold-500 text-ivory-50",
    },
    ending: { label: "即将结束", className: "bg-status-soldout text-ivory-50" },
  };
  const status = statusMap[exhibition.status as keyof typeof statusMap];

  return (
    <div
      onClick={() => navigate(`/exhibition/${exhibition.id}`)}
      className="card-frame cursor-pointer group animate-fade-up hover:shadow-art-hover transition-all duration-500 hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={exhibition.image}
          alt={exhibition.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 z-20">
          <span
            className={`tag ${status.className} border-transparent animate-fade-in`}
          >
            {status.label}
          </span>
        </div>
        {"remaining" in exhibition && exhibition.remaining && (
          <div className="absolute top-3 right-3 z-20">
            <span className="tag bg-status-soldout/90 text-ivory-50 border-transparent animate-pulse">
              {exhibition.remaining}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>
      <div className="p-5">
        <h3 className="exhibit-label mb-2 line-clamp-1 group-hover:text-gold-600 transition-colors">
          {exhibition.title}
        </h3>
        <p className="text-xs text-ink-600 mb-3">策展：{exhibition.curator}</p>
        <div className="flex flex-wrap gap-3 text-xs text-ink-500 mb-4">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {exhibition.city}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {exhibition.startDate.slice(5)} ~ {exhibition.endDate.slice(5)}
          </span>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-ink-900/5">
          <div className="flex items-center gap-1">
            <Ticket className="w-4 h-4 text-gold-500" />
            <span className="text-lg font-serif text-gold-600 font-semibold">
              ¥{exhibition.price}
            </span>
          </div>
          {"visitors" in exhibition && exhibition.visitors && (
            <span className="flex items-center gap-1 text-xs text-ink-500">
              <Users className="w-3 h-3" />
              {exhibition.visitors}人已观
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  actionText,
  onAction,
}: {
  title: string;
  subtitle: string;
  actionText?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-end justify-between mb-8 animate-fade-up">
      <div>
        <h2 className="text-3xl lg:text-4xl font-serif text-ink-900 mb-2">
          <span className="gold-line">{title}</span>
        </h2>
        <p className="text-ink-500 text-sm">{subtitle}</p>
      </div>
      {actionText && (
        <button
          onClick={onAction}
          className="hidden md:flex items-center gap-1 text-sm text-ink-600 hover:text-gold-600 transition-colors group"
        >
          {actionText}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      )}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  return (
    <div className="min-h-screen animate-fade-in">
      <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-1000 ease-out ${
              index === currentSlide
                ? "opacity-100 scale-100"
                : "opacity-0 scale-105 pointer-events-none"
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950/80 via-ink-950/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="container max-w-6xl">
                <div
                  className={`max-w-2xl transition-all duration-700 delay-300 ${
                    index === currentSlide
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-8"
                  }`}
                >
                  <span className="tag bg-gold-500 text-ivory-50 border-transparent mb-6 inline-flex">
                    <Sparkles className="w-3 h-3 mr-1" />
                    {slide.tag}
                  </span>
                  <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-ivory-50 mb-6 leading-[1.05] tracking-tight">
                    {slide.title}
                  </h1>
                  <p className="text-lg md:text-xl text-ivory-100/80 mb-10 font-light">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <button
                      onClick={() => navigate(`/exhibition/${slide.id}`)}
                      className="btn-gold"
                    >
                      立即购票
                      <Ticket className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigate(`/virtual-tour/${slide.id}`)}
                      className="btn bg-ivory-50/10 text-ivory-50 border border-ivory-50/30 hover:bg-ivory-50/20 backdrop-blur-sm"
                    >
                      虚拟展厅预览
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={prevSlide}
          className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-ivory-50/10 backdrop-blur-md border border-ivory-50/20 text-ivory-50 hover:bg-gold-500 hover:border-gold-500 transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-ivory-50/10 backdrop-blur-md border border-ivory-50/20 text-ivory-50 hover:bg-gold-500 hover:border-gold-500 transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`transition-all duration-300 ${
                index === currentSlide
                  ? "w-10 h-1 bg-gold-500"
                  : "w-4 h-1 bg-ivory-50/40 hover:bg-ivory-50/70"
              }`}
            />
          ))}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-ivory-100 to-transparent z-10" />
      </section>

      <section className="py-20 lg:py-28">
        <div className="container max-w-7xl">
          <SectionHeader
            title="正在热映"
            subtitle="现在即可购票，亲临现场感受艺术之美"
            actionText="查看全部"
            onAction={() => navigate("/exhibitions?status=hot")}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {hotExhibitions.map((ex, i) => (
              <div key={ex.id} style={{ animationDelay: `${i * 100}ms` }}>
                <ExhibitionCard exhibition={ex} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-ivory-50/60">
        <div className="container max-w-7xl">
          <SectionHeader
            title="即将开展"
            subtitle="提前购票享早鸟优惠，锁定最佳观展时段"
            actionText="查看全部"
            onAction={() => navigate("/exhibitions?status=upcoming")}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {upcomingExhibitions.map((ex, i) => (
              <div key={ex.id} style={{ animationDelay: `${i * 100}ms` }}>
                <ExhibitionCard exhibition={ex} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container max-w-7xl">
          <SectionHeader
            title="即将结束"
            subtitle="倒计时进行中，错过再等数年"
            actionText="查看全部"
            onAction={() => navigate("/exhibitions?status=ending")}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {endingExhibitions.map((ex, i) => (
              <div key={ex.id} style={{ animationDelay: `${i * 100}ms` }}>
                <ExhibitionCard exhibition={ex} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container max-w-6xl">
          <div className="card-frame relative overflow-hidden p-10 lg:p-16 bg-gradient-to-br from-ink-900 via-ink-800 to-ink-950 animate-fade-up">
            <div className="absolute top-0 right-0 w-1/2 h-full opacity-20">
              <img
                src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=virtual%20reality%20art%20gallery%20metaverse%20exhibition%2C%20dark%20futuristic&image_size=landscape_16_9"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-0 before:absolute before:inset-5 before:border before:border-gold-500/20 before:pointer-events-none" />
            <div className="relative z-10 max-w-xl">
              <span className="tag bg-gold-500/20 text-gold-300 border-gold-500/30 mb-6 inline-flex">
                <Clock className="w-3 h-3 mr-1" />
                限时免费体验
              </span>
              <h2 className="text-4xl lg:text-5xl font-serif text-ivory-50 mb-4 leading-tight">
                足不出户，漫游艺术殿堂
              </h2>
              <p className="text-ivory-100/70 text-lg mb-8 leading-relaxed">
                全新虚拟展厅，360°全景沉浸体验。聆听策展人深度讲解，近距离观赏每一件艺术珍品的细节，感受前所未有的线上观展之旅。
              </p>
              <button
                onClick={() => navigate("/virtual-tour/1")}
                className="btn-gold text-base px-8 py-4"
              >
                进入虚拟展厅
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

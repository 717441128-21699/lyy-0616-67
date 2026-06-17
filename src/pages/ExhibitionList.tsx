import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Calendar,
  Ticket,
  Users,
  SlidersHorizontal,
  X,
} from "lucide-react";

const allExhibitions = [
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
  {
    id: 12,
    title: "超现实主义：达利的梦境",
    curator: "达利博物馆",
    city: "重庆",
    venue: "重庆美术馆",
    startDate: "2026-06-10",
    endDate: "2026-10-10",
    price: 148,
    status: "hot",
    visitors: "1.2万",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=salvador%20dali%20surrealist%20melting%20clock%20art%20exhibition&image_size=square",
  },
  {
    id: 13,
    title: "古典之美：希腊雕塑展",
    curator: "卢浮宫",
    city: "西安",
    venue: "陕西历史博物馆",
    startDate: "2026-09-01",
    endDate: "2027-01-15",
    price: 158,
    status: "upcoming",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20greek%20marble%20sculpture%20venus%20exhibition&image_size=square",
  },
  {
    id: 14,
    title: "当代摄影：光影叙事",
    curator: "玛格南图片社",
    city: "上海",
    venue: "上海摄影艺术中心",
    startDate: "2026-04-01",
    endDate: "2026-06-28",
    price: 78,
    status: "ending",
    remaining: "最后4天",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=contemporary%20photography%20black%20white%20exhibition%20gallery&image_size=square",
  },
];

const cities = ["全部城市", "北京", "上海", "深圳", "杭州", "成都", "广州", "南京", "武汉", "重庆", "西安"];
const statuses = [
  { value: "all", label: "全部状态" },
  { value: "hot", label: "正在热映" },
  { value: "upcoming", label: "即将开展" },
  { value: "ending", label: "即将结束" },
];
const sortOptions = [
  { value: "popular", label: "最受欢迎" },
  { value: "price-asc", label: "价格从低到高" },
  { value: "price-desc", label: "价格从高到低" },
  { value: "date-asc", label: "开展最早" },
  { value: "date-desc", label: "开展最晚" },
];

const ITEMS_PER_PAGE = 8;

export default function ExhibitionList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("全部城市");
  const [selectedStatus, setSelectedStatus] = useState(
    searchParams.get("status") || "all"
  );
  const [selectedSort, setSelectedSort] = useState("popular");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const filteredExhibitions = useMemo(() => {
    let result = [...allExhibitions];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (ex) =>
          ex.title.toLowerCase().includes(q) ||
          ex.curator.toLowerCase().includes(q) ||
          ex.venue.toLowerCase().includes(q)
      );
    }

    if (selectedCity !== "全部城市") {
      result = result.filter((ex) => ex.city === selectedCity);
    }

    if (selectedStatus !== "all") {
      result = result.filter((ex) => ex.status === selectedStatus);
    }

    switch (selectedSort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "date-asc":
        result.sort((a, b) => a.startDate.localeCompare(b.startDate));
        break;
      case "date-desc":
        result.sort((a, b) => b.startDate.localeCompare(a.startDate));
        break;
      default:
        break;
    }

    return result;
  }, [searchQuery, selectedCity, selectedStatus, selectedSort]);

  const totalPages = Math.max(1, Math.ceil(filteredExhibitions.length / ITEMS_PER_PAGE));
  const paginatedExhibitions = filteredExhibitions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const statusMap = {
    hot: { label: "热映中", className: "bg-status-available text-ivory-50" },
    upcoming: {
      label: "即将开展",
      className: "bg-gold-500 text-ivory-50",
    },
    ending: { label: "即将结束", className: "bg-status-soldout text-ivory-50" },
  };

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value);
    setCurrentPage(1);
    if (value === "all") {
      searchParams.delete("status");
    } else {
      searchParams.set("status", value);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen animate-fade-in py-12">
      <div className="container max-w-7xl">
        <div className="mb-10 animate-fade-up">
          <h1 className="text-4xl lg:text-5xl font-serif text-ink-900 mb-3">
            <span className="gold-line">全部展览</span>
          </h1>
          <p className="text-ink-500">探索来自世界各地的精彩艺术展览</p>
        </div>

        <div className="card p-6 mb-8 animate-fade-up">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-500" />
              <input
                type="text"
                placeholder="搜索展览名称、策展方或场馆..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="input pl-12 pr-12"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-ink-900/5 rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-ink-500" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden btn-outline justify-center"
            >
              <SlidersHorizontal className="w-4 h-4" />
              筛选
            </button>

            <div
              className={`lg:flex lg:items-center lg:gap-4 flex-col lg:flex-row gap-4 ${
                showFilters ? "flex" : "hidden lg:flex"
              }`}
            >
              <div className="relative">
                <select
                  value={selectedStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="input appearance-none pr-10 cursor-pointer"
                >
                  {statuses.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="input appearance-none pr-10 cursor-pointer"
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={selectedSort}
                  onChange={(e) => setSelectedSort(e.target.value)}
                  className="input appearance-none pr-10 cursor-pointer"
                >
                  {sortOptions.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {(selectedCity !== "全部城市" ||
            selectedStatus !== "all" ||
            searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-ink-900/5">
              <Filter className="w-4 h-4 text-ink-500" />
              <span className="text-xs text-ink-500">已选筛选：</span>
              {selectedCity !== "全部城市" && (
                <span className="tag bg-gold-50 text-gold-700 border-gold-500/30">
                  {selectedCity}
                  <button
                    onClick={() => setSelectedCity("全部城市")}
                    className="ml-1.5 hover:text-gold-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedStatus !== "all" && (
                <span className="tag bg-gold-50 text-gold-700 border-gold-500/30">
                  {statuses.find((s) => s.value === selectedStatus)?.label}
                  <button
                    onClick={() => handleStatusChange("all")}
                    className="ml-1.5 hover:text-gold-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {searchQuery && (
                <span className="tag bg-gold-50 text-gold-700 border-gold-500/30">
                  "{searchQuery}"
                  <button
                    onClick={() => setSearchQuery("")}
                    className="ml-1.5 hover:text-gold-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-6 animate-fade-up">
          <p className="text-sm text-ink-500">
            共找到{" "}
            <span className="text-ink-900 font-medium">
              {filteredExhibitions.length}
            </span>{" "}
            个展览
          </p>
        </div>

        {paginatedExhibitions.length === 0 ? (
          <div className="card p-16 text-center animate-fade-up">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="font-serif text-xl text-ink-900 mb-2">
              暂无匹配的展览
            </h3>
            <p className="text-ink-500 mb-6">
              试试调整筛选条件或搜索关键词
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCity("全部城市");
                handleStatusChange("all");
              }}
              className="btn-outline"
            >
              清除所有筛选
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {paginatedExhibitions.map((ex, i) => {
                const status =
                  statusMap[ex.status as keyof typeof statusMap];
                return (
                  <div
                    key={ex.id}
                    onClick={() => navigate(`/exhibition/${ex.id}`)}
                    className="card-frame cursor-pointer group animate-fade-up hover:shadow-art-hover transition-all duration-500 hover:-translate-y-1"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src={ex.image}
                        alt={ex.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 z-20">
                        <span
                          className={`tag ${status.className} border-transparent`}
                        >
                          {status.label}
                        </span>
                      </div>
                      {"remaining" in ex && ex.remaining && (
                        <div className="absolute top-3 right-3 z-20">
                          <span className="tag bg-status-soldout/90 text-ivory-50 border-transparent animate-pulse">
                            {ex.remaining}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="exhibit-label mb-2 line-clamp-1 group-hover:text-gold-600 transition-colors">
                        {ex.title}
                      </h3>
                      <p className="text-xs text-ink-600 mb-3">
                        策展：{ex.curator}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-ink-500 mb-4">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {ex.city}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {ex.startDate.slice(5)} ~ {ex.endDate.slice(5)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-ink-900/5">
                        <div className="flex items-center gap-1">
                          <Ticket className="w-4 h-4 text-gold-500" />
                          <span className="text-lg font-serif text-gold-600 font-semibold">
                            ¥{ex.price}
                          </span>
                        </div>
                        {"visitors" in ex && ex.visitors && (
                          <span className="flex items-center gap-1 text-xs text-ink-500">
                            <Users className="w-3 h-3" />
                            {ex.visitors}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 animate-fade-up">
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.max(1, p - 1))
                  }
                  disabled={currentPage === 1}
                  className="w-10 h-10 flex items-center justify-center border border-ink-900/10 hover:border-gold-500 hover:text-gold-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 flex items-center justify-center text-sm font-medium transition-all ${
                        currentPage === page
                          ? "bg-ink-900 text-ivory-50"
                          : "border border-ink-900/10 hover:border-gold-500 hover:text-gold-600"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="w-10 h-10 flex items-center justify-center border border-ink-900/10 hover:border-gold-500 hover:text-gold-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

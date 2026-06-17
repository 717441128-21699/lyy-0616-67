import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Headphones,
  User,
  Calendar,
  Palette,
  Sparkles,
  Award,
  Info,
  Share2,
  Bookmark,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

const exhibitData = {
  id: 1,
  exhibitionId: 1,
  title: "日出·印象",
  artist: "克劳德·莫奈",
  artistEn: "Claude Monet",
  birthDeath: "1840 - 1926",
  nationality: "法国",
  year: "1872",
  medium: "布面油画",
  dimensions: "48 × 63 cm",
  location: "巴黎马蒙丹美术馆",
  value: "估价约 7,500 万美元",
  image:
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20impression%20sunrise%20high%20quality%20art%20reproduction%20harbor%20morning%20mist&image_size=landscape_4_3",
  details: [
    { label: "创作年代", value: "1872年", icon: Calendar },
    { label: "艺术流派", value: "印象主义", icon: Palette },
    { label: "材质技法", value: "布面油画", icon: Sparkles },
    { label: "作品尺寸", value: "48 × 63 cm", icon: Info },
  ],
  narrationDuration: "4:32",
  artistPortrait:
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=claude%20monet%20french%20impressionist%20painter%20portrait%20beard%20vintage%20photograph&image_size=square",
};

const guideParagraphs = [
  {
    title: "作品解读",
    content:
      "《日出·印象》是克劳德·莫奈于1872年在法国勒阿弗尔港创作的一幅油画。这幅作品描绘了清晨薄雾中的港口景象：一轮橘红色的朝阳透过晨雾洒下波光，海面平静如镜，远处的工厂烟囱和吊车若隐若现，近处的两艘小船在水中摇曳。莫奈用灵动短促的笔触捕捉了日出瞬间光线的微妙变化，整个画面笼罩在一种梦幻般的氛围中。",
  },
  {
    title: "艺术革新",
    content:
      "这幅画在1874年首次参加巴黎的独立画家展时，遭到了评论家的猛烈抨击。评论家路易·勒鲁瓦在《喧噪》杂志上讽刺地称这一派画家为\"印象派\"，因为他们的作品看起来更像是草稿而非完成的画作。然而，这个原本带有贬义的名称，最终成为了这场艺术革命的代名词。《日出·印象》也因此被视为印象派的开山之作。",
  },
  {
    title: "光影之舞",
    content:
      "莫奈在此画中彻底抛弃了传统绘画中严谨的轮廓线和明暗对比，取而代之的是色彩并置和笔触叠加所产生的视觉效果。他用橙色、蓝色、紫色和灰色的小笔触层层叠加，营造出阳光在薄雾中折射、在水面上跳跃的瞬间印象。画面中没有清晰的物体边界，一切都融于光与色的变幻之中——这正是印象派追求的核心：描绘光线在视网膜上的\"印象\"，而非物体本身。",
  },
  {
    title: "历史意义",
    content:
      "1985年，这幅名画曾在马蒙丹美术馆被盗，震惊了整个艺术界。幸运的是，经过日本黑帮与法国警方的联手侦查，画作在5年后于科西嘉岛被找回。这段传奇经历更增添了这幅名作的神秘色彩。如今，《日出·印象》作为印象主义的图腾，每年吸引着数百万观众专程前往巴黎马蒙丹美术馆瞻仰。",
  },
];

const artistBio = {
  intro:
    "奥斯卡·克劳德·莫奈（Oscar-Claude Monet，1840年11月14日－1926年12月5日），法国画家，印象派代表人物和创始人之一。他是印象派理论和实践最坚定的推动者，被誉为\"印象派之父\"。",
  achievements: [
    "印象派运动的核心奠基人之一",
    "创作超过2,500幅油画、素描和 Pastels",
    "《睡莲》系列晚期作品影响了抽象表现主义",
    "作品总拍卖额超过20亿美元",
  ],
  periods: [
    { name: "早年（1840-1870）", desc: "在勒阿弗尔成长，结识毕沙罗，早期作品《草地上的午餐》" },
    { name: "印象派鼎盛（1870-1890）", desc: "参加8次印象派展览，创作《日出·印象》、《撑阳伞的女人》" },
    { name: "吉维尼时期（1890-1926）", desc: "建造水上花园，创作《睡莲》、《干草堆》、《鲁昂大教堂》系列" },
  ],
};

export default function DigitalGuide() {
  const { id, exhibitId } = useParams();
  const navigate = useNavigate();

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(35);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [bookmarked, setBookmarked] = useState(false);
  const [currentChapter, setCurrentChapter] = useState(0);

  const totalSeconds = 272;
  const currentSeconds = Math.floor((progress / 100) * totalSeconds);
  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="min-h-screen animate-fade-in pb-20">
      <div className="relative h-80 md:h-[45vh] overflow-hidden bg-ink-950">
        <img
          src={exhibitData.image}
          alt={exhibitData.title}
          className="w-full h-full object-contain py-8 md:py-12 animate-fade-in"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ivory-100 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-ink-950/30 to-transparent" />

        <div className="absolute top-6 left-0 right-0 z-20">
          <div className="container flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full bg-ivory-50/20 backdrop-blur-sm border border-ivory-50/30 flex items-center justify-center hover:bg-ivory-50/30 transition-colors text-ivory-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setBookmarked(!bookmarked)}
                className={`w-10 h-10 rounded-full backdrop-blur-sm border flex items-center justify-center transition-colors ${
                  bookmarked
                    ? "bg-gold-500 border-gold-500 text-ivory-50"
                    : "bg-ivory-50/20 border-ivory-50/30 text-ivory-50 hover:bg-ivory-50/30"
                }`}
              >
                <Bookmark className={`w-5 h-5 ${bookmarked ? "fill-current" : ""}`} />
              </button>
              <button className="w-10 h-10 rounded-full bg-ivory-50/20 backdrop-blur-sm border border-ivory-50/30 flex items-center justify-center hover:bg-ivory-50/30 transition-colors text-ivory-50">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container max-w-5xl -mt-16 relative z-10">
        <div className="card-frame p-8 md:p-10 mb-8 animate-fade-up">
          <div className="flex items-center gap-2 mb-3">
            <Headphones className="w-4 h-4 text-gold-500" />
            <span className="text-xs text-gold-600 tracking-wider uppercase font-medium">
              Digital Audio Guide · {exhibitData.narrationDuration}
            </span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl text-ink-900 mb-2">
            {exhibitData.title}
          </h1>
          <p className="text-lg text-ink-600 mb-8">
            {exhibitData.artist} · {exhibitData.year}
          </p>

          <div className="card p-6 md:p-8 bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 text-ivory-50 rounded-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
              <div className="w-full h-full bg-gradient-to-l from-gold-500 to-transparent" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center">
                    <Headphones className="w-7 h-7 text-gold-300" />
                  </div>
                  <div>
                    <p className="font-medium text-ivory-50">专业语音导览</p>
                    <p className="text-xs text-ivory-100/60">策展人深度解读</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-ivory-100/60">
                  {isPlaying && (
                    <div className="flex items-end gap-0.5 h-4">
                      <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "60%" }} />
                      <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "100%", animationDelay: "0.1s" }} />
                      <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "40%", animationDelay: "0.2s" }} />
                      <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "80%", animationDelay: "0.3s" }} />
                    </div>
                  )}
                  {formatTime(currentSeconds)} / {exhibitData.narrationDuration}
                </div>
              </div>

              <div className="mb-6">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-ivory-50/10 accent-gold-500"
                  style={{
                    background: `linear-gradient(to right, #B8894E ${progress}%, rgba(251,249,243,0.1) ${progress}%)`,
                  }}
                />
                <div className="flex justify-between mt-2 text-xs text-ivory-100/50">
                  {guideParagraphs.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCurrentChapter(i);
                        setProgress(Math.floor(((i + 0.5) / guideParagraphs.length) * 100));
                      }}
                      className={`transition-colors ${
                        currentChapter === i ? "text-gold-400" : "hover:text-ivory-100/80"
                      }`}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setMuted(!muted)}
                    className="w-9 h-9 rounded-full hover:bg-ivory-50/10 flex items-center justify-center transition-colors"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(Number(e.target.value));
                      if (muted && Number(e.target.value) > 0) setMuted(false);
                    }}
                    className="w-20 h-1 rounded-full appearance-none cursor-pointer accent-gold-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button className="w-11 h-11 rounded-full hover:bg-ivory-50/10 flex items-center justify-center transition-colors">
                    <SkipBack className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-16 h-16 rounded-full bg-gold-500 hover:bg-gold-600 flex items-center justify-center transition-colors shadow-gold"
                  >
                    {isPlaying ? (
                      <Pause className="w-7 h-7" />
                    ) : (
                      <Play className="w-7 h-7 ml-1" />
                    )}
                  </button>
                  <button className="w-11 h-11 rounded-full hover:bg-ivory-50/10 flex items-center justify-center transition-colors">
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>

                <div className="w-[120px]" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {exhibitData.details.map((d) => {
              const Icon = d.icon;
              return (
                <div
                  key={d.label}
                  className="p-4 rounded-xl bg-ivory-100/50 text-center"
                >
                  <Icon className="w-5 h-5 text-gold-500 mx-auto mb-2" />
                  <p className="text-xs text-ink-500 mb-1">{d.label}</p>
                  <p className="font-medium text-ink-900">{d.value}</p>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-ink-900/5">
            <div className="text-center md:text-left">
              <p className="text-xs text-ink-500 mb-1">作品尺寸</p>
              <p className="text-sm text-ink-900">{exhibitData.dimensions}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-ink-500 mb-1">现藏地</p>
              <p className="text-sm text-ink-900">{exhibitData.location}</p>
            </div>
            <div className="text-center md:text-right">
              <p className="text-xs text-ink-500 mb-1">市场估值</p>
              <p className="text-sm text-gold-600 font-medium">{exhibitData.value}</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-10">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="font-serif text-2xl text-ink-900 animate-fade-up">
              <span className="gold-line">深度导览</span>
            </h2>
            {guideParagraphs.map((p, i) => (
              <div
                key={i}
                className={`card p-6 md:p-8 animate-fade-up cursor-pointer transition-all ${
                  currentChapter === i
                    ? "ring-2 ring-gold-500 border-gold-500/30"
                    : "hover:border-gold-500/20"
                }`}
                style={{ animationDelay: `${i * 80}ms` }}
                onClick={() => {
                  setCurrentChapter(i);
                  setProgress(Math.floor(((i + 0.5) / guideParagraphs.length) * 100));
                }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold-500/10 flex items-center justify-center shrink-0 font-serif text-gold-600 font-bold">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-ink-900 mb-3">
                      {p.title}
                    </h3>
                    <p className="text-ink-700 leading-loose">{p.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <div className="card p-6 md:p-8 animate-fade-up sticky top-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-gold-500/30 shrink-0">
                  <img
                    src={exhibitData.artistPortrait}
                    alt={exhibitData.artist}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-ink-900">
                    {exhibitData.artist}
                  </h3>
                  <p className="text-xs text-ink-500">{exhibitData.artistEn}</p>
                  <p className="text-xs text-gold-600 mt-1">
                    {exhibitData.nationality} · {exhibitData.birthDeath}
                  </p>
                </div>
              </div>

              <p className="text-sm text-ink-700 leading-relaxed mb-6">
                {artistBio.intro}
              </p>

              <div className="space-y-3 mb-6 pt-6 border-t border-ink-900/5">
                <h4 className="text-sm font-medium text-ink-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-gold-500" />
                  艺术成就
                </h4>
                {artistBio.achievements.map((a) => (
                  <div key={a} className="flex items-start gap-2 text-sm text-ink-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-500 mt-1.5 shrink-0" />
                    {a}
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-6 border-t border-ink-900/5">
                <h4 className="text-sm font-medium text-ink-900 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-gold-500" />
                  艺术生涯
                </h4>
                {artistBio.periods.map((p) => (
                  <div key={p.name} className="relative pl-5">
                    <span className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-gold-500" />
                    <span className="absolute left-[3px] top-7 bottom-[-16px] w-px bg-gold-500/30 last:hidden" />
                    <p className="text-xs font-medium text-gold-600 mb-0.5">{p.name}</p>
                    <p className="text-xs text-ink-600 leading-relaxed">{p.desc}</p>
                  </div>
                ))}
              </div>

              <button className="w-full btn-outline mt-6">
                <User className="w-4 h-4" />
                查看艺术家全部作品
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between card p-5 animate-fade-up">
          <button
            onClick={() => navigate(`/digital-guide/${id}/${Number(exhibitId || 1) - 1}`)}
            className="btn-ghost !px-4"
          >
            <ArrowLeft className="w-4 h-4" />
            上一件展品
          </button>
          <span className="text-sm text-ink-500">
            {exhibitId || 1} / 68 件展品
          </span>
          <button
            onClick={() => navigate(`/digital-guide/${id}/${Number(exhibitId || 1) + 1}`)}
            className="btn-ghost !px-4"
          >
            下一件展品
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
